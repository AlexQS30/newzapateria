import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-footer',
  standalone: true,
  template: `
    <footer class="admin-footer">
      <p>&copy; 2026 Zapateria Admin Panel</p>
    </footer>
  `,
  styles: [`
    .admin-footer { background: #343a40; color: #adb5bd; text-align: center; padding: 1rem; margin-top: auto; }
  `]
})
export class AdminFooterComponent {}
