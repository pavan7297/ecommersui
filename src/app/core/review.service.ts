import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { Review, ReviewRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly http = inject(HttpClient);

  byProduct(productId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${API_BASE_URL}/api/reviews/product/${productId}`);
  }

  add(request: ReviewRequest): Observable<Review> {
    return this.http.post<Review>(`${API_BASE_URL}/api/reviews`, request);
  }
}
