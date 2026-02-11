import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { GoogleMapsModule } from '@angular/google-maps';
import { HomePage } from './home.page';
import { ServicesModalComponent } from './services-modal/services-modal.component';
import { CarWashItemsComponent } from './car-wash-items/car-wash-items.component';

import { HomePageRoutingModule } from './home-routing.module';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    GoogleMapsModule,
    HomePageRoutingModule
  ],
  declarations: [HomePage, ServicesModalComponent, CarWashItemsComponent]
})
export class HomePageModule {}
