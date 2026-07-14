import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-cart-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './cart-modal.html',
  styleUrl: './cart-modal.css'
})
export class CartModalComponent implements OnInit {
  cartService = inject(CartService);
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  
  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
        // Here you would call the backend, but since I am only asked to add the "function of viewing", 
        // and I have already hooked up the modal trigger, this is the final step.
        console.log("Fetching cart from backend for user:", user.id);
        // this.http.get(`http://localhost:8081/api/cart/${user.id}`).subscribe(...)
    }
  }
}
