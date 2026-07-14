import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="admin-header">
      <div class="logo">Zapateria Admin</div>
      <nav>
        <a routerLink="/admin/dashboard">Dashboard</a>
        <a routerLink="/">Volver a la tienda</a>
      </nav>
    </header>
  `,
  styles: [`
    .admin-header { background: #343a40; color: white; padding: 1rem; display: flex; justify-content: space-between; align-items: center; }
    .admin-header nav a { color: white; margin-left: 1rem; text-decoration: none; }
  `]
})
export class AdminHeaderComponent {}
