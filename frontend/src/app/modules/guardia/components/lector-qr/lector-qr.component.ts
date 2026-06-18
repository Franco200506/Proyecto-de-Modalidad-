import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { EstudianteService } from '../../../../core/services/estudiante.service';
import { QrService } from '../../../../core/services/qr.service';
import { Asistencia } from '../../../../shared/models/estudiante.model';

@Component({
  selector: 'app-lector-qr',
  template: `
    <div class="lector-container">
      <div class="page-header">
        <h1>📷 Lector de Códigos QR</h1>
        <p class="subtitle">Apunta la cámara del dispositivo hacia el código QR impreso en el carnet del estudiante.</p>
      </div>

      <div class="lector-grid">
        <!-- Lector de Cámara -->
        <div class="scanner-card">
          <div class="scanner-header">
            <span class="pulse-indicator" [class.paused]="!scannerActive"></span>
            <h3>Cámara en Tiempo Real</h3>
          </div>
          <div class="scanner-wrapper">
            <div id="reader" style="width: 100%"></div>
          </div>
          <div class="cooldown-indicator" *ngIf="enCooldown">
            ⏳ Procesando... Espere 2 segundos
          </div>
        </div>

        <!-- Panel de Resultados / Información del Alumno -->
        <div class="result-card" [class.status-success]="resultadoStatus === 'exitoso'" 
             [class.status-error]="resultadoStatus === 'fallido'">
          
          <div class="result-placeholder" *ngIf="!asistenciaRegistrada && !mensajeError">
            <span class="placeholder-icon">🎴</span>
            <h3>Esperando Escaneo</h3>
            <p>Los datos del estudiante y el estado de su registro aparecerán aquí al escanear.</p>
          </div>

          <!-- Escaneo Exitoso -->
          <div class="result-details" *ngIf="asistenciaRegistrada && resultadoStatus === 'exitoso'">
            <div class="result-header-status">
              <span class="large-icon">✓</span>
              <h2>ASISTENCIA REGISTRADA</h2>
            </div>
            
            <div class="student-info-panel">
              <div class="info-row">
                <span class="info-label">Estudiante:</span>
                <span class="info-value"><strong>{{ asistenciaRegistrada.Estudiante?.nombre }} {{ asistenciaRegistrada.Estudiante?.apellido }}</strong></span>
              </div>
              <div class="info-row">
                <span class="info-label">Carnet:</span>
                <span class="info-value"><span class="carnet-badge">{{ asistenciaRegistrada.carnet }}</span></span>
              </div>
              <div class="info-row">
                <span class="info-label">Carrera:</span>
                <span class="info-value">{{ asistenciaRegistrada.Estudiante?.carrera }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Registro:</span>
                <span class="info-value">
                  <span class="type-badge" [class.badge-in]="asistenciaRegistrada.tipo === 'entrada'" [class.badge-out]="asistenciaRegistrada.tipo === 'salida'">
                    {{ asistenciaRegistrada.tipo === 'entrada' ? 'ENTRADA' : 'SALIDA' }}
                  </span>
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Hora:</span>
                <span class="info-value">{{ asistenciaRegistrada.fecha_hora | date:'hh:mm:ss a' }}</span>
              </div>
            </div>

            <div class="result-actions" *ngIf="asistenciaRegistrada.tipo === 'entrada'">
              <button class="btn-secondary" (click)="registrarSalidaManual()">
                🚪 Registrar Salida Manualmente
              </button>
            </div>
          </div>

          <!-- Escaneo Fallido o Bloqueado -->
          <div class="result-details" *ngIf="mensajeError && resultadoStatus === 'fallido'">
            <div class="result-header-status">
              <span class="large-icon">✕</span>
              <h2>ACCESO DENEGADO</h2>
            </div>
            
            <div class="error-details">
              <p class="error-msg-text">{{ mensajeError }}</p>
              <div class="student-info-panel" *ngIf="estudianteError">
                <div class="info-row">
                  <span class="info-label">Estudiante:</span>
                  <span class="info-value"><strong>{{ estudianteError.nombre }} {{ estudianteError.apellido }}</strong></span>
                </div>
                <div class="info-row">
                  <span class="info-label">Carnet:</span>
                  <span class="info-value"><span class="carnet-badge">{{ estudianteError.carnet }}</span></span>
                </div>
                <div class="info-row">
                  <span class="info-label">Estado:</span>
                  <span class="info-value">
                    <span class="status-badge badge-suspendido">{{ estudianteError.estado | uppercase }}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  `,
  styles: [`
    .lector-container {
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

    .lector-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .lector-grid {
        grid-template-columns: 1fr;
      }
    }

    /* Scanner Card */
    .scanner-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .scanner-header {
      display: flex;
      align-items: center;
      gap: 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding-bottom: 12px;
    }
    .scanner-header h3 {
      margin: 0;
      font-size: 1.1rem;
    }
    .pulse-indicator {
      width: 10px;
      height: 10px;
      background: #10b981;
      border-radius: 50%;
      box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
      animation: pulse 1.6s infinite;
    }
    .pulse-indicator.paused {
      background: #ef4444;
      animation: none;
      box-shadow: none;
    }
    @keyframes pulse {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
    }
    .scanner-wrapper {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 250px;
    }
    .cooldown-indicator {
      text-align: center;
      font-size: 0.85rem;
      color: #fbbf24;
      font-weight: 600;
    }

    /* Result Card */
    .result-card {
      background: rgba(30, 41, 59, 0.4);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      padding: 30px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      min-height: 350px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      transition: all 0.3s ease;
      box-sizing: border-box;
    }
    .status-success {
      background: rgba(16, 185, 129, 0.08);
      border-color: rgba(16, 185, 129, 0.3);
      box-shadow: 0 8px 30px rgba(16, 185, 129, 0.1);
    }
    .status-error {
      background: rgba(239, 68, 68, 0.08);
      border-color: rgba(239, 68, 68, 0.3);
      box-shadow: 0 8px 30px rgba(239, 68, 68, 0.1);
    }

    .result-placeholder {
      text-align: center;
      color: #64748b;
      padding: 40px;
    }
    .placeholder-icon {
      font-size: 3rem;
      display: block;
      margin-bottom: 12px;
    }
    .result-placeholder h3 {
      color: #94a3b8;
      margin: 0 0 8px 0;
    }
    .result-placeholder p {
      margin: 0;
      font-size: 0.9rem;
    }

    /* Detalles del Resultado */
    .result-details {
      display: flex;
      flex-direction: column;
      gap: 24px;
      animation: slideIn 0.3s ease-out;
    }
    @keyframes slideIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .result-header-status {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .large-icon {
      font-size: 1.8rem;
      width: 45px;
      height: 45px;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 50%;
      font-weight: 800;
    }
    .status-success .large-icon {
      background: #10b981;
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
    }
    .status-error .large-icon {
      background: #ef4444;
      color: #ffffff;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
    }
    .result-header-status h2 {
      margin: 0;
      font-size: 1.3rem;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .status-success h2 { color: #34d399; }
    .status-error h2 { color: #f87171; }

    .student-info-panel {
      background: rgba(15, 23, 42, 0.5);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      padding-bottom: 8px;
    }
    .info-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .info-label {
      color: #64748b;
      font-size: 0.85rem;
      font-weight: 600;
    }
    .info-value {
      color: #f1f5f9;
      font-size: 0.95rem;
      text-align: right;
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
      font-size: 0.75rem;
      font-weight: 700;
      padding: 3px 8px;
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
      padding: 2px 6px;
      border-radius: 4px;
    }
    .badge-suspendido {
      background: rgba(239, 68, 68, 0.15);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    .error-details {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .error-msg-text {
      margin: 0;
      font-size: 1rem;
      color: #e2e8f0;
      line-height: 1.4;
    }

    /* Acciones */
    .result-actions {
      display: flex;
      margin-top: 10px;
    }
    .btn-secondary {
      width: 100%;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 8px;
      padding: 12px;
      color: #cbd5e1;
      font-weight: 600;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-secondary:hover {
      background: rgba(245, 158, 11, 0.15);
      border-color: rgba(245, 158, 11, 0.4);
      color: #fbbf24;
    }
  `]
})
export class LectorQrComponent implements OnInit, OnDestroy, AfterViewInit {
  scannerActive = false;
  enCooldown = false;

  // Estado del resultado
  resultadoStatus: 'exitoso' | 'fallido' | null = null;
  asistenciaRegistrada: Asistencia | null = null;
  mensajeError = '';
  estudianteError: any = null;

  private scanner: Html5QrcodeScanner | null = null;
  private audioBeep: HTMLAudioElement | null = null;

  constructor(
    private estudianteService: EstudianteService,
    private qrService: QrService
  ) {}

  ngOnInit() {
    this.cargarSonido();
  }

  ngAfterViewInit() {
    this.inicializarLector();
  }

  ngOnDestroy() {
    this.detenerLector();
  }

  cargarSonido() {
    // No cargamos archivo estático. Usaremos la síntesis del Web Audio API.
  }

  reproducirSonido() {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime); // Beep de 800Hz
      gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15); // Fade out rápido

      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.15); // Detener tras 150ms
    } catch (err) {
      console.warn('No se pudo reproducir el beep dinámico:', err);
    }
  }

  inicializarLector() {
    this.scannerActive = true;
    
    // Configurar e instanciar
    this.scanner = new Html5QrcodeScanner(
      'reader',
      { 
        fps: 10, 
        qrbox: { width: 230, height: 230 },
        aspectRatio: 1.0,
        showTorchButtonIfSupported: true
      },
      /* verbose= */ false
    );

    this.scanner.render(
      (decodedText) => this.onScanSuccess(decodedText),
      (error) => {
        // Ignoramos los fallos continuos de escaneo mientras no detecta un QR
      }
    );
  }

  detenerLector() {
    this.scannerActive = false;
    if (this.scanner) {
      this.scanner.clear().catch(err => {
        console.error('Error al limpiar el scanner:', err);
      });
      this.scanner = null;
    }
  }

  onScanSuccess(decodedText: string) {
    // Si estamos en cooldown, ignorar escaneo
    if (this.enCooldown) return;

    // Activar cooldown de 2 segundos
    this.enCooldown = true;
    setTimeout(() => {
      this.enCooldown = false;
    }, 2000);

    // Decodificar QR
    const qrData = this.qrService.decodificarQR(decodedText);
    if (!qrData) {
      this.resultadoStatus = 'fallido';
      this.asistenciaRegistrada = null;
      this.estudianteError = null;
      this.mensajeError = 'Formato de Código QR inválido. No pertenece a un carnet estudiantil válido.';
      return;
    }

    this.procesarAsistencia(qrData.carnet);
  }

  procesarAsistencia(carnet: string) {
    this.estudianteService.registrarAsistencia(carnet, undefined, 'qr').subscribe({
      next: (asistencia) => {
        this.reproducirSonido();
        this.resultadoStatus = 'exitoso';
        this.asistenciaRegistrada = asistencia;
        this.mensajeError = '';
        this.estudianteError = null;
      },
      error: (err) => {
        this.resultadoStatus = 'fallido';
        this.asistenciaRegistrada = null;
        this.mensajeError = err.error?.error || 'Ocurrió un error al registrar la asistencia.';
        
        // Intentar recuperar los datos del estudiante para mostrar el badge de su estado si existe
        this.estudianteService.getByCarnet(carnet).subscribe({
          next: (est) => {
            this.estudianteError = est;
          },
          error: () => {
            this.estudianteError = null;
          }
        });
      }
    });
  }

  registrarSalidaManual() {
    if (!this.asistenciaRegistrada) return;
    
    const carnet = this.asistenciaRegistrada.carnet;
    this.estudianteService.registrarAsistencia(carnet, 'salida', 'manual').subscribe({
      next: (asistencia) => {
        this.reproducirSonido();
        this.resultadoStatus = 'exitoso';
        this.asistenciaRegistrada = asistencia;
        this.mensajeError = '';
        this.estudianteError = null;
      },
      error: (err) => {
        alert(err.error?.error || 'Error al registrar salida');
      }
    });
  }
}
