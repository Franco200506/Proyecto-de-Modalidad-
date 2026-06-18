import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  template: `
    <aside class="main-sidebar">
      <div class="sidebar-brand">
        <span class="logo-emoji">🛡️</span>
        <span class="brand-name">Menú Principal</span>
      </div>
      
      <nav class="sidebar-menu">
        <!-- Menú de Administrador -->
        <ng-container *ngIf="isAdmin">
          <div class="menu-section-title">ADMINISTRACIÓN</div>
          <a routerLink="/admin/dashboard" routerLinkActive="active" class="menu-item">
            <span class="menu-icon">📊</span> Dashboard
          </a>
          <a routerLink="/admin/estudiantes" routerLinkActive="active" class="menu-item">
            <span class="menu-icon">👥</span> Estudiantes
          </a>
          <a routerLink="/admin/reportes" routerLinkActive="active" class="menu-item">
            <span class="menu-icon">📁</span> Reportes
          </a>
        </ng-container>

        <!-- Menú de Guardia -->
        <ng-container *ngIf="isGuardia || isAdmin">
          <div class="menu-section-title">SEGURIDAD</div>
          <a routerLink="/guardia/lector" routerLinkActive="active" class="menu-item">
            <span class="menu-icon">📷</span> Escanear QR
          </a>
          <a routerLink="/guardia/asistencia-rapida" routerLinkActive="active" class="menu-item">
            <span class="menu-icon">⚡</span> Registro Rápido
          </a>
        </ng-container>
      </nav>
      
      <div class="sidebar-footer">
        <div class="app-version">v1.0.0 (2026)</div>
      </div>
    </aside>
  `,
  styles: [`
    .main-sidebar {
      width: 260px;
      height: calc(100vh - 70px);
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(10px);
      border-right: 1px solid rgba(255, 255, 255, 0.05);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      color: #fff;
    }
    .sidebar-brand {
      padding: 24px 30px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
    }
    .logo-emoji {
      font-size: 1.5rem;
    }
    .brand-name {
      font-weight: 700;
      font-size: 0.95rem;
      letter-spacing: 0.5px;
      color: #f1f5f9;
    }
    .sidebar-menu {
      flex: 1;
      padding: 20px 15px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .menu-section-title {
      font-size: 0.7rem;
      font-weight: 700;
      color: #64748b;
      letter-spacing: 1px;
      margin: 15px 15px 5px 15px;
    }
    .menu-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 20px;
      border-radius: 10px;
      color: #94a3b8;
      font-size: 0.9rem;
      font-weight: 600;
      text-decoration: none;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .menu-item:hover {
      background: rgba(255, 255, 255, 0.03);
      color: #f1f5f9;
      transform: translateX(4px);
    }
    .menu-item.active {
      background: linear-gradient(135deg, rgba(37, 99, 235, 0.2), rgba(29, 78, 216, 0.2));
      color: #3b82f6;
      border-left: 3px solid #3b82f6;
      padding-left: 17px;
    }
    .menu-icon {
      font-size: 1.1rem;
    }
    .sidebar-footer {
      padding: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.03);
      text-align: center;
    }
    .app-version {
      font-size: 0.75rem;
      color: #475569;
    }
  `]
})
export class SidebarComponent implements OnInit {
  isAdmin = false;
  isGuardia = false;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.isAdmin = user.rol === 'admin';
        this.isGuardia = user.rol === 'guardia';
      } else {
        this.isAdmin = false;
        this.isGuardia = false;
      }
    });
  }
}
