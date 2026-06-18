import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Estudiante, Asistencia } from '../../shared/models/estudiante.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EstudianteService {
  private apiUrl = `${environment.apiUrl}/estudiantes`;

  constructor(private http: HttpClient) {}

  // CRUD Estudiantes
  getAll(): Observable<Estudiante[]> {
    return this.http.get<Estudiante[]>(this.apiUrl);
  }

  getById(id: number): Observable<Estudiante> {
    return this.http.get<Estudiante>(`${this.apiUrl}/${id}`);
  }

  getByCarnet(carnet: string): Observable<Estudiante> {
    return this.http.get<Estudiante>(`${this.apiUrl}/carnet/${carnet}`);
  }

  create(estudiante: Estudiante): Observable<Estudiante> {
    return this.http.post<Estudiante>(this.apiUrl, estudiante);
  }

  update(id: number, estudiante: Estudiante): Observable<Estudiante> {
    return this.http.put<Estudiante>(`${this.apiUrl}/${id}`, estudiante);
  }

  delete(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Asistencias
  registrarAsistencia(carnet: string, tipo?: 'entrada' | 'salida', metodo: 'qr' | 'manual' = 'qr'): Observable<Asistencia> {
    return this.http.post<Asistencia>(`${environment.apiUrl}/asistencias/registrar`, { carnet, tipo, metodo });
  }

  getHistorial(carnet: string): Observable<Asistencia[]> {
    return this.http.get<Asistencia[]>(`${environment.apiUrl}/asistencias/historial/${carnet}`);
  }

  getReporteGeneral(filtros: { fechaInicio?: string; fechaFin?: string; carrera?: string; tipo?: string }): Observable<Asistencia[]> {
    let params = new HttpParams();
    if (filtros.fechaInicio) params = params.set('fechaInicio', filtros.fechaInicio);
    if (filtros.fechaFin) params = params.set('fechaFin', filtros.fechaFin);
    if (filtros.carrera) params = params.set('carrera', filtros.carrera);
    if (filtros.tipo) params = params.set('tipo', filtros.tipo);

    return this.http.get<Asistencia[]>(`${environment.apiUrl}/asistencias/reportes/general`, { params });
  }

  // Dashboard
  getEstadisticas(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/estadisticas/dashboard`);
  }

  // Reportes Especiales
  getReportePorcentajes(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/reportes/porcentajes`);
  }
}
