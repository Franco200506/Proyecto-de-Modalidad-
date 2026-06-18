import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRole = route.data['expectedRole'];
    
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    if (this.authService.hasRole(expectedRole)) {
      return true;
    }

    // Redirigir al inicio correspondiente según el rol real que tengan
    const user = this.authService.currentUserValue;
    if (user && user.rol === 'guardia') {
      this.router.navigate(['/guardia/lector']);
    } else {
      this.router.navigate(['/admin/dashboard']);
    }
    return false;
  }
}
