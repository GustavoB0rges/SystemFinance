import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './features/auth/model/auth.guards';
import { LoginComponent } from './pages/auth/login/login';
import { DashboardHomeComponent } from './pages/dashboard/home/dashboard-home.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login'
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard]
  },
  {
    path: 'dashboard',
    component: DashboardHomeComponent,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];


