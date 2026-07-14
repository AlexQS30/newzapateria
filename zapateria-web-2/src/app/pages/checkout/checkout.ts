import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { PaymentService, PaymentMethod } from '../../services/payment.service';
import { PurchaseService, CheckoutRequest } from '../../services/purchase.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class CheckoutComponent implements OnInit {
  cartService = inject(CartService);
  paymentService = inject(PaymentService);
  purchaseService = inject(PurchaseService);
  router = inject(Router);
  cdr = inject(ChangeDetectorRef);
  paymentMethods: PaymentMethod[] = [];
  selectedMethod: string = '';
  loading = false;
  orderPlaced = false;
  instructions: string = '';

  ngOnInit() {
    console.log("CheckoutComponent inicializado");
    this.paymentService.getPaymentMethods().subscribe({
      next: (methods) => {
        console.log("Métodos de pago recibidos:", methods);
        this.paymentMethods = methods;
        this.cdr.detectChanges(); // Fuerza la detección de cambios
      },
      error: (err) => console.error("Error cargando pagos:", err)
    });
  }

  placeOrder() {
    console.log("Iniciando proceso de compra...");
    console.log("Cart items:", this.cartService.cartItems());
    
    this.loading = true;
    const request: CheckoutRequest = {
      items: this.cartService.cartItems().map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        color: item.color
      })),
      paymentMethod: this.selectedMethod
    };

    console.log("Request a enviar:", request);

    if (request.items.length === 0) {
      console.error("Error: El carrito está vacío, no se puede realizar la compra.");
      this.loading = false;
      return;
    }

    this.purchaseService.checkout(request).subscribe({
      next: () => {
        console.log("Compra exitosa");
        const method = this.paymentMethods.find(m => m.id === this.selectedMethod);
        this.instructions = method ? method.instructions : '';
        this.orderPlaced = true;
        this.cartService.clearCart();
        this.loading = false;
        console.log("Estado de orderPlaced:", this.orderPlaced);
        this.cdr.detectChanges(); // Fuerza detección de cambios tras actualizar estado
      },
      error: (err) => {
        console.error("Error al procesar la compra", err);
        this.loading = false;
        alert("Error al procesar la compra: " + JSON.stringify(err.error));
        this.cdr.detectChanges();
      }
    });
  }
}
