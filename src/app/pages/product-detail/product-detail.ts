import { Component, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './product-detail.html',
  styleUrls: ['./product-detail.css'],
})
export class ProductDetail implements OnInit {
  product: Product | null = null;

  quantity = 1;

  isLoading = true;
  toastMessage = '';
  showToast = false;
  toastType: 'success' | 'error' = 'success';

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private route: ActivatedRoute,
    public router: Router,
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');

    if (idParam) {
      const productId = +idParam;
      this.loadProduct(productId);
    }
  }

  loadProduct(id: number): void {
    this.isLoading = true;

    this.productService.getProductById(id).subscribe({
      next: (product: Product) => {
        this.product = product;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.router.navigate(['/not-found']);
      },
    });
  }

  isQuantityValid(): boolean {
    if (!this.product) return false;
    return this.quantity >= 1 && this.quantity <= this.product.stock;
  }

  getQuantityError(): string {
    if (!this.product) return '';
    if (this.quantity < 1) return 'Minimum quantity is 1';
    if (this.quantity > this.product.stock) {
      return `Maximum available: ${this.product.stock}`;
    }
    return '';
  }

  addToCart(): void {
    if (!this.product) return;

    if (!this.authService.isLoggedIn()) {
      this.showToastMsg('Please login first!', 'error');
      setTimeout(() => {
        this.router.navigate(['/login'], {
          queryParams: { returnUrl: `/products/${this.product?.id}` },
        });
      }, 2000);
      return;
    }

    if (!this.isQuantityValid()) {
      this.showToastMsg('Please enter a valid quantity', 'error');
      return;
    }

    const userId = this.authService.getUserId();

    const cartItem = {
      userId: Number(userId),
      productId: this.product.id,
      quantity: this.quantity,
      name: this.product.name,
      price: this.product.price,
    };

    this.cartService.addToCart(cartItem).subscribe({
      next: () => {
        this.showToastMsg(`${this.product?.name} added to cart! 🛒`, 'success');
      },
      error: () => {
        this.showToastMsg('Failed to add to cart', 'error');
      },
    });
  }

  showToastMsg(message: string, type: 'success' | 'error'): void {
    this.toastMessage = message;
    this.toastType = type;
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
