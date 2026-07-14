import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  private readonly API_AUTH = 'http://localhost:8081/api/auth';
  private readonly API_SHOES = 'http://localhost:8081/api/shoes';
  private readonly API_PURCHASES = 'http://localhost:8081/api/purchases';
  private readonly API_DASHBOARD = 'http://localhost:8081/api/dashboard';

  user = this.authService.getCurrentUser();
  activeSection = 'dashboard';
  isLoading = false;
  
  users: any[] = [];
  products: any[] = [];
  purchases: any[] = [];
  categories: any[] = [];
  reviews: any[] = [];
  analytics: any = { topBuyers: [], topProducts: [], peakMonth: '' };
  
  // Cache flags
  private loadedUsers = false;
  private loadedProducts = false;
  private loadedPurchases = false;
  private loadedCategories = false;
  private loadedReviews = false;
  private loadedAnalytics = false;
  
  stats = { users: 0, products: 0, sales: 0, revenue: 0 };
  
  currentProduct: any = null;
  currentUser: any = null;
  currentCategory: any = null;
  tempStatuses: { [key: string]: string } = {};
  isEdit = false;
  isEditUser = false;
  isEditCategory = false;
  showPassword = false;

  feedbackMessage: string | null = null;
  feedbackType: 'success' | 'error' = 'success';

  showFeedback(message: string, type: 'success' | 'error' = 'success') {
    this.feedbackMessage = message;
    this.feedbackType = type;
    setTimeout(() => {
        this.feedbackMessage = null;
    }, 3000);
  }

  ngOnInit() {
    if (!this.authService.isLoggedIn() || this.user?.role !== 'ADMIN') {
        this.authService.logout();
    }
    this.loadStats();
    this.loadAnalytics();
  }

  mostrarSeccion(seccion: string) {
    this.activeSection = seccion;
    if (seccion === 'usuarios' && !this.loadedUsers) this.loadUsers();
    if (seccion === 'productos' && !this.loadedProducts) this.loadProducts();
    if (seccion === 'ordenes' && !this.loadedPurchases) this.loadPurchases();
    if (seccion === 'categorias' && !this.loadedCategories) this.loadCategories();
    if (seccion === 'resenas' && !this.loadedReviews) this.loadReviews();
  }

  errorMessage = '';

  loadStats() {
    this.isLoading = true;
    this.errorMessage = '';
    console.time('LoadStats');
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    
    this.http.get<any>(`${this.API_DASHBOARD}/stats`, { headers }).subscribe({
        next: (s) => {
            this.stats = s;
            this.isLoading = false;
            console.timeEnd('LoadStats');
            this.cdr.detectChanges();
        },
        error: (err) => {
            this.errorMessage = 'Error al cargar las estadísticas. Intenta de nuevo más tarde.';
            console.error('Error loading stats:', err);
            this.isLoading = false;
            this.cdr.detectChanges();
        }
    });
  }

  loadAnalytics() {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    this.http.get<any>(`${this.API_DASHBOARD}/analytics`, { headers }).subscribe(a => {
        this.analytics = a;
        this.loadedAnalytics = true;
        this.cdr.detectChanges();
    });
  }

  // ... (existing load methods)

  loadUsers() {
    this.isLoading = true;
    this.errorMessage = '';
    console.time('LoadUsers');
    const token = this.authService.getToken();
    this.http.get<any[]>(`${this.API_AUTH}/users`, {
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
    }).subscribe({
        next: (users) => {
            this.users = users;
            this.loadedUsers = true;
            this.isLoading = false;
            console.timeEnd('LoadUsers');
            this.cdr.detectChanges();
        },
        error: () => {
            this.errorMessage = 'No se pudieron cargar los usuarios.';
            this.isLoading = false;
            this.cdr.detectChanges();
        }
    });
  }

  loadProducts() {
    this.isLoading = true;
    this.errorMessage = '';
    console.time('LoadProducts');
    this.http.get<any[]>(`${this.API_SHOES}`).subscribe({
        next: (p) => {
            this.products = p;
            this.loadedProducts = true;
            this.isLoading = false;
            console.timeEnd('LoadProducts');
            this.cdr.detectChanges();
        },
        error: () => {
            this.errorMessage = 'No se pudieron cargar los productos.';
            this.isLoading = false;
            this.cdr.detectChanges();
        }
    });
  }

  loadPurchases() {
    this.isLoading = true;
    this.errorMessage = '';
    console.time('LoadPurchases');
    const token = this.authService.getToken();
    this.http.get<any[]>(`${this.API_PURCHASES}`, {
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
    }).subscribe({
        next: (p) => {
            this.purchases = p;
        this.tempStatuses = {};
        this.purchases.forEach(purchase => {
          this.tempStatuses[purchase.id] = purchase.status;
        });
            this.loadedPurchases = true;
            this.isLoading = false;
            console.timeEnd('LoadPurchases');
            this.cdr.detectChanges();
        },
        error: () => {
            this.errorMessage = 'No se pudieron cargar las órdenes.';
            this.isLoading = false;
            this.cdr.detectChanges();
        }
    });
  }

  loadCategories() {
    this.isLoading = true;
    this.errorMessage = '';
    console.time('LoadCategories');
    this.http.get<any[]>(`${this.API_SHOES.replace('/shoes', '/categories')}`).subscribe({
        next: (c) => {
            this.categories = c;
            this.loadedCategories = true;
            this.isLoading = false;
            console.timeEnd('LoadCategories');
            this.cdr.detectChanges();
        },
        error: () => {
            this.errorMessage = 'No se pudieron cargar las categorías.';
            this.isLoading = false;
            this.cdr.detectChanges();
        }
    });
  }

  loadReviews() {
    this.isLoading = true;
    this.errorMessage = '';
    console.time('LoadReviews');
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    this.http.get<any[]>(`http://localhost:8081/api/reviews`, { headers }).subscribe({
        next: (r) => {
            this.reviews = r;
            this.loadedReviews = true;
            this.isLoading = false;
            console.timeEnd('LoadReviews');
            this.cdr.detectChanges();
        },
        error: () => {
            this.errorMessage = 'No se pudieron cargar las reseñas.';
            this.isLoading = false;
            this.cdr.detectChanges();
        }
    });
  }

  approveReview(id: number) {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    this.http.patch(`http://localhost:8081/api/reviews/${id}/approve`, {}, { headers }).subscribe(() => this.loadReviews());
  }

  deleteReview(id: number) {
    if (!confirm("¿Eliminar reseña?")) return;
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    this.http.delete(`http://localhost:8081/api/reviews/${id}`, { headers }).subscribe(() => this.loadReviews());
  }

  updatePurchaseStatus(id: string, event: any) {
    this.tempStatuses[id] = (event.target.value || '').trim().toUpperCase();
  }

  saveStatus(id: string) {
    const newStatus = (this.tempStatuses[id] || '').trim().toUpperCase();
    if (!newStatus) return;
    
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
    
    this.http.patch(`${this.API_PURCHASES}/${id}/status`, { status: newStatus }, { headers })
        .subscribe({
            next: () => { this.showFeedback('Estado actualizado con éxito'); this.loadPurchases(); },
            error: () => this.showFeedback('Error al actualizar estado', 'error')
        });
  }


  initProductForm(product: any = null) {
    this.isEdit = !!product;
    const categoryId = product?.categoryId ?? product?.category?.id ?? this.categories[0]?.id ?? null;
    const isActive = product?.isActive ?? product?.active ?? true;

    // Normalizar el payload para que el formulario trabaje con categoryId/isActive
    this.currentProduct = product
      ? { ...JSON.parse(JSON.stringify(product)), categoryId, isActive }
      : { name: '', price: 0, stock: 0, discount: 0, image: '', rating: 0, categoryId, isActive };

    if (!this.loadedCategories) this.loadCategories();
  }

  initUserForm(user: any = null) {
    this.isEditUser = !!user;
    this.currentUser = user ? { ...user, password: '' } : { firstName: '', lastName: '', email: '', password: '', role: 'USER', isActive: true };
  }

  initCategoryForm(category: any = null) {
    this.isEditCategory = !!category;
    this.currentCategory = category ? { ...category } : { name: '', image: '' };
  }

  saveProduct() {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
    const payload = {
      id: this.currentProduct?.id,
      name: this.currentProduct?.name ?? '',
      price: Number(this.currentProduct?.price ?? 0),
      image: this.currentProduct?.image ?? '',
      categoryId: this.currentProduct?.categoryId ?? this.currentProduct?.category?.id ?? null,
      stock: Number(this.currentProduct?.stock ?? 0),
      discount: Number(this.currentProduct?.discount ?? 0),
      rating: Number(this.currentProduct?.rating ?? 0),
      active: this.currentProduct?.isActive ?? this.currentProduct?.active ?? true,
      isNew: this.currentProduct?.isNew ?? false,
      variants: this.currentProduct?.variants ?? [],
      photos: this.currentProduct?.photos ?? []
    };
    
    if (this.isEdit) {
      this.http.put(`${this.API_SHOES}/${this.currentProduct.id}`, payload, { headers }).subscribe({
        next: () => { this.showFeedback('Producto actualizado'); this.finishProductForm(); },
        error: () => this.showFeedback('Error al actualizar producto', 'error')
      });
    } else {
      this.http.post(`${this.API_SHOES}`, payload, { headers }).subscribe({
        next: () => { this.showFeedback('Producto creado'); this.finishProductForm(); },
        error: () => this.showFeedback('Error al crear producto', 'error')
      });
    }
  }

  saveUser() {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
    
    if (this.isEditUser) {
        this.http.put(`${this.API_AUTH}/users/${this.currentUser.id}`, this.currentUser, { headers }).subscribe({
            next: () => { this.showFeedback('Usuario actualizado'); this.finishUserForm(); },
            error: () => this.showFeedback('Error al actualizar usuario', 'error')
        });
    } else {
        this.http.post(`${this.API_AUTH}/register`, this.currentUser, { headers }).subscribe({
            next: () => { this.showFeedback('Usuario creado'); this.finishUserForm(); },
            error: () => this.showFeedback('Error al crear usuario', 'error')
        });
    }
  }

  saveCategory() {
    const token = this.authService.getToken();
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });
    const url = `${this.API_SHOES.replace('/shoes', '/categories')}`;
    
    if (this.isEditCategory) {
        this.http.put(`${url}/${this.currentCategory.id}`, this.currentCategory, { headers }).subscribe({
            next: () => { this.showFeedback('Categoría actualizada'); this.finishCategoryForm(); },
        error: (error) => this.showFeedback(error?.error?.message || 'Error al actualizar categoría', 'error')
        });
    } else {
        this.http.post(url, this.currentCategory, { headers }).subscribe({
            next: () => { this.showFeedback('Categoría creada'); this.finishCategoryForm(); },
        error: (error) => this.showFeedback(error?.error?.message || 'Error al crear categoría', 'error')
        });
    }
  }

  finishProductForm() {
    this.currentProduct = null;
    this.loadProducts();
  }

  finishUserForm() {
    this.currentUser = null;
    this.loadUsers();
  }

  finishCategoryForm() {
    this.currentCategory = null;
    this.loadCategories();
  }

  deleteProduct(id: string) {
    if (!confirm("¿Eliminar producto?")) return;
    const token = this.authService.getToken();
    this.http.delete(`${this.API_SHOES}/${id}`, {
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
    }).subscribe({
        next: () => { this.showFeedback('Producto eliminado'); this.loadProducts(); },
        error: () => this.showFeedback('Error al eliminar producto', 'error')
    });
  }

  deleteUser(id: string) {
    if (!confirm("¿Eliminar usuario?")) return;
    const token = this.authService.getToken();
    this.http.delete(`${this.API_AUTH}/users/${id}`, {
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
    }).subscribe({
        next: () => { this.showFeedback('Usuario eliminado'); this.loadUsers(); },
        error: () => this.showFeedback('Error al eliminar usuario', 'error')
    });
  }

  deleteCategory(id: string) {
    if (!confirm("¿Eliminar categoría?")) return;
    const token = this.authService.getToken();
    this.http.delete(`${this.API_SHOES.replace('/shoes', '/categories')}/${id}`, {
        headers: new HttpHeaders({ Authorization: `Bearer ${token}` })
    }).subscribe({
        next: () => { this.showFeedback('Categoría eliminada'); this.loadCategories(); },
        error: () => this.showFeedback('Error al eliminar categoría', 'error')
    });
  }

  logout() {
    this.authService.logout();
  }
}
