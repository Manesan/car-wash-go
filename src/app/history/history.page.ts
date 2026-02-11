import { Component, OnInit } from '@angular/core';
import { CarWashHistory } from '../shared/interfaces/car-wash-history.interface';
import carWashHistoryData from '../shared/testdata/car-wash-history.json';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  standalone: false,
})
export class HistoryPage implements OnInit {
  carWashHistory: CarWashHistory[] = [];

  constructor() { }

  ngOnInit() {
    // Load test data from JSON file
    // In production, this would come from an API
    this.carWashHistory = (carWashHistoryData as unknown as CarWashHistory[]).map(item => ({
      ...item,
      date: new Date(item.date as unknown as string)
    }));
  }

  contactSupport(historyItem: CarWashHistory) {
    console.log('Contact support for:', historyItem.id);
    // TODO: Implement customer support functionality
    // This could open a chat, email, or phone call
  }

  queryCarWash(historyItem: CarWashHistory) {
    console.log('Query car wash for:', historyItem.id);
    // TODO: Implement query functionality
    // This could open a form or modal to ask questions about the service
  }

  callAttendant(phone: string) {
    window.location.href = `tel:${phone}`;
  }
}
