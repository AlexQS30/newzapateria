import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService, Product } from '../../services/product.service';

@Component({
  selector: 'app-categoria',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './categoria.html',
  styleUrl: './categoria.css',
})
export class CategoriaComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private cdr = inject(ChangeDetectorRef);

  categoryName: string = '';
  categoryId: number | null = null;
  products: Product[] = [];
  
  filters = {
    minPrice: null,
    maxPrice: null,
    size: ''
  };

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.products = [];
      
      const id = params['id'];
      if (id) {
        this.categoryId = Number(id);
        this.categoryName = '';
        this.applyFilters();
      } else {
        this.categoryName = params['name'];
        this.categoryId = null;
        // Resolve ID from name
        this.productService.getCategories().subscribe(categories => {
            const cat = categories.find(c => c.name.toLowerCase() === this.categoryName.toLowerCase());
            this.categoryId = cat ? cat.id : null;
            this.applyFilters();
        });
      }
    });
  }

  applyFilters() {
    const params: any = { ...this.filters };
    if (this.categoryId) params.categoryId = this.categoryId;
    
    this.productService.getFilteredProducts(params).subscribe(products => {
      this.products = products;
      this.cdr.detectChanges();
    });
  }
}
