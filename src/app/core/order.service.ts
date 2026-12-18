import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import {
  CreateOrderRequest,
  Order,
  OrderStats,
  OrderStatus,
  PlaceOrderResponse,
  RazorpayConfig,
  VerifyRazorpayPaymentRequest,
  VerifyRazorpayPaymentResponse,
} from './models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);

  placeOrder(request: CreateOrderRequest): Observable<PlaceOrderResponse> {
    return this.http.post<PlaceOrderResponse>(`${API_BASE_URL}/api/orders`, request);
  }

  myOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${API_BASE_URL}/api/orders/mine`);
  }

  allOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${API_BASE_URL}/api/orders`);
  }

  updateStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.patch<Order>(`${API_BASE_URL}/api/orders/${id}/status`, { status });
  }

  stats(): Observable<OrderStats> {
    return this.http.get<OrderStats>(`${API_BASE_URL}/api/orders/stats`);
  }

  verifyRazorpayPayment(
    request: VerifyRazorpayPaymentRequest,
  ): Observable<VerifyRazorpayPaymentResponse> {
    return this.http.post<VerifyRazorpayPaymentResponse>(
      `${API_BASE_URL}/api/payments/razorpay/verify`,
      request,
    );
  }

  razorpayConfig(): Observable<RazorpayConfig> {
    return this.http.get<RazorpayConfig>(`${API_BASE_URL}/api/payments/razorpay/config`);
  }
}
