import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import * as QRCode from 'qrcode';

@Injectable({ providedIn: 'root' })
export class QrService {
  generarQR(carnet: string): Observable<string> {
    const qrData = JSON.stringify({ carnet });
    
    return from(
      QRCode.toDataURL(qrData, {
        width: 300,
        margin: 2,
        color: {
          dark: '#0a58ca', // Color azul oscuro premium
          light: '#ffffff'
        },
        errorCorrectionLevel: 'H'
      })
    );
  }

  decodificarQR(qrData: string): { carnet: string } | null {
    try {
      const parsed = JSON.parse(qrData);
      if (parsed && parsed.carnet) {
        return { carnet: parsed.carnet };
      }
      return null;
    } catch {
      // Si no es un JSON válido, intentar verificar si es una cadena directa con formato carnet
      if (qrData && /^EST-\d{4}-\d{4}$/.test(qrData)) {
        return { carnet: qrData };
      }
      return null;
    }
  }
}
