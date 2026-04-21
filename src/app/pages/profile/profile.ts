import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css'],
})
export class Profile implements OnInit {
  currentUser: User | null = null;

  storedUserId: string | null = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.storedUserId = this.authService.getUserId();
  }

  logout(): void {
    this.authService.logout();
  }

  getInitial(): string {
    return this.currentUser?.name?.charAt(0).toUpperCase() || 'U';
  }

  getRoleBadgeClass(): string {
    if (this.currentUser?.role === 'admin') {
      return 'bg-purple-100 text-purple-700';
    }
    return 'bg-blue-100 text-blue-700';
  }
}
