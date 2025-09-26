import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';
import { AuthService } from './services/auth.service';
import { User } from './models/user.model';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, RouterOutlet, MenubarModule, ButtonModule],
    template: `
    <div class="app-container">
      <p-menubar [model]="menuItems" [style]="{'background-color': '#1976d2', 'border': 'none'}">
        <ng-template pTemplate="end">
          <div *ngIf="currentUser; else loginTemplate" class="user-info">
            <span class="user-name">{{ currentUser.firstName }} {{ currentUser.lastName }}</span>
            <span class="user-role">{{ currentUser.role }}</span>
            <p-button 
              label="Logout" 
              icon="pi pi-sign-out" 
              severity="secondary" 
              size="small"
              (onClick)="logout()">
            </p-button>
          </div>
          <ng-template #loginTemplate>
            <p-button 
              label="Login" 
              icon="pi pi-sign-in" 
              severity="secondary" 
              size="small"
              (onClick)="navigateToLogin()">
            </p-button>
          </ng-template>
        </ng-template>
      </p-menubar>
      
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
    styles: [`
    .app-container {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .main-content {
      flex: 1;
      padding: 2rem;
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: 1rem;
      color: white;
    }
    
    .user-name {
      font-weight: 600;
    }
    
    .user-role {
      background-color: rgba(255, 255, 255, 0.2);
      padding: 0.25rem 0.5rem;
      border-radius: 4px;
      font-size: 0.8em;
    }
  `]
})
export class AppComponent {
    currentUser: User | null = null;
    menuItems: MenuItem[] = [];

    constructor(private authService: AuthService) {
        this.authService.currentUser$.subscribe(user => {
            this.currentUser = user;
            this.updateMenuItems();
        });
    }

    private updateMenuItems() {
        this.menuItems = [
            {
                label: 'Dashboard',
                icon: 'pi pi-home',
                routerLink: ['/dashboard']
            },
            {
                label: 'Projects',
                icon: 'pi pi-folder',
                routerLink: ['/projects']
            },
            {
                label: 'Scripts',
                icon: 'pi pi-file',
                routerLink: ['/scripts']
            }
        ];

        if (this.currentUser?.role === 'Manager' || this.currentUser?.role === 'Admin') {
            this.menuItems.push({
                label: 'Approvals',
                icon: 'pi pi-check-circle',
                routerLink: ['/approvals']
            });
        }

        if (this.currentUser?.role === 'Admin') {
            this.menuItems.push({
                label: 'Users',
                icon: 'pi pi-users',
                routerLink: ['/users']
            });
        }
    }

    logout() {
        this.authService.logout();
    }

    navigateToLogin() {
        window.location.href = '/login';
    }
}
