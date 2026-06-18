import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Estudiante } from '../../../../shared/models/estudiante.model';
import { EstudianteService } from '../../../../core/services/estudiante.service';
import { QrService } from '../../../../core/services/qr.service';

@Component({
  selector: 'app-generador-qr',
  template: `
    <div class="generador-container" *ngIf="estudiante">
      <div class="back-link">
        <button class="btn-back" (click)="regresar()">← Volver a Estudiantes</button>
      </div>

      <div class="card-display-wrapper">
        <div class="student-card-preview" id="credencial-imprimir">
          <div class="card-header-branding">
            <h4>CREDENCIAL ESTUDIANTIL</h4>
            <p>Universidad de Control</p>
          </div>
          <div class="card-details">
            <div class="card-qr-container">
              <img *ngIf="qrDataUrl" [src]="qrDataUrl" alt="QR Estudiante">
            </div>
            <div class="card-student-info">
              <h3>{{ estudiante.nombre }} {{ estudiante.apellido }}</h3>
              <p class="card-carrera">{{ estudiante.carrera }}</p>
              <div class="card-meta">
                <div><strong>CARNET:</strong> {{ estudiante.carnet }}</div>
                <div><strong>ESTADO:</strong> {{ estudiante.estado | uppercase }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="actions-panel">
          <h2>Generador de Códigos QR</h2>
          <p>Este código QR contiene la información del carnet en formato JSON listo para ser escaneado e identificado por el guardia de seguridad.</p>
          
          <div class="qr-json-preview">
            <strong>Contenido JSON del QR:</strong>
            <code>{{"{"}}"carnet": "{{estudiante.carnet}}"{{"}"}}</code>
          </div>

          <div class="action-buttons-group">
            <button class="btn-primary" (click)="descargarQR()">💾 Descargar Imagen QR</button>
            <button class="btn-secondary" (click)="imprimirCredencial()">🖨️ Imprimir Credencial</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .generador-container {
      padding: 30px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      color: #f8fafc;
    }
    .btn-back {
      background: none;
      border: none;
      color: #3b82f6;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-back:hover {
      text-decoration: underline;
    }

    .card-display-wrapper {
      display: grid;
      grid-template-columns: 400px 1fr;
      gap: 40px;
      align-items: start;
      margin-top: 20px;
    }
    @media (max-width: 800px) {
      .card-display-wrapper {
        grid-template-columns: 1fr;
      }
    }

    /* Estilo Credencial */
    .student-card-preview {
      background: linear-gradient(135deg, #1e3a8a, #0f172a);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
      box-sizing: border-box;
    }
    .card-header-branding {
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      padding-bottom: 12px;
    }
    .card-header-branding h4 {
      margin: 0;
      color: #60a5fa;
      font-size: 0.9rem;
      letter-spacing: 2px;
    }
    .card-header-branding p {
      margin: 4px 0 0 0;
      font-size: 0.75rem;
      color: #cbd5e1;
    }
    .card-details {
      display: flex;
      gap: 24px;
      align-items: center;
    }
    .card-qr-container {
      background: white;
      padding: 8px;
      border-radius: 8px;
      width: 120px;
      height: 120px;
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
    }
    .card-qr-container img {
      width: 100%;
      height: 100%;
      display: block;
    }
    .card-student-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .card-student-info h3 {
      margin: 0;
      font-size: 1.25rem;
      color: #ffffff;
      font-weight: 700;
    }
    .card-carrera {
      margin: 0 0 10px 0;
      font-size: 0.85rem;
      color: #94a3b8;
    }
    .card-meta {
      font-size: 0.8rem;
      color: #cbd5e1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    /* Panel de Acciones */
    .actions-panel {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 30px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }
    .actions-panel h2 {
      margin: 0;
      font-size: 1.4rem;
    }
    .actions-panel p {
      margin: 0;
      color: #cbd5e1;
      font-size: 0.95rem;
      line-height: 1.5;
    }
    .qr-json-preview {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .qr-json-preview strong {
      font-size: 0.8rem;
      color: #94a3b8;
      text-transform: uppercase;
    }
    .qr-json-preview code {
      font-family: monospace;
      color: #60a5fa;
      font-size: 1rem;
      word-break: break-all;
    }
    .action-buttons-group {
      display: flex;
      gap: 16px;
      margin-top: 10px;
    }

    .btn-primary {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      border: none;
      border-radius: 8px;
      padding: 12px 24px;
      color: white;
      font-weight: 600;
      font-size: 0.95rem;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
      transition: all 0.2s ease;
    }
    .btn-primary:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 8px;
      padding: 12px 24px;
      color: #cbd5e1;
      font-weight: 600;
      font-size: 0.95rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }
  `]
})
export class GeneradorQrComponent implements OnInit {
  estudiante: Estudiante | null = null;
  qrDataUrl = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private estudianteService: EstudianteService,
    private qrService: QrService
  ) {}

  ngOnInit() {
    const carnet = this.route.snapshot.paramMap.get('carnet');
    if (carnet) {
      this.cargarEstudiante(carnet);
    } else {
      this.router.navigate(['/admin/estudiantes']);
    }
  }

  cargarEstudiante(carnet: string) {
    this.estudianteService.getByCarnet(carnet).subscribe({
      next: (est) => {
        this.estudiante = est;
        this.generarQR(est.carnet);
      },
      error: () => {
        alert('Estudiante no encontrado');
        this.router.navigate(['/admin/estudiantes']);
      }
    });
  }

  generarQR(carnet: string) {
    this.qrService.generarQR(carnet).subscribe({
      next: (url) => {
        this.qrDataUrl = url;
      },
      error: (err) => {
        console.error('Error generando código QR:', err);
      }
    });
  }

  regresar() {
    this.router.navigate(['/admin/estudiantes']);
  }

  descargarQR() {
    if (!this.qrDataUrl || !this.estudiante) return;
    
    const link = document.createElement('a');
    link.href = this.qrDataUrl;
    link.download = `QR_${this.estudiante.carnet}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  imprimirCredencial() {
    const printContent = document.getElementById('credencial-imprimir');
    if (!printContent || !this.estudiante) return;

    const windowPrint = window.open('', '', 'left=0,top=0,width=800,height=600,toolbar=0,scrollbars=0,status=0');
    if (windowPrint) {
      windowPrint.document.write(`
        <html>
          <head>
            <title>Imprimir Carnet - ${this.estudiante.carnet}</title>
            <style>
              body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                display: flex;
                justify-content: center;
                align-items: center;
                height: 100vh;
                margin: 0;
                background-color: #f1f5f9;
              }
              .card {
                width: 400px;
                background: linear-gradient(135deg, #1e3a8a, #0f172a);
                color: white;
                border-radius: 12px;
                padding: 24px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 16px;
              }
              .card-header {
                text-align: center;
                border-bottom: 1px solid rgba(255, 255, 255, 0.15);
                padding-bottom: 10px;
              }
              .card-header h4 {
                margin: 0;
                color: #60a5fa;
                font-size: 0.9rem;
                letter-spacing: 2px;
              }
              .card-header p {
                margin: 2px 0 0 0;
                font-size: 0.7rem;
                color: #cbd5e1;
              }
              .card-body {
                display: flex;
                gap: 20px;
                align-items: center;
              }
              .qr-container {
                background: white;
                padding: 8px;
                border-radius: 8px;
                width: 120px;
                height: 120px;
                display: flex;
                justify-content: center;
                align-items: center;
              }
              .qr-container img {
                width: 100%;
                height: 100%;
              }
              .info {
                flex: 1;
                display: flex;
                flex-direction: column;
                gap: 4px;
              }
              .info h3 {
                margin: 0;
                font-size: 1.15rem;
              }
              .carrera {
                margin: 0 0 8px 0;
                font-size: 0.8rem;
                color: #94a3b8;
              }
              .meta {
                font-size: 0.75rem;
                color: #e2e8f0;
              }
            </style>
          </head>
          <body>
            <div class="card">
              <div class="card-header">
                <h4>CREDENCIAL ESTUDIANTIL</h4>
                <p>Universidad de Control</p>
              </div>
              <div class="card-body">
                <div class="qr-container">
                  <img src="${this.qrDataUrl}" alt="QR">
                </div>
                <div class="info">
                  <h3>${this.estudiante.nombre} ${this.estudiante.apellido}</h3>
                  <p class="carrera">${this.estudiante.carrera}</p>
                  <div class="meta">
                    <div><strong>CARNET:</strong> ${this.estudiante.carnet}</div>
                    <div><strong>ESTADO:</strong> ${this.estudiante.estado.toUpperCase()}</div>
                  </div>
                </div>
              </div>
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.close();
              }
            </script>
          </body>
        </html>
      `);
      windowPrint.document.close();
    }
  }
}
