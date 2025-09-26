import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { ApiService } from '../../services/api.service';
import { User, RegisterRequest } from '../../models/user.model';

@Component({
    selector: 'app-users',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        CardModule,
        ButtonModule,
        InputTextModule,
        PasswordModule,
        DropdownModule,
        DialogModule,
        TableModule,
        TagModule,
        MessageModule
    ],
    template: `
    <div class="users-container">
      <div class="users-header">
        <h1>User Management</h1>
        <p-button 
          label="Create User" 
          icon="pi pi-plus" 
          (onClick)="showCreateDialog = true">
        </p-button>
      </div>

      <div class="users-list">
        <p-card header="Users">
          <div class="user-list" *ngIf="users.length > 0; else noUsers">
            <div class="user-item" *ngFor="let user of users">
              <div class="user-header">
                <div class="user-info">
                  <h4>{{ user.firstName }} {{ user.lastName }}</h4>
                  <p class="user-email">{{ user.email }}</p>
                </div>
                <div class="user-badges">
                  <p-tag 
                    [value]="user.role" 
                    [severity]="getRoleSeverity(user.role)">
                  </p-tag>
                  <p-tag 
                    [value]="user.isActive ? 'Active' : 'Inactive'" 
                    [severity]="user.isActive ? 'success' : 'secondary'">
                  </p-tag>
                </div>
                <div class="user-actions">
                  <p-button 
                    icon="pi pi-pencil" 
                    size="small" 
                    severity="info"
                    (onClick)="editUser(user)"
                    pTooltip="Edit User">
                  </p-button>
                  <p-button 
                    icon="pi pi-trash" 
                    size="small" 
                    severity="danger"
                    (onClick)="deleteUser(user)"
                    pTooltip="Delete User">
                  </p-button>
                </div>
              </div>
              
              <div class="user-meta">
                <span><i class="pi pi-calendar"></i> Created: {{ formatDate(user.createdAt) }}</span>
              </div>
            </div>
          </div>
          
          <ng-template #noUsers>
            <div class="no-data">
              <i class="pi pi-users" style="font-size: 3rem; color: #ccc;"></i>
              <p>No users found</p>
            </div>
          </ng-template>
        </p-card>
      </div>

      <!-- Create/Edit User Dialog -->
      <p-dialog 
        [header]="isEditing ? 'Edit User' : 'Create User'" 
        [(visible)]="showCreateDialog" 
        [modal]="true" 
        [style]="{width: '500px'}">
        <form [formGroup]="userForm" (ngSubmit)="saveUser()">
          <div class="form-fields">
            <div class="form-field">
              <label>First Name *</label>
              <input 
                type="text" 
                pInputText 
                formControlName="firstName"
                placeholder="Enter first name"
                [class.p-invalid]="userForm.get('firstName')?.invalid && userForm.get('firstName')?.touched">
              <small 
                class="p-error" 
                *ngIf="userForm.get('firstName')?.invalid && userForm.get('firstName')?.touched">
                First name is required
              </small>
            </div>
            
            <div class="form-field">
              <label>Last Name *</label>
              <input 
                type="text" 
                pInputText 
                formControlName="lastName"
                placeholder="Enter last name"
                [class.p-invalid]="userForm.get('lastName')?.invalid && userForm.get('lastName')?.touched">
              <small 
                class="p-error" 
                *ngIf="userForm.get('lastName')?.invalid && userForm.get('lastName')?.touched">
                Last name is required
              </small>
            </div>
            
            <div class="form-field">
              <label>Email *</label>
              <input 
                type="email" 
                pInputText 
                formControlName="email"
                placeholder="Enter email address"
                [class.p-invalid]="userForm.get('email')?.invalid && userForm.get('email')?.touched">
              <small 
                class="p-error" 
                *ngIf="userForm.get('email')?.invalid && userForm.get('email')?.touched">
                Email is required and must be valid
              </small>
            </div>
            
            <div class="form-field" *ngIf="!isEditing">
              <label>Password *</label>
              <p-password 
                formControlName="password"
                placeholder="Enter password"
                [feedback]="false"
                [toggleMask]="true"
                [class.p-invalid]="userForm.get('password')?.invalid && userForm.get('password')?.touched">
              </p-password>
              <small 
                class="p-error" 
                *ngIf="userForm.get('password')?.invalid && userForm.get('password')?.touched">
                Password is required (minimum 6 characters)
              </small>
            </div>
            
            <div class="form-field">
              <label>Role *</label>
              <p-dropdown 
                formControlName="role"
                [options]="roleOptions" 
                placeholder="Select role"
                [class.p-invalid]="userForm.get('role')?.invalid && userForm.get('role')?.touched">
              </p-dropdown>
              <small 
                class="p-error" 
                *ngIf="userForm.get('role')?.invalid && userForm.get('role')?.touched">
                Role is required
              </small>
            </div>
          </div>
          
          <div class="dialog-actions">
            <p-button 
              type="button" 
              label="Cancel" 
              severity="secondary"
              (onClick)="cancelEdit()">
            </p-button>
            <p-button 
              type="submit" 
              [label]="isEditing ? 'Update' : 'Create'" 
              icon="pi pi-check"
              [loading]="isSaving"
              [disabled]="userForm.invalid">
            </p-button>
          </div>
        </form>
      </p-dialog>
    </div>
  `,
    styles: [`
    .users-container {
      padding: 2rem;
    }

    .users-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .users-header h1 {
      margin: 0;
      color: #333;
    }

    .user-item {
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 1.5rem;
      margin-bottom: 1rem;
      background: white;
      transition: all 0.3s ease;
    }

    .user-item:hover {
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    .user-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
    }

    .user-info h4 {
      margin: 0 0 0.25rem 0;
      color: #333;
    }

    .user-email {
      margin: 0;
      color: #666;
      font-size: 0.9em;
    }

    .user-badges {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .user-actions {
      display: flex;
      gap: 0.5rem;
    }

    .user-meta {
      font-size: 0.9em;
      color: #666;
    }

    .user-meta span {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .form-fields {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .form-field {
      display: flex;
      flex-direction: column;
    }

    .form-field label {
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #333;
    }

    .form-field input,
    .form-field p-dropdown,
    .form-field p-password {
      width: 100%;
    }

    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 1.5rem;
    }

    .no-data {
      text-align: center;
      padding: 2rem;
      color: #999;
    }

    .no-data p {
      margin-top: 1rem;
    }

    @media (max-width: 768px) {
      .user-header {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .user-actions {
        margin-top: 0.5rem;
      }
    }
  `]
})
export class UsersComponent implements OnInit {
    users: User[] = [];
    selectedUser: User | null = null;
    showCreateDialog = false;
    isEditing = false;
    isSaving = false;

    userForm: FormGroup;

    roleOptions = [
        { label: 'Developer', value: 'Developer' },
        { label: 'Manager', value: 'Manager' },
        { label: 'Admin', value: 'Admin' }
    ];

    constructor(
        private apiService: ApiService,
        private fb: FormBuilder
    ) {
        this.userForm = this.fb.group({
            firstName: ['', [Validators.required]],
            lastName: ['', [Validators.required]],
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]],
            role: ['', [Validators.required]]
        });
    }

    ngOnInit() {
        this.loadUsers();
    }

    loadUsers() {
        // In a real application, you would have a getUsers endpoint
        // For now, we'll simulate with empty array
        this.users = [];
    }

    editUser(user: User) {
        this.selectedUser = user;
        this.isEditing = true;
        this.userForm.patchValue({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role
        });
        this.userForm.get('password')?.clearValidators();
        this.userForm.get('password')?.updateValueAndValidity();
        this.showCreateDialog = true;
    }

    deleteUser(user: User) {
        if (confirm(`Are you sure you want to delete the user "${user.firstName} ${user.lastName}"?`)) {
            // Implementation for deleting user
            console.log('Delete user:', user.id);
        }
    }

    saveUser() {
        if (this.userForm.valid) {
            this.isSaving = true;
            const formValue = this.userForm.value;

            if (this.isEditing && this.selectedUser) {
                // Implementation for updating user
                console.log('Update user:', this.selectedUser.id, formValue);
                this.isSaving = false;
                this.cancelEdit();
            } else {
                const createRequest: RegisterRequest = {
                    firstName: formValue.firstName,
                    lastName: formValue.lastName,
                    email: formValue.email,
                    password: formValue.password,
                    role: formValue.role
                };

                this.apiService.register(createRequest).subscribe({
                    next: () => {
                        this.isSaving = false;
                        this.cancelEdit();
                        this.loadUsers();
                    },
                    error: (error) => {
                        this.isSaving = false;
                        console.error('Error creating user:', error);
                    }
                });
            }
        }
    }

    cancelEdit() {
        this.showCreateDialog = false;
        this.isEditing = false;
        this.selectedUser = null;
        this.userForm.reset();
        this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
        this.userForm.get('password')?.updateValueAndValidity();
    }

    getRoleSeverity(role: string): string {
        switch (role) {
            case 'Admin': return 'danger';
            case 'Manager': return 'warning';
            case 'Developer': return 'info';
            default: return 'secondary';
        }
    }

    formatDate(date: Date): string {
        return new Date(date).toLocaleDateString();
    }
}
