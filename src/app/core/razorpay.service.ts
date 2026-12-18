import { Injectable } from '@angular/core';

/** Payload Razorpay hands back after a successful checkout. */
export interface RazorpayPaymentSuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayCheckoutOptions {
  key: string;
  /** Amount in paise. */
  amount: number;
  currency: string;
  orderId: string;
  name: string;
  description?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  themeColor?: string;
}

interface RazorpayFailure {
  error?: {
    description?: string;
  };
}

interface RazorpayInstance {
  open(): void;
  on(event: string, handler: (response: unknown) => void): void;
}

interface RazorpayConstructor {
  new (options: Record<string, unknown>): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

/**
 * Loads Razorpay's checkout.js on demand and wraps the modal in a Promise.
 * The order id and amount always come from our backend, never from the cart.
 */
@Injectable({ providedIn: 'root' })
export class RazorpayService {
  private scriptPromise: Promise<boolean> | null = null;

  open(options: RazorpayCheckoutOptions): Promise<RazorpayPaymentSuccess> {
    return this.loadScript().then((loaded) => {
      if (!loaded || !window.Razorpay) {
        throw new Error('Razorpay checkout could not be loaded. Check your connection and try again.');
      }

      return new Promise<RazorpayPaymentSuccess>((resolve, reject) => {
        let settled = false;
        const settle = (callback: () => void) => {
          if (settled) return;
          settled = true;
          callback();
        };

        const checkout = new window.Razorpay!({
          key: options.key,
          amount: options.amount,
          currency: options.currency,
          order_id: options.orderId,
          name: options.name,
          description: options.description ?? '',
          prefill: options.prefill ?? {},
          notes: options.notes ?? {},
          theme: { color: options.themeColor ?? '#14342b' },
          handler: (response: RazorpayPaymentSuccess) => {
            settle(() => resolve(response));
          },
          modal: {
            ondismiss: () => {
              settle(() => reject(new Error('Payment was cancelled. Your order is saved — you can retry payment.')));
            },
          },
        });

        checkout.on('payment.failed', (response: unknown) => {
          const description = (response as RazorpayFailure | null)?.error?.description;
          settle(() => reject(new Error(description || 'Payment failed. Please try again.')));
        });

        checkout.open();
      });
    });
  }

  private loadScript(): Promise<boolean> {
    if (window.Razorpay) {
      return Promise.resolve(true);
    }
    if (this.scriptPromise) {
      return this.scriptPromise;
    }

    this.scriptPromise = new Promise<boolean>((resolve) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout]');
      if (existing) {
        existing.addEventListener('load', () => resolve(!!window.Razorpay), { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = CHECKOUT_SCRIPT;
      script.async = true;
      script.dataset['razorpayCheckout'] = 'true';
      script.addEventListener('load', () => resolve(!!window.Razorpay), { once: true });
      script.addEventListener(
        'error',
        () => {
          this.scriptPromise = null;
          resolve(false);
        },
        { once: true },
      );
      document.body.appendChild(script);
    });

    return this.scriptPromise;
  }
}
