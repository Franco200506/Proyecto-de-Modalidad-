import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { EstudianteService } from '../../../../core/services/estudiante.service';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <h1>📊 Panel de Control Administrativo</h1>
        <p class="subtitle">Resumen y analíticas de la asistencia estudiantil en tiempo real</p>
      </div>

      <!-- Tarjetas de Estadísticas -->
      <div class="stats-grid">
        <div class="stat-card blue-glow">
          <div class="stat-icon">👥</div>
          <div class="stat-info">
            <h3>Total Estudiantes</h3>
            <h2>{{ totalEstudiantes }}</h2>
            <span class="stat-trend">Activos en el sistema</span>
          </div>
        </div>

        <div class="stat-card green-glow">
          <div class="stat-icon">✅</div>
          <div class="stat-info">
            <h3>Presentes Hoy</h3>
            <h2>{{ presentesHoy }}</h2>
            <span class="stat-trend">Entradas registradas</span>
          </div>
        </div>

        <div class="stat-card red-glow">
          <div class="stat-icon">❌</div>
          <div class="stat-info">
            <h3>Ausentes Hoy</h3>
            <h2>{{ ausentesHoy }}</h2>
            <span class="stat-trend">Estudiantes sin registro</span>
          </div>
        </div>

        <div class="stat-card yellow-glow">
          <div class="stat-icon">📈</div>
          <div class="stat-info">
            <h3>Tasa de Asistencia</h3>
            <h2>{{ porcentajeAsistencia }}%</h2>
            <div class="progress-bar-container">
              <div class="progress-bar" [style.width.%]="porcentajeAsistencia"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Gráficos -->
      <div class="charts-grid">
        <div class="chart-card">
          <h3>📅 Asistencia Semanal (Entradas)</h3>
          <div class="chart-wrapper">
            <canvas id="asistenciaChart"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <h3>🎓 Distribución por Carrera</h3>
          <div class="chart-wrapper">
            <canvas id="carreraChart"></canvas>
          </div>
        </div>
      </div>

      <!-- Tabla de últimos registros -->
      <div class="table-card">
        <div class="table-header">
          <h3>🕒 Últimos Registros de Asistencia</h3>
          <button class="btn-refresh" (click)="cargarDashboard()">🔄 Actualizar</button>
        </div>
        
        <div class="table-wrapper">
          <table class="custom-table" *ngIf="ultimosRegistros.length > 0; else emptyLogs">
            <thead>
              <tr>
                <th>Carnet</th>
                <th>Nombre Completo</th>
                <th>Carrera</th>
                <th>Acción</th>
                <th>Fecha y Hora</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let registro of ultimosRegistros">
                <td><span class="carnet-badge">{{ registro.carnet }}</span></td>
                <td><strong>{{ registro.nombre_completo }}</strong></td>
                <td>{{ registro.carrera }}</td>
                <td>
                  <span class="type-badge" [class.badge-in]="registro.tipo === 'entrada'" [class.badge-out]="registro.tipo === 'salida'">
                    {{ registro.tipo === 'entrada' ? 'ENTRADA' : 'SALIDA' }}
                  </span>
                </td>
                <td>{{ registro.fecha_hora | date:'dd/MM/yyyy, hh:mm a' }}</td>
              </tr>
            </tbody>
          </table>
          <ng-template #emptyLogs>
            <div class="empty-state">
              <p>No se han registrado asistencias el día de hoy.</p>
            </div>
          </ng-template>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 30px;
      display: flex;
      flex-direction: column;
      gap: 30px;
      color: #f8fafc;
      box-sizing: border-box;
    }
    .dashboard-header h1 {
      margin: 0;
      font-size: 1.8rem;
      font-weight: 700;
    }
    .subtitle {
      margin: 6px 0 0 0;
      color: #94a3b8;
      font-size: 0.95rem;
    }

    /* Grilla de Tarjetas de Estadísticas */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
    }
    .stat-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      transition: all 0.3s ease;
    }
    .stat-card:hover {
      transform: translateY(-3px);
      border-color: rgba(255, 255, 255, 0.12);
    }
    .blue-glow:hover { box-shadow: 0 8px 25px rgba(59, 130, 246, 0.15); }
    .green-glow:hover { box-shadow: 0 8px 25px rgba(16, 185, 129, 0.15); }
    .red-glow:hover { box-shadow: 0 8px 25px rgba(239, 68, 68, 0.15); }
    .yellow-glow:hover { box-shadow: 0 8px 25px rgba(245, 158, 11, 0.15); }

    .stat-icon {
      font-size: 2.2rem;
      background: rgba(255, 255, 255, 0.03);
      padding: 12px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }
    .stat-info {
      flex: 1;
    }
    .stat-info h3 {
      margin: 0;
      font-size: 0.85rem;
      color: #94a3b8;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .stat-info h2 {
      margin: 4px 0;
      font-size: 2rem;
      font-weight: 700;
      color: #f8fafc;
    }
    .stat-trend {
      font-size: 0.75rem;
      color: #64748b;
    }
    .progress-bar-container {
      width: 100%;
      height: 6px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 10px;
      margin-top: 8px;
      overflow: hidden;
    }
    .progress-bar {
      height: 100%;
      background: linear-gradient(90deg, #f59e0b, #eab308);
      border-radius: 10px;
      transition: width 1s ease-out;
    }

    /* Gráficos */
    .charts-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 20px;
    }
    @media (max-width: 900px) {
      .charts-grid {
        grid-template-columns: 1fr;
      }
    }
    .chart-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }
    .chart-card h3 {
      margin: 0 0 20px 0;
      font-size: 1rem;
      font-weight: 600;
      color: #f1f5f9;
    }
    .chart-wrapper {
      position: relative;
      height: 280px;
      width: 100%;
    }

    /* Tabla de registros */
    .table-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }
    .table-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .table-header h3 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 600;
    }
    .btn-refresh {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #cbd5e1;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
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
      padding: 14px 16px;
      border-bottom: 2px solid rgba(255, 255, 255, 0.05);
      color: #94a3b8;
      font-size: 0.8rem;
      text-transform: uppercase;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .custom-table td {
      padding: 14px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      color: #cbd5e1;
      font-size: 0.9rem;
    }
    .custom-table tr:hover td {
      background: rgba(255, 255, 255, 0.01);
    }

    .carnet-badge {
      background: rgba(59, 130, 246, 0.15);
      color: #60a5fa;
      border: 1px solid rgba(59, 130, 246, 0.3);
      padding: 4px 8px;
      border-radius: 6px;
      font-family: monospace;
      font-weight: 600;
      font-size: 0.85rem;
    }
    .type-badge {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 8px;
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

    .empty-state {
      padding: 40px;
      text-align: center;
      color: #64748b;
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  totalEstudiantes = 0;
  presentesHoy = 0;
  ausentesHoy = 0;
  porcentajeAsistencia = 0;
  ultimosRegistros: any[] = [];

  private barChart: Chart | null = null;
  private doughnutChart: Chart | null = null;

  constructor(private estudianteService: EstudianteService) {}

  ngOnInit() {
    this.cargarDashboard();
  }

  ngAfterViewInit() {
    // Los gráficos se instanciarán cuando lleguen los datos en cargarDashboard()
  }

  ngOnDestroy() {
    this.destroyCharts();
  }

  cargarDashboard() {
    this.estudianteService.getEstadisticas().subscribe({
      next: (data) => {
        this.totalEstudiantes = data.totalEstudiantes || 0;
        this.presentesHoy = data.presentesHoy || 0;
        this.ausentesHoy = data.ausentesHoy || 0;
        this.porcentajeAsistencia = data.porcentajeAsistencia || 0;
        this.ultimosRegistros = data.ultimosRegistros || [];

        setTimeout(() => {
          this.renderCharts(data.asistenciaSemanal || [], data.distribucionCarreras || []);
        }, 50);
      },
      error: (err) => {
        console.error('Error al cargar estadísticas del dashboard:', err);
      }
    });
  }

  private destroyCharts() {
    if (this.barChart) {
      this.barChart.destroy();
      this.barChart = null;
    }
    if (this.doughnutChart) {
      this.doughnutChart.destroy();
      this.doughnutChart = null;
    }
  }

  private renderCharts(semanal: any[], carreras: any[]) {
    this.destroyCharts();

    // 1. Gráfico de Barras Semanal
    const barCtx = document.getElementById('asistenciaChart') as HTMLCanvasElement;
    if (barCtx) {
      const labels = semanal.map(s => s.dia);
      const values = semanal.map(s => s.cantidad);

      this.barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: labels.length > 0 ? labels : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
          datasets: [{
            label: 'Asistencias',
            data: values.length > 0 ? values : [0, 0, 0, 0, 0, 0],
            backgroundColor: 'rgba(59, 130, 246, 0.45)',
            borderColor: '#3b82f6',
            borderWidth: 2,
            borderRadius: 6,
            hoverBackgroundColor: 'rgba(59, 130, 246, 0.7)'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              grid: { color: 'rgba(255, 255, 255, 0.05)' },
              ticks: { color: '#94a3b8' }
            },
            x: {
              grid: { display: false },
              ticks: { color: '#94a3b8' }
            }
          }
        }
      });
    }

    // 2. Gráfico de Distribución de Carreras
    const doughnutCtx = document.getElementById('carreraChart') as HTMLCanvasElement;
    if (doughnutCtx) {
      const labels = carreras.map(c => c.carrera);
      const values = carreras.map(c => c.cantidad);

      const colors = [
        'rgba(59, 130, 246, 0.65)',
        'rgba(16, 185, 129, 0.65)',
        'rgba(245, 158, 11, 0.65)',
        'rgba(139, 92, 246, 0.65)',
        'rgba(239, 68, 68, 0.65)',
        'rgba(6, 182, 212, 0.65)'
      ];

      const borderColors = [
        '#3b82f6',
        '#10b981',
        '#f59e0b',
        '#8b5cf6',
        '#ef4444',
        '#06b6d4'
      ];

      this.doughnutChart = new Chart(doughnutCtx, {
        type: 'doughnut',
        data: {
          labels: labels.length > 0 ? labels : ['Sin alumnos'],
          datasets: [{
            data: values.length > 0 ? values : [1],
            backgroundColor: values.length > 0 ? colors.slice(0, labels.length) : ['rgba(255, 255, 255, 0.05)'],
            borderColor: values.length > 0 ? borderColors.slice(0, labels.length) : ['rgba(255, 255, 255, 0.1)'],
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: '#94a3b8',
                font: { size: 10 }
              }
            }
          }
        }
      });
    }
  }
}
