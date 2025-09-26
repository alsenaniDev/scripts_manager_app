import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';

export const routes: Routes = [
    {
        path: '',
        redirectTo: '/dashboard',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () => import('./components/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [AuthGuard]
    },
    {
        path: 'projects',
        loadComponent: () => import('./components/projects/projects.component').then(m => m.ProjectsComponent),
        canActivate: [AuthGuard]
    },
    {
        path: 'scripts',
        loadComponent: () => import('./components/scripts/scripts.component').then(m => m.ScriptsComponent),
        canActivate: [AuthGuard]
    },
    {
        path: 'approvals',
        loadComponent: () => import('./components/approvals/approvals.component').then(m => m.ApprovalsComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['Manager', 'Admin'] }
    },
    {
        path: 'users',
        loadComponent: () => import('./components/users/users.component').then(m => m.UsersComponent),
        canActivate: [AuthGuard, RoleGuard],
        data: { roles: ['Admin'] }
    },
    {
        path: '**',
        redirectTo: '/dashboard'
    }
];
