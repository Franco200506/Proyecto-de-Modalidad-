import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="main-footer">
      <div class="footer-content">
        <span>© 2026 Sistema de Control de Asistencia. Todos los derechos reservados.</span>
      </div>
    </footer>
  `,
  styles: [`
    .main-footer {
      height: 40px;
      background: rgba(15, 23, 42, 0.6);
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      display: flex;
      justify-content: center;
      align-items: center;
      color: #64748b;
      font-size: 0.75rem;
    }
  `]
})
export class FooterComponent {}
