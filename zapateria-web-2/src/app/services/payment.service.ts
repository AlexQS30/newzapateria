import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PaymentMethod {
  id: string;
  name: string;
  iconClass: string;
  instructions: string;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private readonly API_BASE = 'http://localhost:8081/api/payments';
  private http = inject(HttpClient);

  getPaymentMethods(): Observable<PaymentMethod[]> {
    return this.http.get<PaymentMethod[]>(`${this.API_BASE}/methods`);
  }
}
