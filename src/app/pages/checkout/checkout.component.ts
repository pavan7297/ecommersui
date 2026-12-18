import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { apiMessage } from '../../core/api-error';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';
import { CatalogService } from '../../core/catalog.service';
import { Order, PaymentMethod, RazorpayOrderDetails } from '../../core/models';
import { OrderService } from '../../core/order.service';
import {
  RazorpayPaymentSuccess,
  RazorpayService,
} from '../../core/razorpay.service';
import { ToastService } from '../../core/toast.service';
import { productImage } from '../../core/visuals';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

interface PendingVerification {
  order: Order;
  payment: RazorpayOrderDetails;
  result: RazorpayPaymentSuccess;
}

@Component({
  selector: 'app-checkout',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    CurrencyPipe,
    DatePipe,
    IconComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent implements OnInit {
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  private readonly catalog = inject(CatalogService);
  private readonly orders = inject(OrderService);
  private readonly razorpay = inject(RazorpayService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly placing = signal(false);
  readonly error = signal<string | null>(null);
  readonly placedOrder = signal<Order | null>(null);
  readonly confirmation = signal('');
  /** null while loading, true when Razorpay keys are configured on the server. */
  readonly onlinePayments = signal<boolean | null>(null);

  /** An order that exists in our database but is not paid yet. */
  readonly pendingOrder = signal<Order | null>(null);
  readonly pendingPayment = signal<RazorpayOrderDetails | null>(null);
  /** A payment that succeeded in the browser but whose signature was not confirmed yet. */
  readonly pendingVerification = signal<PendingVerification | null>(null);

  readonly form = this.fb.nonNullable.group({
    customerName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[+0-9][0-9+\-\s]{6,14}$/)]],
    address: ['', [Validators.required, Validators.minLength(10)]],
    paymentMethod: this.fb.nonNullable.control<PaymentMethod>('RAZORPAY'),
  });

  readonly productImage = productImage;

  constructor() {
    const user = this.auth.user();
    if (user) {
      this.form.patchValue({
        customerName: user.username,
        email: user.email,
      });
    }
  }

  get field() {
    return this.form.controls;
  }

  ngOnInit(): void {
    // If the server has no Razorpay keys, fall back to cash on delivery so the
    // shopper is not sent to a checkout that cannot open.
    this.orders.razorpayConfig().subscribe({
      next: (config) => {
        this.onlinePayments.set(config.enabled);
        if (!config.enabled) {
          this.form.controls.paymentMethod.setValue('COD');
        }
      },
      error: () => {
        this.onlinePayments.set(false);
        this.form.controls.paymentMethod.setValue('COD');
      },
    });
  }

  placeOrder(): void {
    // Never create a second order while a previous Razorpay payment is still open.
    if (this.pendingVerification()) {
      this.retryConfirmation();
      return;
    }
    if (this.pendingPayment()) {
      this.retryPayment();
      return;
    }
    if (this.cart.isEmpty()) {
      this.toast.error('Your cart is empty. Add something from the pantry first.');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please check the highlighted fields before placing your order.');
      return;
    }

    this.placing.set(true);
    this.error.set(null);

    // Check live inventory before submitting, so the shopper sees a clear message instead of a failed order.
    this.catalog.fetchProducts().subscribe({
      next: (products) => {
        const fresh = new Map(products.map((product) => [product.id, product]));
        const unavailable = this.cart.items().find((line) => {
          const product = fresh.get(line.product.id);
          return !product || !product.inStock || product.inventoryCount <= 0;
        });
        const insufficient = this.cart.items().find((line) => {
          const product = fresh.get(line.product.id);
          return !!product && line.quantity > product.inventoryCount;
        });

        if (unavailable) {
          this.placing.set(false);
          this.error.set(`${unavailable.product.name} is no longer available. Please update your basket.`);
          return;
        }
        if (insufficient) {
          this.placing.set(false);
          const available = fresh.get(insufficient.product.id)?.inventoryCount ?? 0;
          this.error.set(
            `Only ${available} left for ${insufficient.product.name}. Please reduce the quantity in your basket.`,
          );
          return;
        }
        this.submitOrder();
      },
      error: (err) => {
        this.placing.set(false);
        this.error.set(apiMessage(err, 'We could not verify stock. Please try again.'));
      },
    });
  }

  retryPayment(): void {
    const payment = this.pendingPayment();
    const order = this.pendingOrder();
    if (!payment || !order) return;
    this.error.set(null);
    this.startRazorpay(payment, order);
  }

  retryConfirmation(): void {
    const pending = this.pendingVerification();
    if (!pending) return;
    this.error.set(null);
    this.confirmPayment(pending.order, pending.payment, pending.result);
  }

  private submitOrder(): void {
    const details = this.form.getRawValue();
    this.orders
      .placeOrder({
        items: this.cart.items().map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
        })),
        customerName: details.customerName.trim(),
        email: details.email.trim(),
        phone: details.phone.trim(),
        address: details.address.trim(),
        paymentMethod: details.paymentMethod,
      })
      .subscribe({
        next: (response) => {
          if (!response.success || !response.order) {
            this.placing.set(false);
            this.error.set(response.message || 'We could not place your order.');
            return;
          }

          if (response.payment) {
            this.pendingOrder.set(response.order);
            this.pendingPayment.set(response.payment);
            this.startRazorpay(response.payment, response.order);
            return;
          }

          this.finishOrder(response.order, response.message);
        },
        error: (err) => {
          this.placing.set(false);
          this.error.set(apiMessage(err, 'We could not place your order. Please try again.'));
        },
      });
  }

  /** Opens Razorpay's secure checkout for an order created by the backend. */
  private startRazorpay(payment: RazorpayOrderDetails, order: Order): void {
    this.placing.set(true);
    this.pendingVerification.set(null);

    this.razorpay
      .open({
        key: payment.keyId,
        amount: payment.amount,
        currency: payment.currency,
        orderId: payment.razorpayOrderId,
        name: 'Vibhava Foods',
        description: `Order #${order.id}`,
        prefill: {
          name: order.customerName,
          email: order.email,
          contact: order.phone,
        },
        notes: { orderId: String(order.id) },
        themeColor: '#14342b',
      })
      .then((result) => this.confirmPayment(order, payment, result))
      .catch((err: unknown) => {
        this.placing.set(false);
        this.error.set(
          err instanceof Error ? err.message : 'Payment was cancelled. Your order is saved — you can retry payment.',
        );
      });
  }

  /** Sends the Razorpay signature to the backend before trusting the payment. */
  private confirmPayment(
    order: Order,
    payment: RazorpayOrderDetails,
    result: RazorpayPaymentSuccess,
  ): void {
    this.placing.set(true);
    this.orders
      .verifyRazorpayPayment({
        razorpayOrderId: result.razorpay_order_id,
        razorpayPaymentId: result.razorpay_payment_id,
        razorpaySignature: result.razorpay_signature,
      })
      .subscribe({
        next: (response) => {
          if (!response.success || !response.order) {
            this.placing.set(false);
            this.pendingVerification.set({ order, payment, result });
            this.error.set(
              response.message ||
                `Payment was received but we could not confirm order #${order.id}. Please retry confirmation.`,
            );
            return;
          }
          this.clearPending();
          this.finishOrder(response.order, response.message);
        },
        error: (err) => {
          this.placing.set(false);
          this.pendingVerification.set({ order, payment, result });
          this.error.set(
            apiMessage(
              err,
              `Payment was received but we could not confirm order #${order.id}. Please retry confirmation.`,
            ),
          );
        },
      });
  }

  private finishOrder(order: Order, message: string): void {
    this.placing.set(false);
    this.clearPending();
    this.placedOrder.set(order);
    this.confirmation.set(message);
    this.cart.clear();
    this.catalog.loadProducts();
    this.toast.success(
      order.paymentStatus === 'PAID'
        ? 'Payment received. Thank you for shopping with Vibhava Foods!'
        : 'Order placed. Thank you for shopping with Vibhava Foods!',
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private clearPending(): void {
    this.pendingOrder.set(null);
    this.pendingPayment.set(null);
    this.pendingVerification.set(null);
  }
}
