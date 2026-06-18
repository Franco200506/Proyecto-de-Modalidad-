import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { EstudiantesComponent } from './components/estudiantes/estudiantes.component';
import { GeneradorQrComponent } from './components/generador-qr/generador-qr.component';
import { ReportesComponent } from './components/reportes/reportes.component';

const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'estudiantes', component: EstudiantesComponent },
  { path: 'generador-qr/:carnet', component: GeneradorQrComponent },
  { path: 'reportes', component: ReportesComponent },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
