import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-wrapper">
      <div class="glow-sphere sphere-1"></div>
      <div class="glow-sphere sphere-2"></div>
      
      <div class="login-card">
        <div class="login-header">
          <span class="logo-icon">🛡️</span>
          <h2>Control de Asistencia</h2>
          <p class="subtitle">Inicia sesión para acceder al sistema</p>
        </div>

        <form (ngSubmit)="onSubmit()" class="login-form">
          <div class="error-banner" *ngIf="errorMessage">
            <span class="error-icon">⚠️</span> {{ errorMessage }}
          </div>

          <div class="form-group">
            <label for="username">Usuario</label>
            <div class="input-wrapper">
              <span class="input-icon">👤</span>
              <input type="text" id="username" name="username" 
                     [(ngModel)]="credentials.username" required 
                     placeholder="Ingresa tu usuario" autocomplete="username">
            </div>
          </div>

          <div class="form-group">
            <label for="password">Contraseña</label>
            <div class="input-wrapper">
              <span class="input-icon">🔒</span>
              <input type="password" id="password" name="password" 
                     [(ngModel)]="credentials.password" required 
                     placeholder="Ingresa tu contraseña" autocomplete="current-password">
            </div>
          </div>

          <button type="submit" class="btn-submit" [disabled]="loading">
            <span *ngIf="!loading">Ingresar</span>
            <span *ngIf="loading" class="spinner"></span>
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      position: relative;
      width: 100vw;
      height: 100vh;
      background: #0f172a;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      font-family: 'Inter', sans-serif;
    }
    
    /* Esferas de brillo de fondo */
    .glow-sphere {
      position: absolute;
      border-radius: 50%;
      filter: blur(100px);
      opacity: 0.15;
      z-index: 1;
    }
    .sphere-1 {
      width: 400px;
      height: 400px;
      background: #3b82f6;
      top: -100px;
      left: -100px;
    }
    .sphere-2 {
      width: 500px;
      height: 500px;
      background: #8b5cf6;
      bottom: -150px;
      right: -150px;
    }

    /* Tarjeta de Login Glassmorphic */
    .login-card {
      position: relative;
      z-index: 10;
      width: 100%;
      max-width: 420px;
      background: rgba(30, 41, 59, 0.45);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 20px;
      padding: 40px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
      box-sizing: border-box;
    }

    .login-header {
      text-align: center;
      margin-bottom: 35px;
    }
    .logo-icon {
      font-size: 3rem;
      display: block;
      margin-bottom: 12px;
    }
    .login-header h2 {
      margin: 0;
      color: #f8fafc;
      font-size: 1.6rem;
      font-weight: 700;
      letter-spacing: -0.5px;
    }
    .subtitle {
      margin: 8px 0 0 0;
      color: #94a3b8;
      font-size: 0.9rem;
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .error-banner {
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 8px;
      padding: 12px;
      color: #f87171;
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .form-group label {
      color: #cbd5e1;
      font-size: 0.85rem;
      font-weight: 600;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    .input-icon {
      position: absolute;
      left: 14px;
      color: #64748b;
      font-size: 1rem;
      pointer-events: none;
    }
    .input-wrapper input {
      width: 100%;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 10px;
      padding: 12px 14px 12px 42px;
      color: #f1f5f9;
      font-size: 0.95rem;
      transition: all 0.3s ease;
      box-sizing: border-box;
    }
    .input-wrapper input:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
      background: rgba(15, 23, 42, 0.8);
    }
    .input-wrapper input::placeholder {
      color: #475569;
    }

    .btn-submit {
      margin-top: 10px;
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      border: none;
      border-radius: 10px;
      padding: 14px;
      color: #ffffff;
      font-size: 0.95rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .btn-submit:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 18px rgba(37, 99, 235, 0.35);
      background: linear-gradient(135deg, #4f46e5, #3b82f6);
    }
    .btn-submit:active:not(:disabled) {
      transform: translateY(0);
    }
    .btn-submit:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .spinner {
      width: 20px;
      height: 20px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: #ffffff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class LoginComponent {
  credentials = { username: '', password: '' };
  loading = false;
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {
    // Si ya está logueado, redirigir
    if (this.authService.isLoggedIn()) {
      this.redirectUser();
    }
  }

  onSubmit() {
    if (!this.credentials.username || !this.credentials.password) {
      this.errorMessage = 'Por favor completa todos los campos.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.loading = false;
        this.redirectUser();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.error || 'Error al iniciar sesión. Inténtalo de nuevo.';
      }
    });
  }

  private redirectUser() {
    const user = this.authService.currentUserValue;
    if (user && user.rol === 'admin') {
      this.router.navigate(['/admin/dashboard']);
    } else if (user && user.rol === 'guardia') {
      this.router.navigate(['/guardia/lector']);
    } else {
      this.router.navigate(['/']);
    }
  }
}
