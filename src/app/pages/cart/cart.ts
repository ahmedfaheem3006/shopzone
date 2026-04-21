// src/app/pages/cart/cart.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart';
import { OrderService } from '../../services/order';
import { AuthService } from '../../services/auth';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class Cart implements OnInit {

  cartItems: CartItem[] = [];
  
  isLoading = true;

  toastMessage = '';
  showToast = false;
  toastType: 'success' | 'error' = 'success';

  isPlacingOrder = false;

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCart();
  }

  loadCart(): void {
    this.isLoading = true;
    
    this.cartService.getCartItems().subscribe({
      next: (items: CartItem[]) => {
        this.cartItems = items;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  getTotal(): number {
    return this.cartItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);
  }

  updateQuantity(item: CartItem): void {
    if (item.quantity < 1) {
      item.quantity = 1;
    }

    this.cartService.updateQuantity(item.id, item.quantity).subscribe({
      next: () => {
      },
      error: () => {
        this.showToastMsg('Failed to update quantity', 'error');
      }
    });
  }

  removeItem(item: CartItem): void {
    this.cartService.removeFromCart(item.id).subscribe({
      next: () => {
        this.cartItems = this.cartItems.filter(i => i.id !== item.id);
        this.showToastMsg(`${item.name} removed from cart`, 'success');
      },
      error: () => {
        this.showToastMsg('Failed to remove item', 'error');
      }
    });
  }

  placeOrder(): void {
    if (this.cartItems.length === 0) return;
    
    this.isPlacingOrder = true;

    const userId = this.authService.getUserId();

    const order = {
      userId: Number(userId),
      total: this.getTotal(),
      status: 'pending' as const,
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
      items: this.cartItems.map(item => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      }))
    };

    this.orderService.placeOrder(order).subscribe({
      next: () => {
        this.cartService.clearCart();
        this.cartItems = [];
        this.isPlacingOrder = false;
        this.showToastMsg('Order placed successfully! 🎉', 'success');

        setTimeout(() => {
          this.router.navigate(['/orders']);
        }, 2000);
      },
      error: () => {
        this.isPlacingOrder = false;
        this.showToastMsg('Failed to place order', 'error');
      }
    });
  }

  showToastMsg(message: string, type: 'success' | 'error'): void {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => { this.showToast = false; }, 3000);
  }
}