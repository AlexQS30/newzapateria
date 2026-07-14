import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AdminHeaderComponent } from '../../components/admin-header/admin-header.component';
import { AdminFooterComponent } from '../../components/admin-footer/admin-footer.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, AdminHeaderComponent, AdminFooterComponent],
  template: `
    <div class="admin-layout">
      <app-admin-header></app-admin-header>
      <main class="admin-content">
        <router-outlet></router-outlet>
      </main>
      <app-admin-footer></app-admin-footer>
    </div>
  `,
  styles: [`
    .admin-layout { min-height: 100vh; display: flex; flex-direction: column; background: #f8f9fa; }
    .admin-content { flex: 1; padding: 2rem; }
  `]
})
export class AdminLayoutComponent {}
