import { Component } from '@angular/core';
import { EstudianteService } from '../../../../core/services/estudiante.service';
import { Estudiante, Asistencia } from '../../../../shared/models/estudiante.model';

@Component({
  selector: 'app-asistencia-rapida',
  template: `
    <div class="asistencia-rapida-container">
      <div class="page-header">
        <h1>⚡ Registro Rápido (Manual)</h1>
        <p class="subtitle">Registra entradas o salidas manualmente digitando el carnet del estudiante.</p>
      </div>

      <div class="rapida-grid">
        <!-- Panel de Formulario -->
        <div class="search-card">
          <h3>Formulario de Registro</h3>
          <form (ngSubmit)="consultarEstudiante()" class="search-form">
            <div class="form-group">
              <label for="carnet">Carnet del Estudiante</label>
              <div class="search-bar-row">
                <input type="text" id="carnet" name="carnet" [(ngModel)]="carnetBuscar" 
                       required placeholder="Ej: EST-2026-0001">
                <button type="submit" class="btn-primary">Buscar</button>
              </div>
            </div>
          </form>

          <div class="error-banner" *ngIf="mensajeError">
            ⚠️ {{ mensajeError }}
          </div>

          <div class="success-banner" *ngIf="mensajeExito">
            ✓ {{ mensajeExito }}
          </div>

          <!-- Detalles del estudiante encontrado -->
          <div class="student-details-card" *ngIf="estudianteEncontrado">
            <h4>Estudiante Encontrado</h4>
            <div class="details-panel">
              <div class="detail-row">
                <span class="lbl">Nombre:</span>
                <span class="val"><strong>{{ estudianteEncontrado.nombre }} {{ estudianteEncontrado.apellido }}</strong></span>
              </div>
              <div class="detail-row">
                <span class="lbl">Carrera:</span>
                <span class="val">{{ estudianteEncontrado.carrera }}</span>
              </div>
              <div class="detail-row">
                <span class="lbl">Estado:</span>
                <span class="val">
                  <span class="status-badge" [class.badge-activo]="estudianteEncontrado.estado === 'activo'" 
                        [class.badge-suspendido]="estudianteEncontrado.estado === 'suspendido'">
                    {{ estudianteEncontrado.estado | uppercase }}
                  </span>
                </span>
              </div>
            </div>

            <!-- Acciones de Registro -->
            <div class="action-buttons-row" *ngIf="estudianteEncontrado.estado === 'activo'">
              <button class="btn-primary btn-in" (click)="registrarAsistenciaManual('entrada')">
                📥 Registrar Entrada
              </button>
              <button class="btn-secondary btn-out" (click)="registrarAsistenciaManual('salida')">
                📤 Registrar Salida
              </button>
            </div>
          </div>
        </div>

        <!-- Historial de Hoy -->
        <div class="history-card">
          <div class="history-header">
            <h3>🕒 Registros Manuales de Hoy</h3>
            <button class="btn-refresh" (click)="cargarHistorial()">🔄 Recargar</button>
          </div>
          
          <div class="table-wrapper">
            <table class="custom-table" *ngIf="historialHoy.length > 0; else noHistorial">
              <thead>
                <tr>
                  <th>Carnet</th>
                  <th>Tipo</th>
                  <th>Hora</th>
                  <th>Método</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let item of historialHoy">
                  <td><span class="carnet-badge">{{ item.carnet }}</span></td>
                  <td>
                    <span class="type-badge" [class.badge-in]="item.tipo === 'entrada'" [class.badge-out]="item.tipo === 'salida'">
                      {{ item.tipo | uppercase }}
                    </span>
                  </td>
                  <td>{{ item.fecha_hora | date:'hh:mm:ss a' }}</td>
                  <td>
                    <span class="method-badge">{{ item.metodo | uppercase }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
            <ng-template #noHistorial>
              <div class="empty-state">
                <p>No se han registrado asistencias manuales hoy.</p>
              </div>
            </ng-template>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .asistencia-rapida-container {
      padding: 30px;
      display: flex;
      flex-direction: column;
      gap: 30px;
      color: #f8fafc;
      box-sizing: border-box;
    }
    .page-header h1 {
      margin: 0;
      font-size: 1.8rem;
      font-weight: 700;
    }
    .subtitle {
      margin: 6px 0 0 0;
      color: #94a3b8;
      font-size: 0.95rem;
    }

    .rapida-grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 30px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .rapida-grid {
        grid-template-columns: 1fr;
      }
    }

    /* Cards */
    .search-card, .history-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .search-card h3, .history-card h3 {
      margin: 0;
      font-size: 1.1rem;
    }

    .search-form {
      display: flex;
      flex-direction: column;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .form-group label {
      font-size: 0.85rem;
      color: #cbd5e1;
      font-weight: 600;
    }
    .search-bar-row {
      display: flex;
      gap: 12px;
    }
    .search-bar-row input {
      flex: 1;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      padding: 10px 14px;
      color: #f1f5f9;
      font-size: 0.95rem;
      box-sizing: border-box;
    }
    .search-bar-row input:focus {
      outline: none;
      border-color: #3b82f6;
    }

    .error-banner {
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #f87171;
      border-radius: 8px;
      padding: 12px;
      font-size: 0.85rem;
    }
    .success-banner {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: #34d399;
      border-radius: 8px;
      padding: 12px;
      font-size: 0.85rem;
    }

    /* Detalles Alumno */
    .student-details-card {
      background: rgba(15, 23, 42, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      animation: fadeIn 0.3s ease-out;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .student-details-card h4 {
      margin: 0;
      font-size: 0.9rem;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding-bottom: 8px;
    }
    .details-panel {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .detail-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.95rem;
    }
    .lbl {
      color: #64748b;
    }
    .val {
      color: #e2e8f0;
    }

    .status-badge {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 4px;
    }
    .badge-activo {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .badge-suspendido {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    .action-buttons-row {
      display: flex;
      gap: 12px;
      margin-top: 10px;
    }
    .action-buttons-row button {
      flex: 1;
    }
    .btn-in {
      background: linear-gradient(135deg, #10b981, #059669);
      border: none;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.25);
    }
    .btn-in:hover {
      box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
    }
    .btn-out {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #cbd5e1;
    }
    .btn-out:hover {
      background: rgba(245, 158, 11, 0.15);
      border-color: rgba(245, 158, 11, 0.4);
      color: #fbbf24;
    }

    /* Historial */
    .history-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .btn-refresh {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #cbd5e1;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.8rem;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .btn-refresh:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }

    .table-wrapper {
      overflow-x: auto;
    }
    .custom-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    .custom-table th {
      padding: 10px 12px;
      border-bottom: 2px solid rgba(255, 255, 255, 0.05);
      color: #94a3b8;
      font-size: 0.75rem;
      text-transform: uppercase;
      font-weight: 700;
    }
    .custom-table td {
      padding: 10px 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      color: #cbd5e1;
      font-size: 0.85rem;
    }
    
    .carnet-badge {
      background: rgba(59, 130, 246, 0.15);
      color: #60a5fa;
      border: 1px solid rgba(59, 130, 246, 0.3);
      padding: 2px 6px;
      border-radius: 4px;
      font-family: monospace;
      font-weight: 600;
    }
    .type-badge {
      font-size: 0.7rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 20px;
    }
    .badge-in {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .badge-out {
      background: rgba(245, 158, 11, 0.15);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.3);
    }
    .method-badge {
      font-size: 0.7rem;
      background: rgba(255, 255, 255, 0.05);
      color: #cbd5e1;
      padding: 2px 6px;
      border-radius: 4px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    /* Botones */
    .btn-primary {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      border: none;
      border-radius: 8px;
      padding: 10px 20px;
      color: white;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-primary:hover {
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
    }
    .empty-state {
      padding: 30px;
      text-align: center;
      color: #64748b;
    }
  `]
})
export class AsistenciaRapidaComponent {
  carnetBuscar = '';
  estudianteEncontrado: Estudiante | null = null;
  mensajeError = '';
  mensajeExito = '';
  historialHoy: Asistencia[] = [];

  constructor(private estudianteService: EstudianteService) {
    this.cargarHistorial();
  }

  consultarEstudiante() {
    if (!this.carnetBuscar) return;

    this.mensajeError = '';
    this.mensajeExito = '';
    this.estudianteEncontrado = null;

    this.estudianteService.getByCarnet(this.carnetBuscar).subscribe({
      next: (est) => {
        this.estudianteEncontrado = est;
        if (est.estado !== 'activo') {
          this.mensajeError = `El estudiante se encuentra en estado ${est.estado.toUpperCase()}. Registro no permitido.`;
        }
      },
      error: (err) => {
        this.mensajeError = 'Estudiante no encontrado. Verifique el carnet.';
      }
    });
  }

  registrarAsistenciaManual(tipo: 'entrada' | 'salida') {
    if (!this.estudianteEncontrado) return;

    this.mensajeError = '';
    this.mensajeExito = '';

    this.estudianteService.registrarAsistencia(this.estudianteEncontrado.carnet, tipo, 'manual').subscribe({
      next: (asistencia) => {
        this.mensajeExito = `Registro de ${tipo.toUpperCase()} exitoso para ${this.estudianteEncontrado?.nombre} ${this.estudianteEncontrado?.apellido}.`;
        this.estudianteEncontrado = null;
        this.carnetBuscar = '';
        this.cargarHistorial();
      },
      error: (err) => {
        this.mensajeError = err.error?.error || 'Error al registrar la asistencia manual.';
      }
    });
  }

  cargarHistorial() {
    // Para simplificar, obtenemos los registros generales de hoy usando la API de reportes
    const hoyStr = new Date().toISOString().split('T')[0];
    this.estudianteService.getReporteGeneral({ fechaInicio: hoyStr, fechaFin: hoyStr }).subscribe({
      next: (data) => {
        this.historialHoy = data;
      },
      error: (err) => {
        console.error('Error al cargar historial del día:', err);
      }
    });
  }
}
