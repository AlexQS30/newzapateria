import { Component, OnInit, inject, NgZone, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-container">
        <div class="profile-card">
            <div class="profile-header">
                <div class="profile-avatar">
                    {{ getUserInitials() }}
                </div>
                <h2>Mi Perfil</h2>
                <p>Gestiona tu información personal y contraseña</p>
            </div>

            <!-- Success Alert Box -->
            <div *ngIf="saveState === 'success'" class="alert alert-success">
                <svg class="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>¡Tu perfil ha sido actualizado con éxito!</span>
            </div>

            <!-- Error Alert Box -->
            <div *ngIf="errorMessage" class="alert alert-danger">
                <svg class="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span>{{ errorMessage }}</span>
            </div>

            <form (ngSubmit)="$event.preventDefault(); saveProfile()">
                <div class="form-group">
                    <label for="firstName">Nombre</label>
                    <input 
                        type="text" 
                        id="firstName"
                        [(ngModel)]="user.firstName" 
                        name="firstName"
                        placeholder="Tu nombre" 
                        class="form-input"
                        [disabled]="saveState === 'loading'"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="lastName">Apellido</label>
                    <input 
                        type="text" 
                        id="lastName"
                        [(ngModel)]="user.lastName" 
                        name="lastName"
                        placeholder="Tu apellido" 
                        class="form-input"
                        [disabled]="saveState === 'loading'"
                        required
                    >
                </div>

                <div class="form-group">
                    <label for="email">Correo Electrónico</label>
                    <div class="input-with-icon">
                        <input 
                            type="email" 
                            id="email"
                            [(ngModel)]="user.email" 
                            name="email"
                            class="form-input" 
                            disabled
                        >
                    </div>
                </div>

                <div class="form-group" style="margin-bottom: 30px;">
                    <label for="password">Nueva Contraseña</label>
                    <input 
                        type="password" 
                        id="password"
                        [(ngModel)]="user.password" 
                        name="password"
                        placeholder="Introduce una nueva contraseña" 
                        class="form-input"
                        [disabled]="saveState === 'loading'"
                    >
                    <span class="form-help">Dejar en blanco para conservar la contraseña actual.</span>
                </div>

                <button 
                    type="submit" 
                    class="btn-save" 
                    [class.loading]="saveState === 'loading'"
                    [class.success]="saveState === 'success'"
                    [class.error]="saveState === 'error'"
                    [disabled]="saveState === 'loading'"
                >
                    <!-- Loading Spinner -->
                    <span *ngIf="saveState === 'loading'" class="spinner"></span>
                    <span *ngIf="saveState === 'loading'">Guardando cambios...</span>

                    <!-- Success State -->
                    <span *ngIf="saveState === 'success'">¡Perfil actualizado!</span>

                    <!-- Error State -->
                    <span *ngIf="saveState === 'error'">Reintentar guardar</span>

                    <!-- Idle State -->
                    <span *ngIf="saveState === 'idle'">Guardar Cambios</span>
                </button>
            </form>
        </div>
    </div>
  `,
  styles: [`
    .profile-container {
      padding: 60px 15px;
      background-color: var(--background, #f9f9f9);
      min-height: calc(100vh - 200px);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .profile-card {
      width: 100%;
      max-width: 500px;
      padding: 40px;
      background: var(--white, #ffffff);
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
      border: 1px solid var(--border-color, #e0e0e0);
    }
    .profile-header {
      text-align: center;
      margin-bottom: 30px;
    }
    .profile-avatar {
      width: 75px;
      height: 75px;
      background: var(--secondary-color, #d4a574);
      color: var(--white, #ffffff);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 15px;
      font-size: 28px;
      font-weight: 700;
      box-shadow: 0 4px 12px rgba(212, 165, 116, 0.3);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .profile-header h2 {
      font-family: 'Cormorant Garamond', serif;
      font-size: 28px;
      font-weight: 700;
      color: var(--primary-color, #1a1a1a);
      margin-bottom: 6px;
    }
    .profile-header p {
      font-size: 14px;
      color: var(--light-text, #666);
      margin: 0;
    }
    .form-group {
      margin-bottom: 20px;
      text-align: left;
    }
    .form-group label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--primary-color, #1a1a1a);
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .form-input {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid var(--border-color, #e0e0e0);
      border-radius: 6px;
      font-size: 15px;
      color: var(--text-color, #333);
      background-color: var(--white, #ffffff);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .form-input:focus {
      border-color: var(--secondary-color, #d4a574);
      box-shadow: 0 0 0 3px rgba(212, 165, 116, 0.15);
      outline: none;
    }
    .form-input:disabled {
      background-color: #f5f5f5;
      color: #999;
      border-color: #e6e6e6;
      cursor: not-allowed;
    }
    .input-with-icon {
      position: relative;
    }
    .input-with-icon .form-input {
      padding-right: 44px;
    }
    .form-help {
      display: block;
      font-size: 12px;
      color: var(--light-text, #666);
      margin-top: 6px;
    }
    .alert {
      padding: 12px 16px;
      border-radius: 6px;
      margin-bottom: 20px;
      font-size: 14px;
      display: flex;
      align-items: center;
      gap: 10px;
      animation: fadeInDown 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .alert-success {
      background-color: #e6f4ea;
      color: #137333;
      border: 1px solid #ceead6;
    }
    .alert-danger {
      background-color: #fce8e6;
      color: #c5221f;
      border: 1px solid #fad2cf;
    }
    .alert-icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    .btn-save {
      width: 100%;
      padding: 14px;
      font-size: 15px;
      font-weight: 600;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: var(--primary-color, #1a1a1a);
      color: var(--white, #ffffff);
    }
    .btn-save:hover:not(:disabled) {
      background-color: var(--secondary-color, #d4a574);
      color: var(--primary-color, #1a1a1a);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(212, 165, 116, 0.2);
    }
    .btn-save:disabled {
      opacity: 0.85;
      cursor: not-allowed;
    }
    .btn-save.loading {
      background-color: #495057;
      color: #ffffff;
    }
    .btn-save.success {
      background-color: #28a745;
      color: #ffffff;
    }
    .btn-save.error {
      background-color: #dc3545;
      color: #ffffff;
    }
    .spinner {
      display: inline-block;
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top-color: #ffffff;
      animation: spin 0.8s linear infinite;
      margin-right: 10px;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    @keyframes fadeInDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private ngZone = inject(NgZone);
  private cdr = inject(ChangeDetectorRef);
  user: any = {};
  errorMessage = '';
  saveState: 'idle' | 'loading' | 'success' | 'error' = 'idle';

  ngOnInit() {
    this.user = { ...this.authService.getCurrentUser() };
  }

  getUserInitials(): string {
    if (!this.user) return 'U';
    const first = this.user.firstName ? this.user.firstName.charAt(0) : '';
    const last = this.user.lastName ? this.user.lastName.charAt(0) : '';
    return (first + last).toUpperCase() || 'U';
  }

  saveProfile() {
    if (!this.user.firstName?.trim() || !this.user.lastName?.trim()) {
      this.errorMessage = 'El nombre y el apellido son campos requeridos.';
      this.saveState = 'error';
      this.cdr.markForCheck();
      setTimeout(() => {
        this.saveState = 'idle';
        this.cdr.markForCheck();
      }, 4000);
      return;
    }

    this.errorMessage = '';
    this.saveState = 'loading';
    this.cdr.markForCheck();
    
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
    
    const requestData = { ...this.user };
    if (!requestData.password || requestData.password.trim() === '') {
      delete requestData.password;
    }

    this.http.put(`http://localhost:8081/api/auth/users/${this.user.id}`, requestData, { headers }).subscribe({
        next: (response: any) => {
            console.log('Petición exitosa, actualizando estado a success');
            this.ngZone.run(() => {
                this.saveState = 'success';
                this.cdr.markForCheck();
                
                this.authService.updateCurrentUser(requestData);
                this.user.password = '';
                
                setTimeout(() => {
                    this.ngZone.run(() => {
                        this.saveState = 'idle';
                        this.cdr.markForCheck();
                    });
                }, 3000);
            });
        },
        error: (err) => {
            console.error('Error en petición PUT:', err);
            this.ngZone.run(() => {
                this.saveState = 'error';
                this.errorMessage = err.error?.message || 'Error al actualizar el perfil.';
                this.cdr.markForCheck();
                
                setTimeout(() => {
                    this.ngZone.run(() => {
                        this.saveState = 'idle';
                        this.cdr.markForCheck();
                    });
                }, 4000);
            });
        }
    });
  }
}
