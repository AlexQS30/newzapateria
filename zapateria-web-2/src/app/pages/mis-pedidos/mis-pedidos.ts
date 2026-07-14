import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-mis-pedidos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mis-pedidos.html',
  styleUrls: ['./mis-pedidos.css']
})
export class MisPedidosComponent implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private readonly API_BASE = 'http://localhost:8081/api';

  orders: any[] = [];
  message = '';

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    const token = this.authService.getToken();
    if (!token) {
      this.message = 'Inicia sesión para ver tus pedidos.';
      return;
    }

    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });

    this.http.get<any[]>(`${this.API_BASE}/purchases/me`, { headers }).subscribe({
      next: (orders) => {
        console.log("Pedidos recibidos del API:", orders);
        this.orders = orders;
        this.cdr.detectChanges(); // Fuerza la detección de cambios
        if (this.orders.length === 0) {
          this.message = 'Todavía no tienes pedidos registrados.';
        }
      },
      error: (err) => {
        console.error("Error al cargar pedidos:", err);
        this.message = 'No se pudieron cargar tus pedidos.';
      }
    });
  }

  formatStatus(status: string): string {
    const statuses: { [key: string]: string } = {
      REGISTRADO: 'Registrado',
      EN_PROCESO: 'En proceso',
      PAGADO: 'Pagado',
      EN_CAMINO: 'En camino',
      ENTREGADO: 'Completado',
      RECHAZADO: 'Rechazado',
      COMPLETADO: 'Completado'
    };
    return statuses[(status || '').toUpperCase()] || status || 'Registrado';
  }

  canReview(status: string): boolean {
    const value = (status || '').toUpperCase();
    return value === 'COMPLETADO' || value === 'ENTREGADO';
  }

  statusColor(status: string): string {
    const value = (status || '').toUpperCase();
    if (value === 'ENTREGADO' || value === 'COMPLETADO') return '#2e7d32'; // Verde
    if (value === 'EN_CAMINO') return '#1565c0'; // Azul
    if (value === 'PAGADO') return '#fb8c00';    // Naranja
    if (value === 'EN_PROCESO') return '#fbc02d'; // Amarillo
    if (value === 'RECHAZADO') return '#c62828'; // Rojo
    return '#8d6e63'; // Marrón (defecto)
  }

  reviewProduct(productId: string, productName: string) {
    const rating = prompt(`Califica ${productName} del 1 al 5`);
    if (!rating) return;
    const comment = prompt('Escribe tu comentario (opcional)') || '';
    
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    
    this.http.post(`${this.API_BASE}/products/${productId}/reviews?rating=${rating}&comment=${encodeURIComponent(comment)}`, {}, { headers }).subscribe({
      next: () => alert('Reseña enviada correctamente'),
      error: (error) => alert(error?.error?.message || 'No se pudo enviar la reseña')
    });
  }
}
