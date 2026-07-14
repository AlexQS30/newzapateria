import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './product.html',
  styleUrl: './product.css',
})
export class ProductComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  product: any = null;
  selectedSize: string = '';
  selectedColor: string = '';
  selectedQty: number = 1;

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    this.loadProduct(id);
  }

  loadProduct(id: string) {
    console.log('Intentando cargar producto:', id);
    this.productService.getProductById(id).subscribe({
      next: (product) => {
        console.log('Producto recibido:', product);
        this.product = product;
        if (product.variants && product.variants.length > 0) {
          this.selectedSize = product.variants[0].size;
          this.selectedColor = product.variants[0].color;
        }
        this.cdr.detectChanges(); // Forzar detección de cambios
      },
      error: (err) => {
        console.error('ERROR CRÍTICO al cargar producto:', err);
      }
    });
  }

  get availableSizes(): string[] {
    if (!this.product || !this.product.variants) return [];
    return Array.from(new Set(this.product.variants.map((v: any) => v.size)));
  }

  get availableColors(): string[] {
    if (!this.product || !this.product.variants) return [];
    return Array.from(new Set(this.product.variants
      .filter((v: any) => v.size === this.selectedSize)
      .map((v: any) => v.color)));
  }

  addToCart() {
    if (!this.authService.isLoggedIn()) {
      alert('Debes iniciar sesión para comprar productos.');
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addItem({
      productId: this.product.id,
      name: this.product.name,
      price: this.product.price,
      quantity: this.selectedQty,
      size: this.selectedSize,
      color: this.selectedColor,
      image: this.product.image
    });
    alert('Producto agregado al carrito.');
  }
}
