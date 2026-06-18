import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/usuarios`;
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const token = localStorage.getItem('token');
    if (token) {
      const user = this.decodeToken(token);
      if (user && !this.isTokenExpired(user)) {
        this.currentUserSubject.next(user);
      } else {
        this.logout();
      }
    }
  }

  public get currentUserValue() {
    return this.currentUserSubject.value;
  }

  login(credentials: { username: string; password?: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        if (response && response.token) {
          localStorage.setItem('token', response.token);
          const user = this.decodeToken(response.token);
          this.currentUserSubject.next(user);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    const token = localStorage.getItem('token');
    if (!token) return false;
    const user = this.currentUserValue;
    return user && !this.isTokenExpired(user);
  }

  hasRole(role: 'admin' | 'guardia'): boolean {
    const user = this.currentUserValue;
    if (!user) return false;
    if (user.rol === 'admin') return true; // El administrador tiene acceso a todo
    return user.rol === role;
  }

  private decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      // Decodificación UTF-8 compatible
      const decodedPayload = decodeURIComponent(
        window.atob(payload)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(decodedPayload);
    } catch (e) {
      return null;
    }
  }

  private isTokenExpired(user: any): boolean {
    if (!user || !user.exp) return true;
    const date = new Date(0);
    date.setUTCSeconds(user.exp);
    return date.valueOf() < new Date().valueOf();
  }
}
