import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CarWashOption } from '../../shared/interfaces/car-wash-option.interface';
import { Location } from '../../shared/interfaces/location.interface';

@Component({
  selector: 'app-services-modal',
  templateUrl: './services-modal.component.html',
  styleUrls: ['./services-modal.component.scss'],
  standalone: false,
})
export class ServicesModalComponent {
  @Input() carWashOptions: CarWashOption[] = [];
  @Input() selectedLocation: Location | null = null;
  @Input() isInSouthAfrica: boolean = true;
  @Output() orderNow = new EventEmitter<CarWashOption>();

  onOrderNow(option: CarWashOption) {
    this.orderNow.emit(option);
  }
}
