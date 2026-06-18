import { Component, OnInit } from '@angular/core';
import { EstudianteService } from '../../../../core/services/estudiante.service';
import { Asistencia } from '../../../../shared/models/estudiante.model';

@Component({
  selector: 'app-reportes',
  template: `
    <div class="reportes-container">
      <div class="page-header">
        <div>
          <h1>📁 Reportes de Asistencia</h1>
          <p class="subtitle">Consulta historiales de registro, porcentajes de asistencia por alumno y exporta la información.</p>
        </div>
      </div>

      <!-- Pestañas de Navegación de Reportes -->
      <div class="tabs-header">
        <button class="tab-btn" [class.active]="activeTab === 'general'" (click)="setTab('general')">
          🕒 Historial General
        </button>
        <button class="tab-btn" [class.active]="activeTab === 'porcentaje'" (click)="setTab('porcentaje')">
          📊 Porcentaje por Estudiante
        </button>
      </div>

      <!-- SECCIÓN GENERAL -->
      <ng-container *ngIf="activeTab === 'general'">
        <!-- Barra de Filtros -->
        <div class="filter-bar">
          <div class="filter-group">
            <label>Fecha Inicio</label>
            <input type="date" [(ngModel)]="filtros.fechaInicio">
          </div>
          <div class="filter-group">
            <label>Fecha Fin</label>
            <input type="date" [(ngModel)]="filtros.fechaFin">
          </div>
          <div class="filter-group">
            <label>Carrera</label>
            <select [(ngModel)]="filtros.carrera">
              <option value="">Todas las Carreras</option>
              <option *ngFor="let carrera of carrerasDisponibles" [value]="carrera">{{ carrera }}</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Tipo</label>
            <select [(ngModel)]="filtros.tipo">
              <option value="">Todos los Registros</option>
              <option value="entrada">Entradas</option>
              <option value="salida">Salidas</option>
            </select>
          </div>
          <div class="filter-actions-wrapper">
            <button class="btn-primary" (click)="cargarReporteGeneral()">🔍 Consultar</button>
            <button class="btn-secondary" (click)="exportarGeneralCSV()">💾 Exportar CSV</button>
          </div>
        </div>

        <!-- Tabla General -->
        <div class="table-card">
          <div class="table-wrapper">
            <table class="custom-table" id="tabla-reporte-general" *ngIf="asistencias.length > 0; else noAsistencias">
              <thead>
                <tr>
                  <th>Carnet</th>
                  <th>Estudiante</th>
                  <th>Carrera</th>
                  <th>Tipo</th>
                  <th>Fecha y Hora</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let a of asistencias">
                  <td><span class="carnet-badge">{{ a.carnet }}</span></td>
                  <td><strong>{{ a.Estudiante ? a.Estudiante.nombre + ' ' + a.Estudiante.apellido : 'N/A' }}</strong></td>
                  <td>{{ a.Estudiante ? a.Estudiante.carrera : 'N/A' }}</td>
                  <td>
                    <span class="type-badge" [class.badge-in]="a.tipo === 'entrada'" [class.badge-out]="a.tipo === 'salida'">
                      {{ a.tipo | uppercase }}
                    </span>
                  </td>
                  <td>{{ a.fecha_hora | date:'dd/MM/yyyy, hh:mm:ss a' }}</td>
                </tr>
              </tbody>
            </table>
            <ng-template #noAsistencias>
              <div class="empty-state">
                <p>No se encontraron registros de asistencia en el rango seleccionado.</p>
              </div>
            </ng-template>
          </div>
        </div>
      </ng-container>

      <!-- SECCIÓN PORCENTAJES -->
      <ng-container *ngIf="activeTab === 'porcentaje'">
        <!-- Barra de Filtros y Búsqueda -->
        <div class="filter-bar">
          <div class="search-input-wrapper">
            <span class="search-icon">🔍</span>
            <input type="text" [(ngModel)]="filtroBusquedaAlumnos" (ngModelChange)="filtrarAlumnosPorcentaje()" 
                   placeholder="Filtrar alumnos por carnet o nombre...">
          </div>
          <button class="btn-secondary" (click)="exportarPorcentajeCSV()">💾 Exportar CSV</button>
        </div>

        <!-- Tabla Porcentajes -->
        <div class="table-card">
          <div class="table-wrapper">
            <table class="custom-table" *ngIf="alumnosPorcentajeFiltrados.length > 0; else noPorcentajes">
              <thead>
                <tr>
                  <th>Carnet</th>
                  <th>Nombre Completo</th>
                  <th>Carrera</th>
                  <th>Estado</th>
                  <th>Asistencias</th>
                  <th>Días Totales</th>
                  <th>Porcentaje de Asistencia</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let row of alumnosPorcentajeFiltrados">
                  <td><span class="carnet-badge">{{ row.carnet }}</span></td>
                  <td><strong>{{ row.nombre_completo }}</strong></td>
                  <td>{{ row.carrera }}</td>
                  <td>
                    <span class="status-badge" [class.badge-activo]="row.estado === 'activo'" 
                          [class.badge-inactivo]="row.estado === 'inactivo'" 
                          [class.badge-suspendido]="row.estado === 'suspendido'">
                      {{ row.estado | uppercase }}
                    </span>
                  </td>
                  <td>{{ row.asistencias }}</td>
                  <td>{{ row.totalDiasClase }}</td>
                  <td>
                    <div class="percentage-cell">
                      <strong>{{ row.porcentaje }}%</strong>
                      <div class="percentage-bar-outer">
                        <div class="percentage-bar-inner" 
                             [style.width.%]="row.porcentaje"
                             [class.bar-high]="row.porcentaje >= 80"
                             [class.bar-medium]="row.porcentaje >= 60 && row.porcentaje < 80"
                             [class.bar-low]="row.porcentaje < 60">
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
            <ng-template #noPorcentajes>
              <div class="empty-state">
                <p>No se encontraron registros de estudiantes.</p>
              </div>
            </ng-template>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .reportes-container {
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

    /* Pestañas */
    .tabs-header {
      display: flex;
      gap: 10px;
      border-bottom: 2px solid rgba(255, 255, 255, 0.05);
      padding-bottom: 2px;
    }
    .tab-btn {
      background: none;
      border: none;
      color: #94a3b8;
      padding: 12px 24px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      border-bottom: 3px solid transparent;
      transition: all 0.2s ease;
    }
    .tab-btn:hover {
      color: #f1f5f9;
    }
    .tab-btn.active {
      color: #3b82f6;
      border-bottom-color: #3b82f6;
    }

    /* Barra de filtros */
    .filter-bar {
      display: flex;
      gap: 20px;
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      padding: 20px 24px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.05);
      flex-wrap: wrap;
      align-items: flex-end;
    }
    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
      min-width: 150px;
    }
    .filter-group label {
      font-size: 0.8rem;
      font-weight: 600;
      color: #cbd5e1;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .filter-group input, .filter-group select {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      padding: 10px 14px;
      color: #f1f5f9;
      font-size: 0.9rem;
      box-sizing: border-box;
      height: 38px;
    }
    .filter-group input:focus, .filter-group select:focus {
      outline: none;
      border-color: #3b82f6;
    }
    .filter-actions-wrapper {
      display: flex;
      gap: 10px;
    }
    .search-input-wrapper {
      position: relative;
      flex: 1;
      min-width: 300px;
      display: flex;
      align-items: center;
    }
    .search-icon {
      position: absolute;
      left: 14px;
      color: #64748b;
    }
    .search-input-wrapper input {
      width: 100%;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      padding: 10px 14px 10px 42px;
      color: #f1f5f9;
      box-sizing: border-box;
    }
    .search-input-wrapper input:focus {
      outline: none;
      border-color: #3b82f6;
    }

    /* Tabla */
    .table-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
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
    }
    .custom-table td {
      padding: 14px 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      color: #cbd5e1;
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
    .status-badge {
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 8px;
      border-radius: 6px;
    }
    .badge-activo {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.3);
    }
    .badge-inactivo {
      background: rgba(100, 116, 139, 0.15);
      color: #94a3b8;
      border: 1px solid rgba(100, 116, 139, 0.3);
    }
    .badge-suspendido {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    /* Celda de Porcentaje */
    .percentage-cell {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .percentage-bar-outer {
      width: 100px;
      height: 6px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 10px;
      overflow: hidden;
    }
    .percentage-bar-inner {
      height: 100%;
      border-radius: 10px;
    }
    .bar-high { background: #10b981; }
    .bar-medium { background: #f59e0b; }
    .bar-low { background: #ef4444; }

    /* Botones */
    .btn-primary {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      border: none;
      border-radius: 8px;
      padding: 10px 20px;
      color: white;
      font-weight: 600;
      cursor: pointer;
      height: 38px;
      transition: all 0.2s ease;
    }
    .btn-primary:hover {
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 8px;
      padding: 10px 20px;
      color: #cbd5e1;
      font-weight: 600;
      cursor: pointer;
      height: 38px;
      transition: all 0.2s ease;
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }

    .empty-state {
      padding: 40px;
      text-align: center;
      color: #64748b;
    }
  `]
})
export class ReportesComponent implements OnInit {
  activeTab: 'general' | 'porcentaje' = 'general';
  
  // Tab 1: Historial General
  asistencias: Asistencia[] = [];
  carrerasDisponibles: string[] = [];
  filtros = {
    fechaInicio: '',
    fechaFin: '',
    carrera: '',
    tipo: ''
  };

  // Tab 2: Porcentajes
  alumnosPorcentaje: any[] = [];
  alumnosPorcentajeFiltrados: any[] = [];
  filtroBusquedaAlumnos = '';

  constructor(private estudianteService: EstudianteService) {}

  ngOnInit() {
    this.cargarFiltrosYEstudiantes();
    this.cargarReporteGeneral();
  }

  setTab(tab: 'general' | 'porcentaje') {
    this.activeTab = tab;
    if (tab === 'porcentaje') {
      this.cargarReportePorcentajes();
    } else {
      this.cargarReporteGeneral();
    }
  }

  cargarFiltrosYEstudiantes() {
    // Cargar carreras para el desplegable de filtros
    this.estudianteService.getAll().subscribe({
      next: (estudiantes) => {
        const carreras = estudiantes.map(e => e.carrera);
        this.carrerasDisponibles = Array.from(new Set(carreras)).sort();
      }
    });
  }

  cargarReporteGeneral() {
    this.estudianteService.getReporteGeneral(this.filtros).subscribe({
      next: (data) => {
        this.asistencias = data;
      },
      error: (err) => {
        console.error('Error al cargar historial general:', err);
      }
    });
  }

  cargarReportePorcentajes() {
    this.estudianteService.getReportePorcentajes().subscribe({
      next: (data) => {
        this.alumnosPorcentaje = data.reporte || [];
        this.alumnosPorcentajeFiltrados = [...this.alumnosPorcentaje];
      },
      error: (err) => {
        console.error('Error al cargar reporte de porcentajes:', err);
      }
    });
  }

  filtrarAlumnosPorcentaje() {
    const q = this.filtroBusquedaAlumnos.toLowerCase().trim();
    this.alumnosPorcentajeFiltrados = this.alumnosPorcentaje.filter(row => {
      return !q ||
        row.carnet.toLowerCase().includes(q) ||
        row.nombre_completo.toLowerCase().includes(q) ||
        row.carrera.toLowerCase().includes(q);
    });
  }

  // --- Exportación a CSV ---

  exportarGeneralCSV() {
    if (this.asistencias.length === 0) return;

    let csvContent = 'Carnet,Estudiante,Carrera,Tipo,Fecha y Hora\r\n';
    
    this.asistencias.forEach(a => {
      const estudiante = a.Estudiante ? `${a.Estudiante.nombre} ${a.Estudiante.apellido}` : 'N/A';
      const carrera = a.Estudiante ? a.Estudiante.carrera : 'N/A';
      const fecha = new Date(a.fecha_hora).toLocaleString();
      
      // Sanitizar comas
      csvContent += `"${a.carnet}","${estudiante.replace(/"/g, '""')}","${carrera.replace(/"/g, '""')}","${a.tipo.toUpperCase()}","${fecha}"\r\n`;
    });

    this.descargarCSVFile(csvContent, 'reporte_asistencia_general.csv');
  }

  exportarPorcentajeCSV() {
    if (this.alumnosPorcentaje.length === 0) return;

    let csvContent = 'Carnet,Estudiante,Carrera,Estado,Asistencias,Dias Totales,Porcentaje de Asistencia\r\n';

    this.alumnosPorcentaje.forEach(row => {
      csvContent += `"${row.carnet}","${row.nombre_completo.replace(/"/g, '""')}","${row.carrera.replace(/"/g, '""')}","${row.estado.toUpperCase()}",${row.asistencias},${row.totalDiasClase},"${row.porcentaje}%"\r\n`;
    });

    this.descargarCSVFile(csvContent, 'reporte_porcentaje_asistencia.csv');
  }

  private descargarCSVFile(content: string, filename: string) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}
