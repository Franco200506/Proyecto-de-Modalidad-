import { Component, OnInit } from '@angular/core';
import { Estudiante } from '../../../../shared/models/estudiante.model';
import { EstudianteService } from '../../../../core/services/estudiante.service';
import { QrService } from '../../../../core/services/qr.service';

@Component({
  selector: 'app-estudiantes',
  template: `
    <div class="estudiantes-container">
      <div class="page-header">
        <div>
          <h1>👥 Gestión de Estudiantes</h1>
          <p class="subtitle">Administra, agrega y edita los expedientes estudiantiles, y genera sus carnets QR.</p>
        </div>
        <button class="btn-primary" (click)="abrirFormularioCrear()">➕ Nuevo Estudiante</button>
      </div>

      <!-- Barra de Filtros y Búsqueda -->
      <div class="filter-bar">
        <div class="search-input-wrapper">
          <span class="search-icon">🔍</span>
          <input type="text" [(ngModel)]="filtroBusqueda" (ngModelChange)="filtrarEstudiantes()" 
                 placeholder="Buscar por carnet, nombre o carrera...">
        </div>
        <div class="filter-options">
          <select [(ngModel)]="filtroCarrera" (ngModelChange)="filtrarEstudiantes()">
            <option value="">Todas las Carreras</option>
            <option *ngFor="let carrera of carrerasDisponibles" [value]="carrera">{{ carrera }}</option>
          </select>
          <select [(ngModel)]="filtroEstado" (ngModelChange)="filtrarEstudiantes()">
            <option value="">Todos los Estados</option>
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
            <option value="suspendido">Suspendido</option>
          </select>
        </div>
      </div>

      <!-- Tabla de Estudiantes -->
      <div class="table-card">
        <div class="table-wrapper">
          <table class="custom-table" *ngIf="estudiantesFiltrados.length > 0; else noEstudiantes">
            <thead>
              <tr>
                <th>Carnet</th>
                <th>Estudiante</th>
                <th>Carrera</th>
                <th>Contacto</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let est of estudiantesFiltrados">
                <td><span class="carnet-badge">{{ est.carnet }}</span></td>
                <td>
                  <div class="student-name">
                    <strong>{{ est.apellido }}, {{ est.nombre }}</strong>
                  </div>
                </td>
                <td>{{ est.carrera }}</td>
                <td>
                  <div class="contact-info">
                    <span>📧 {{ est.correo }}</span>
                    <span *ngIf="est.telefono">📞 {{ est.telefono }}</span>
                  </div>
                </td>
                <td>
                  <span class="status-badge" [class.badge-activo]="est.estado === 'activo'" 
                        [class.badge-inactivo]="est.estado === 'inactivo'" 
                        [class.badge-suspendido]="est.estado === 'suspendido'">
                    {{ est.estado | uppercase }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons">
                    <button class="btn-icon" (click)="verQR(est)" title="Ver y descargar Código QR">
                      <span>🖼️ QR</span>
                    </button>
                    <button class="btn-icon btn-edit" (click)="abrirFormularioEditar(est)" title="Editar datos">
                      <span>✏️ Editar</span>
                    </button>
                    <button class="btn-icon btn-delete" (click)="eliminarEstudiante(est)" title="Eliminar estudiante">
                      <span>🗑️ Eliminar</span>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          <ng-template #noEstudiantes>
            <div class="empty-state">
              <p>No se encontraron estudiantes registrados con los criterios seleccionados.</p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- MODAL FORMULARIO (Crear/Editar) -->
      <div class="modal-backdrop" *ngIf="mostrarFormulario">
        <div class="custom-modal form-modal">
          <div class="modal-header">
            <h3>{{ editando ? '✏️ Editar Estudiante' : '➕ Registrar Estudiante' }}</h3>
            <button class="close-button" (click)="cerrarFormulario()">✕</button>
          </div>
          <div class="modal-body">
            <form (ngSubmit)="guardarEstudiante()" class="student-form">
              <div class="error-banner" *ngIf="errorFormulario">
                ⚠️ {{ errorFormulario }}
              </div>

              <div class="form-row">
                <div class="form-group col-6">
                  <label for="carnet">Carnet (Clave Única)</label>
                  <input type="text" id="carnet" name="carnet" [(ngModel)]="estudianteForm.carnet"
                         [disabled]="editando" required placeholder="Ej: EST-2026-0001" 
                         (blur)="validarCarnetUnico()" (ngModelChange)="limpiarErrorCarnet()">
                  <span class="input-helper" *ngIf="!editando">Formato requerido: EST-YYYY-NNNN</span>
                  <span class="input-error" *ngIf="carnetDuplicado">⚠️ Este carnet ya está registrado</span>
                  <span class="input-success" *ngIf="carnetValidado && !carnetDuplicado && !editando">✓ Carnet disponible</span>
                </div>

                <div class="form-group col-6">
                  <label for="estado">Estado</label>
                  <select id="estado" name="estado" [(ngModel)]="estudianteForm.estado" required>
                    <option value="activo">Activo</option>
                    <option value="inactivo">Inactivo</option>
                    <option value="suspendido">Suspendido</option>
                  </select>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group col-6">
                  <label for="nombre">Nombre</label>
                  <input type="text" id="nombre" name="nombre" [(ngModel)]="estudianteForm.nombre" required placeholder="Ej: Juan">
                </div>

                <div class="form-group col-6">
                  <label for="apellido">Apellido</label>
                  <input type="text" id="apellido" name="apellido" [(ngModel)]="estudianteForm.apellido" required placeholder="Ej: Pérez">
                </div>
              </div>

              <div class="form-group">
                <label for="carrera">Carrera</label>
                <input type="text" id="carrera" name="carrera" [(ngModel)]="estudianteForm.carrera" required placeholder="Ej: Ingeniería de Sistemas">
              </div>

              <div class="form-row">
                <div class="form-group col-6">
                  <label for="correo">Correo Electrónico</label>
                  <input type="email" id="correo" name="correo" [(ngModel)]="estudianteForm.correo" required placeholder="Ej: juan.perez@mail.com">
                </div>

                <div class="form-group col-6">
                  <label for="telefono">Teléfono</label>
                  <input type="text" id="telefono" name="telefono" [(ngModel)]="estudianteForm.telefono" placeholder="Ej: 7890-1234">
                </div>
              </div>

              <div class="modal-footer">
                <button type="button" class="btn-secondary" (click)="cerrarFormulario()">Cancelar</button>
                <button type="submit" class="btn-primary" [disabled]="carnetDuplicado">Guardar Cambios</button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- MODAL DEL CÓDIGO QR -->
      <div class="modal-backdrop" *ngIf="mostrarQRModal && estudianteSeleccionado">
        <div class="custom-modal qr-modal">
          <div class="modal-header">
            <h3>🖼️ Carnet QR Estudiantil</h3>
            <button class="close-button" (click)="cerrarQRModal()">✕</button>
          </div>
          <div class="modal-body qr-modal-body">
            <div class="student-card-preview" id="student-card-to-print">
              <div class="card-header-branding">
                <h4>CREDENCIAL ESTUDIANTIL</h4>
                <p>Universidad de Control</p>
              </div>
              <div class="card-details">
                <div class="card-qr-container">
                  <img *ngIf="qrDataUrl" [src]="qrDataUrl" alt="QR Estudiante">
                </div>
                <div class="card-student-info">
                  <h3>{{ estudianteSeleccionado.nombre }} {{ estudianteSeleccionado.apellido }}</h3>
                  <p class="card-carrera">{{ estudianteSeleccionado.carrera }}</p>
                  <div class="card-meta">
                    <div><strong>CARNET:</strong> {{ estudianteSeleccionado.carnet }}</div>
                    <div><strong>ESTADO:</strong> {{ estudianteSeleccionado.estado | uppercase }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="qr-actions">
              <button class="btn-primary" (click)="descargarQR()">💾 Descargar Imagen QR</button>
              <button class="btn-secondary" (click)="imprimirCredencial()">🖨️ Imprimir Carnet</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .estudiantes-container {
      padding: 30px;
      display: flex;
      flex-direction: column;
      gap: 30px;
      color: #f8fafc;
      box-sizing: border-box;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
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

    /* Barra de filtros */
    .filter-bar {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      padding: 16px 24px;
      border-radius: 12px;
      border: 1px solid rgba(255, 255, 255, 0.05);
      flex-wrap: wrap;
    }
    .search-input-wrapper {
      position: relative;
      flex: 1;
      min-width: 250px;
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
    .filter-options {
      display: flex;
      gap: 12px;
    }
    .filter-options select {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      color: #cbd5e1;
      padding: 0 16px;
      height: 38px;
      cursor: pointer;
    }
    .filter-options select:focus {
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
    .contact-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 0.85rem;
      color: #94a3b8;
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

    .action-buttons {
      display: flex;
      gap: 8px;
    }
    .btn-icon {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #e2e8f0;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 0.8rem;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .btn-icon:hover {
      background: rgba(59, 130, 246, 0.2);
      border-color: #3b82f6;
      color: #3b82f6;
    }
    .btn-edit:hover {
      background: rgba(245, 158, 11, 0.2);
      border-color: #f59e0b;
      color: #f59e0b;
    }
    .btn-delete:hover {
      background: rgba(239, 68, 68, 0.2);
      border-color: #ef4444;
      color: #ef4444;
    }

    /* Modales */
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(8px);
      z-index: 1000;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .custom-modal {
      background: #1e293b;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      overflow: hidden;
      animation: modalFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes modalFadeIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    .form-modal {
      width: 100%;
      max-width: 600px;
    }
    .qr-modal {
      width: 100%;
      max-width: 450px;
    }
    .modal-header {
      padding: 20px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .modal-header h3 {
      margin: 0;
      font-size: 1.2rem;
    }
    .close-button {
      background: none;
      border: none;
      color: #94a3b8;
      font-size: 1.2rem;
      cursor: pointer;
    }
    .close-button:hover {
      color: #ffffff;
    }
    .modal-body {
      padding: 24px;
    }

    /* Formularios */
    .student-form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .form-row {
      display: flex;
      gap: 16px;
    }
    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      flex: 1;
    }
    .col-6 {
      width: 50%;
    }
    .form-group label {
      font-size: 0.85rem;
      font-weight: 600;
      color: #cbd5e1;
    }
    .form-group input, .form-group select {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 8px;
      padding: 10px 14px;
      color: #f1f5f9;
      font-size: 0.95rem;
      box-sizing: border-box;
    }
    .form-group input:focus, .form-group select:focus {
      outline: none;
      border-color: #3b82f6;
    }
    .input-helper {
      font-size: 0.75rem;
      color: #64748b;
    }
    .input-error {
      font-size: 0.75rem;
      color: #f87171;
    }
    .input-success {
      font-size: 0.75rem;
      color: #34d399;
    }
    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 10px;
    }

    /* Estilo del carnet de Estudiante */
    .qr-modal-body {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }
    .student-card-preview {
      width: 100%;
      background: linear-gradient(135deg, #1e3a8a, #0f172a);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
      box-sizing: border-box;
    }
    .card-header-branding {
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      padding-bottom: 10px;
    }
    .card-header-branding h4 {
      margin: 0;
      color: #60a5fa;
      font-size: 0.85rem;
      letter-spacing: 2px;
    }
    .card-header-branding p {
      margin: 2px 0 0 0;
      font-size: 0.7rem;
      color: #94a3b8;
    }
    .card-details {
      display: flex;
      gap: 20px;
      align-items: center;
    }
    .card-qr-container {
      background: white;
      padding: 8px;
      border-radius: 8px;
      width: 110px;
      height: 110px;
      display: flex;
      justify-content: center;
      align-items: center;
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
      font-size: 1.1rem;
      color: #ffffff;
    }
    .card-carrera {
      margin: 0 0 8px 0;
      font-size: 0.8rem;
      color: #94a3b8;
    }
    .card-meta {
      font-size: 0.75rem;
      color: #cbd5e1;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .qr-actions {
      display: flex;
      gap: 12px;
      width: 100%;
    }
    .qr-actions button {
      flex: 1;
    }

    /* Botones generales */
    .btn-primary {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      border: none;
      border-radius: 8px;
      padding: 10px 20px;
      color: white;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
      transition: all 0.2s ease;
    }
    .btn-primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 8px;
      padding: 10px 20px;
      color: #cbd5e1;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-secondary:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #ffffff;
    }

    .error-banner {
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #f87171;
      border-radius: 8px;
      padding: 12px;
      font-size: 0.85rem;
    }
    .empty-state {
      padding: 40px;
      text-align: center;
      color: #64748b;
    }
  `]
})
export class EstudiantesComponent implements OnInit {
  estudiantes: Estudiante[] = [];
  estudiantesFiltrados: Estudiante[] = [];
  carrerasDisponibles: string[] = [];

  // Filtros
  filtroBusqueda = '';
  filtroCarrera = '';
  filtroEstado = '';

  // Formulario Modal
  mostrarFormulario = false;
  editando = false;
  errorFormulario = '';
  carnetDuplicado = false;
  carnetValidado = false;
  estudianteForm: Estudiante = this.getLimpiarForm();

  // QR Modal
  mostrarQRModal = false;
  estudianteSeleccionado: Estudiante | null = null;
  qrDataUrl = '';

  constructor(
    private estudianteService: EstudianteService,
    private qrService: QrService
  ) {}

  ngOnInit() {
    this.cargarEstudiantes();
  }

  cargarEstudiantes() {
    this.estudianteService.getAll().subscribe({
      next: (data) => {
        this.estudiantes = data;
        this.estudiantesFiltrados = data;
        this.extraerCarreras(data);
      },
      error: (err) => {
        console.error('Error al cargar estudiantes:', err);
      }
    });
  }

  extraerCarreras(data: Estudiante[]) {
    const carreras = data.map(e => e.carrera);
    this.carrerasDisponibles = Array.from(new Set(carreras)).sort();
  }

  filtrarEstudiantes() {
    const q = this.filtroBusqueda.toLowerCase().trim();
    this.estudiantesFiltrados = this.estudiantes.filter(est => {
      const cumpleBusqueda = !q ||
        est.carnet.toLowerCase().includes(q) ||
        est.nombre.toLowerCase().includes(q) ||
        est.apellido.toLowerCase().includes(q) ||
        est.carrera.toLowerCase().includes(q);

      const cumpleCarrera = !this.filtroCarrera || est.carrera === this.filtroCarrera;
      const cumpleEstado = !this.filtroEstado || est.estado === this.filtroEstado;

      return cumpleBusqueda && cumpleCarrera && cumpleEstado;
    });
  }

  // --- Operaciones CRUD ---

  getLimpiarForm(): Estudiante {
    return {
      carnet: '',
      nombre: '',
      apellido: '',
      carrera: '',
      correo: '',
      telefono: '',
      estado: 'activo'
    };
  }

  abrirFormularioCrear() {
    this.editando = false;
    this.estudianteForm = this.getLimpiarForm();
    this.errorFormulario = '';
    this.carnetDuplicado = false;
    this.carnetValidado = false;
    this.mostrarFormulario = true;
  }

  abrirFormularioEditar(estudiante: Estudiante) {
    this.editando = true;
    this.estudianteForm = { ...estudiante };
    this.errorFormulario = '';
    this.carnetDuplicado = false;
    this.carnetValidado = true;
    this.mostrarFormulario = true;
  }

  cerrarFormulario() {
    this.mostrarFormulario = false;
  }

  validarCarnetUnico() {
    const carnet = this.estudianteForm.carnet;
    if (!carnet || this.editando) return;

    // Validar formato en front
    if (!/^EST-\d{4}-\d{4}$/.test(carnet)) {
      this.errorFormulario = 'Formato de carnet inválido. Debe ser EST-YYYY-NNNN.';
      return;
    }

    this.estudianteService.getByCarnet(carnet).subscribe({
      next: (data) => {
        if (data) {
          this.carnetDuplicado = true;
          this.carnetValidado = true;
        }
      },
      error: () => {
        // Si arroja error 404, significa que el carnet está disponible (no existe)
        this.carnetDuplicado = false;
        this.carnetValidado = true;
      }
    });
  }

  limpiarErrorCarnet() {
    this.carnetDuplicado = false;
    this.carnetValidatedFalse();
  }

  private carnetValidatedFalse() {
    this.carnetValidado = false;
    this.errorFormulario = '';
  }

  guardarEstudiante() {
    if (!this.estudianteForm.carnet || !this.estudianteForm.nombre || !this.estudianteForm.apellido || !this.estudianteForm.carrera || !this.estudianteForm.correo) {
      this.errorFormulario = 'Por favor, llena todos los campos obligatorios.';
      return;
    }

    // Validar formato de carnet
    if (!/^EST-\d{4}-\d{4}$/.test(this.estudianteForm.carnet)) {
      this.errorFormulario = 'El carnet no cumple con el formato requerido (EST-YYYY-NNNN)';
      return;
    }

    const operacion = this.editando 
      ? this.estudianteService.update(this.estudianteForm.id!, this.estudianteForm)
      : this.estudianteService.create(this.estudianteForm);

    operacion.subscribe({
      next: () => {
        this.mostrarFormulario = false;
        this.cargarEstudiantes();
      },
      error: (err) => {
        this.errorFormulario = err.error?.error || 'Error al guardar el estudiante.';
      }
    });
  }

  eliminarEstudiante(est: Estudiante) {
    if (confirm(`¿Estás seguro de eliminar al estudiante ${est.nombre} ${est.apellido} y todos sus registros de asistencia?`)) {
      this.estudianteService.delete(est.id!).subscribe({
        next: () => {
          this.cargarEstudiantes();
        },
        error: (err) => {
          alert(err.error?.error || 'Error al eliminar estudiante');
        }
      });
    }
  }

  // --- Visualización QR ---

  verQR(est: Estudiante) {
    this.estudianteSeleccionado = est;
    this.qrService.generarQR(est.carnet).subscribe({
      next: (url) => {
        this.qrDataUrl = url;
        this.mostrarQRModal = true;
      },
      error: (err) => {
        console.error('Error al generar QR:', err);
      }
    });
  }

  cerrarQRModal() {
    this.mostrarQRModal = false;
    this.estudianteSeleccionado = null;
    this.qrDataUrl = '';
  }

  descargarQR() {
    if (!this.qrDataUrl || !this.estudianteSeleccionado) return;
    
    const link = document.createElement('a');
    link.href = this.qrDataUrl;
    link.download = `QR_${this.estudianteSeleccionado.carnet}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  imprimirCredencial() {
    const printContent = document.getElementById('student-card-to-print');
    if (!printContent) return;

    const windowPrint = window.open('', '', 'left=0,top=0,width=800,height=600,toolbar=0,scrollbars=0,status=0');
    if (windowPrint) {
      windowPrint.document.write(`
        <html>
          <head>
            <title>Imprimir Carnet - ${this.estudianteSeleccionado?.carnet}</title>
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
                  <h3>${this.estudianteSeleccionado?.nombre} ${this.estudianteSeleccionado?.apellido}</h3>
                  <p class="carrera">${this.estudianteSeleccionado?.carrera}</p>
                  <div class="meta">
                    <div><strong>CARNET:</strong> ${this.estudianteSeleccionado?.carnet}</div>
                    <div><strong>ESTADO:</strong> ${this.estudianteSeleccionado?.estado?.toUpperCase()}</div>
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
