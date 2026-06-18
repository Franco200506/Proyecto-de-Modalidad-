import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LectorQrComponent } from './components/lector-qr/lector-qr.component';
import { AsistenciaRapidaComponent } from './components/asistencia-rapida/asistencia-rapida.component';

const routes: Routes = [
  { path: 'lector', component: LectorQrComponent },
  { path: 'asistencia-rapida', component: AsistenciaRapidaComponent },
  { path: '', redirectTo: 'lector', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GuardiaRoutingModule { }
