import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-header',
  template: `
    <header class="main-header">
      <div class="header-left">
        <span class="system-title">🎓 Control de Asistencia</span>
      </div>
      <div class="header-right" *ngIf="usuario">
        <div class="user-info">
          <span class="user-name">{{ usuario.nombre_completo }}</span>
          <span class="user-role-badge" [class.badge-admin]="usuario.rol === 'admin'" [class.badge-guardia]="usuario.rol === 'guardia'">
            {{ usuario.rol | uppercase }}
          </span>
        </div>
        <button class="btn-logout" (click)="onLogout()">
          <span class="icon">🚪</span> Salir
        </button>
      </div>
    </header>
  `,
  styles: [`
    .main-header {
      height: 70px;
      background: rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 30px;
      color: #fff;
    }
    .system-title {
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: 0.5px;
      background: linear-gradient(135deg, #60a5fa, #3b82f6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .header-right {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .user-info {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
    }
    .user-name {
      font-size: 0.9rem;
      font-weight: 600;
      color: #e2e8f0;
    }
    .user-role-badge {
      font-size: 0.7rem;
      padding: 2px 8px;
      border-radius: 20px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .badge-admin {
      background: rgba(239, 68, 68, 0.2);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.4);
    }
    .badge-guardia {
      background: rgba(16, 185, 129, 0.2);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.4);
    }
    .btn-logout {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #cbd5e1;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.3s ease;
    }
    .btn-logout:hover {
      background: rgba(239, 68, 68, 0.15);
      border-color: rgba(239, 68, 68, 0.5);
      color: #f87171;
      transform: translateY(-1px);
    }
    .btn-logout:active {
      transform: translateY(0);
    }
  `]
})
export class HeaderComponent implements OnInit {
  usuario: any = null;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.usuario = user;
    });
  }

  onLogout() {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}
