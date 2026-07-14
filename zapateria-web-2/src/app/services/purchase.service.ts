import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CartItem } from './cart.service';

export interface CheckoutItemRequest {
  productId: string;
  quantity: number;
  size?: string;
  color?: string;
}

export interface CheckoutRequest {
  items: CheckoutItemRequest[];
  paymentMethod: string;
  shippingAddress?: string;
  contactPhone?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PurchaseService {
  private readonly API_BASE = 'http://localhost:8081/api/purchases';
  private http = inject(HttpClient);

  checkout(request: CheckoutRequest): Observable<any> {
    const token = localStorage.getItem('auth_token');
    const headers = { 'Authorization': `Bearer ${token}` };
    return this.http.post(`${this.API_BASE}/checkout`, request, { headers });
  }
}
