import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CarWashOption } from '../../shared/interfaces/car-wash-option.interface';

@Component({
  selector: 'app-car-wash-items',
  templateUrl: './car-wash-items.component.html',
  styleUrls: ['./car-wash-items.component.scss'],
  standalone: false,
})
export class CarWashItemsComponent {
  @Input() option!: CarWashOption;
  @Input() isDisabled: boolean = false;
  @Output() orderNow = new EventEmitter<CarWashOption>();

  onOrderNow() {
    this.orderNow.emit(this.option);
  }
}
