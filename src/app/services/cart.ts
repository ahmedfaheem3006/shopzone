import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { CartItem } from '../models/cart-item.model';
import { AuthService } from './auth';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private apiUrl = 'http://localhost:3000/cart';

  private cartCountSubject = new BehaviorSubject<number>(0);

  cartCount$ = this.cartCountSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    // أول ما الـ Service يتعمل، لو المستخدم logged in
    // نحدث عدد الكارت
    if (this.authService.isLoggedIn()) {
      this.refreshCartCount();
    }
  }

  refreshCartCount(): void {
    const userId = this.authService.getUserId();
    if (userId) {
      this.http.get<CartItem[]>(`${this.apiUrl}?userId=${userId}`).subscribe({
        next: (items) => {
          this.cartCountSubject.next(items.length);
        },
        error: () => {
          this.cartCountSubject.next(0);
        }
      });
    }
  }

  getCartItems(): Observable<CartItem[]> {
    const userId = this.authService.getUserId();
    return this.http.get<CartItem[]>(`${this.apiUrl}?userId=${userId}`);
  }

  addToCart(item: Partial<CartItem>): Observable<CartItem> {
    return this.http.post<CartItem>(this.apiUrl, item).pipe(
      tap(() => this.refreshCartCount())
    );
  }

  updateQuantity(id: number, quantity: number): Observable<CartItem> {
    return this.http.patch<CartItem>(`${this.apiUrl}/${id}`, { quantity });
  }

  removeFromCart(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.refreshCartCount())
    );
  }

  clearCart(): void {
    this.getCartItems().subscribe({
      next: (items) => {
        items.forEach(item => {
          this.http.delete(`${this.apiUrl}/${item.id}`).subscribe();
        });
        this.cartCountSubject.next(0);
      }
    });
  }

  resetCartCount(): void {
    this.cartCountSubject.next(0);
  }
}