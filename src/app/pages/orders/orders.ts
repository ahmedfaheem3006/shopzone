import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../services/order';
import { Order } from '../../models/order.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './orders.html',
  styleUrls: ['./orders.css'],
})
export class Orders implements OnInit {
  orders: Order[] = [];
  isLoading = true;

  expandedOrders: { [key: number]: boolean } = {};

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;

    this.orderService.getOrders().subscribe({
      next: (orders: Order[]) => {
        this.orders = orders.sort((a, b) => b.id - a.id);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  toggleOrder(orderId: number): void {
    this.expandedOrders[orderId] = !this.expandedOrders[orderId];
  }

  isExpanded(orderId: number): boolean {
    return this.expandedOrders[orderId] || false;
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      pending: 'badge-pending',
      processing: 'badge-processing',
      delivered: 'badge-delivered',
      cancelled: 'badge-cancelled',
    };
    return statusClasses[status] || 'badge-pending';
  }

  getStatusIcon(status: string): string {
    const icons: { [key: string]: string } = {
      pending: '⏳',
      processing: '🔄',
      delivered: '✅',
      cancelled: '❌',
    };
    return icons[status] || '⏳';
  }
}
