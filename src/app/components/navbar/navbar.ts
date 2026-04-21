// src/app/components/navbar/navbar.ts

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css'],
})
export class Navbar implements OnInit, OnDestroy {
  isLoggedIn = false;
  currentUser: User | null = null;
  cartCount = 0;
  isMobileMenuOpen = false;
  private cartSub: Subscription | null = null;

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.updateAuthState();

    this.router.events.subscribe(() => {
      this.updateAuthState();
    });

    this.cartSub = this.cartService.cartCount$.subscribe((count) => {
      this.cartCount = count;
    });
  }

  updateAuthState(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.currentUser = this.authService.getCurrentUser();
  }

  // ===== الدوال اللي كانت ناقصة =====

  /**
   * فتح/قفل القائمة الجانبية للموبايل
   * لو مفتوحة بتقفلها والعكس
   */
  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  /**
   * قفل القائمة الجانبية
   * بتتنادي لما المستخدم يضغط على أي رابط في قائمة الموبايل
   * عشان القائمة تتقفل بعد ما يختار صفحة
   */
  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  // ===== نهاية الإضافة =====

  logout(): void {
    this.cartService.resetCartCount();
    this.authService.logout();
    this.isMobileMenuOpen = false;
  }

  ngOnDestroy(): void {
    if (this.cartSub) {
      this.cartSub.unsubscribe();
      this.cartSub = null;
    }
  }
}