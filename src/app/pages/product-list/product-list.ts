import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.css'],
})
export class ProductList implements OnInit {
  products: Product[] = [];

  filteredProducts: Product[] = [];

  searchTerm = '';

  selectedCategory = '';

  categories: string[] = [];

  isLoading = true;

  toastMessage = '';
  showToast = false;

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;

    this.productService.getAllProducts().subscribe({
      next: (products: Product[]) => {
        this.products = products;
        this.filteredProducts = products;

        this.categories = Array.from(new Set(products.map((p) => p.category)));

        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  filterProducts(): void {
    this.filteredProducts = this.products.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesCategory = !this.selectedCategory || product.category === this.selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }

  addToCart(product: Product): void {
    if (!this.authService.isLoggedIn()) {
      this.showToastMessage('Please login first to add items to cart!');
      return;
    }

    if (product.stock <= 0) {
      this.showToastMessage('This product is out of stock!');
      return;
    }

    const userId = this.authService.getUserId();

    const cartItem = {
      userId: Number(userId),
      productId: product.id,
      quantity: 1,
      name: product.name,
      price: product.price,
    };

    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        this.showToastMessage(`${product.name} added to cart! 🛒`);
      },
      error: () => {
        this.showToastMessage('Failed to add to cart. Try again.');
      },
    });
  }

  showToastMessage(message: string): void {
    this.toastMessage = message;
    this.showToast = true;

    setTimeout(() => {
      this.showToast = false;
    }, 3000);
  }

  getStars(rating: number): boolean[] {
    const stars: boolean[] = [];
    const rounded = Math.round(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= rounded);
    }
    return stars;
  }
}
