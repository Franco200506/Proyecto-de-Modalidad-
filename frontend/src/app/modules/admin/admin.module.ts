import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminRoutingModule } from './admin-routing.module';
import { SharedModule } from '../shared/shared.module';

import { DashboardComponent } from './components/dashboard/dashboard.component';
import { EstudiantesComponent } from './components/estudiantes/estudiantes.component';
import { GeneradorQrComponent } from './components/generador-qr/generador-qr.component';
import { ReportesComponent } from './components/reportes/reportes.component';

@NgModule({
  declarations: [
    DashboardComponent,
    EstudiantesComponent,
    GeneradorQrComponent,
    ReportesComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    AdminRoutingModule,
    SharedModule
  ]
})
export class AdminModule { }
