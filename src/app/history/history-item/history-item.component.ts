import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CarWashHistory } from '../../shared/interfaces/car-wash-history.interface';

@Component({
  selector: 'app-history-item',
  templateUrl: './history-item.component.html',
  styleUrls: ['./history-item.component.scss'],
  standalone: false,
})
export class HistoryItemComponent {
  @Input() historyItem!: CarWashHistory;
  @Output() callAttendant = new EventEmitter<string>();
  @Output() queryCarWash = new EventEmitter<CarWashHistory>();
  @Output() contactSupport = new EventEmitter<CarWashHistory>();

  formatDate(date: Date): string {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-ZA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-ZA', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStars(rating: number): number[] {
    return Array(5).fill(0).map((_, i) => i + 1);
  }

  onCallAttendant() {
    this.callAttendant.emit(this.historyItem.attendant.phone);
  }

  onQueryCarWash() {
    this.queryCarWash.emit(this.historyItem);
  }

  onContactSupport() {
    this.contactSupport.emit(this.historyItem);
  }
}
