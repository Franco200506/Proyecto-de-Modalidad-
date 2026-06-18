import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GuardiaRoutingModule } from './guardia-routing.module';
import { SharedModule } from '../shared/shared.module';

import { LectorQrComponent } from './components/lector-qr/lector-qr.component';
import { AsistenciaRapidaComponent } from './components/asistencia-rapida/asistencia-rapida.component';

@NgModule({
  declarations: [
    LectorQrComponent,
    AsistenciaRapidaComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    GuardiaRoutingModule,
    SharedModule
  ]
})
export class GuardiaModule { }
