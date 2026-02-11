import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingService } from '../services/loading';

@Component({
  selector: 'app-account',
  templateUrl: './account.page.html',
  styleUrls: ['./account.page.scss'],
  standalone: false,
})
export class AccountPage implements OnInit {
  @ViewChild('fileInput', { static: false }) fileInput!: ElementRef<HTMLInputElement>;

  user = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+27 82 123 4567',
    profileImage: null as string | null, // In production, this would come from user data
    joinDate: new Date(2023, 0, 15)
  };

  constructor(
    private router: Router,
    private loadingService: LoadingService
  ) { }

  ngOnInit() {
    // In production, load user data from service/API
    this.loadUserData();
  }

  loadUserData() {
    // TODO: Load user data from service/API
    // For now, using sample data
  }

  editProfile() {
    console.log('Edit profile');
    // TODO: Navigate to edit profile page or open modal
  }

  changeProfileImage() {
    // Trigger the hidden file input
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.click();
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      
      // Read the file as data URL
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        if (e.target?.result) {
          this.user.profileImage = e.target.result as string;
        }
      };
      reader.onerror = () => {
        alert('Error reading image file');
      };
      reader.readAsDataURL(file);
    }
  }

  openSettings(settingsType: string) {
    console.log('Open settings:', settingsType);
    // TODO: Navigate to specific settings page
  }

  logout() {
    console.log('Logout');
    // Show loading screen
    this.loadingService.show('Logging out...');
    
    // TODO: Clear user session, tokens, etc.
    // Simulate logout process
    setTimeout(() => {
      // Navigate to signin page after logout
      this.loadingService.hide('/signin');
    }, 1000);
  }

  deactivateAccount() {
    console.log('Deactivate account');
    // TODO: Show confirmation modal and handle account deactivation
    // This should be a destructive action with proper confirmation
  }

  formatJoinDate(date: Date): string {
    return date.toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'long'
    });
  }
}
