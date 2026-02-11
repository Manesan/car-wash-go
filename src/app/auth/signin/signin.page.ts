import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingService } from '../../services/loading';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.page.html',
  styleUrls: ['./signin.page.scss'],
  standalone: false,
})
export class SigninPage implements OnInit {
  signinForm: FormGroup;
  authMethod: 'email' | 'phone' = 'email';
  showPassword = false;
  phoneDisplayValue = ''; // Separate display value that never includes +27

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private loadingService: LoadingService
  ) {
    this.signinForm = this.formBuilder.group({
      email: ['', [Validators.email, Validators.required]],
      phone: ['', [Validators.pattern(/^\+?[1-9]\d{1,14}$/), Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit() {
    // Set default to email
    this.authMethod = 'email';
    this.updateValidators();
  }

  onAuthMethodChange() {
    this.updateValidators();
    this.signinForm.reset();
    this.phoneDisplayValue = '';
  }

  updateValidators() {
    const emailControl = this.signinForm.get('email');
    const phoneControl = this.signinForm.get('phone');

    if (this.authMethod === 'email') {
      emailControl?.setValidators([Validators.email, Validators.required]);
      phoneControl?.clearValidators();
    } else {
      emailControl?.clearValidators();
      phoneControl?.setValidators([
        Validators.required,
        Validators.pattern(/^\+27\s\d{2}\s\d{3}\s\d{4}$/)
      ]);
    }

    emailControl?.updateValueAndValidity();
    phoneControl?.updateValueAndValidity();
  }

  onPhoneKeyDown(event: KeyboardEvent) {
    // Allow: backspace, delete, tab, escape, enter, and arrow keys
    if ([46, 8, 9, 27, 13, 35, 36, 37, 38, 39, 40].indexOf(event.keyCode) !== -1 ||
      // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
      (event.keyCode === 65 && event.ctrlKey === true) ||
      (event.keyCode === 67 && event.ctrlKey === true) ||
      (event.keyCode === 86 && event.ctrlKey === true) ||
      (event.keyCode === 88 && event.ctrlKey === true)) {
      return;
    }
    
    // Check if we already have 9 digits and user is trying to type a number
    const isNumber = (event.keyCode >= 48 && event.keyCode <= 57) || (event.keyCode >= 96 && event.keyCode <= 105);
    if (isNumber) {
      // Get current digits from display value
      let currentDigits = this.phoneDisplayValue.replace(/\D/g, '');
      
      // Also check the input element value if available
      const target = event.target as HTMLInputElement;
      if (target && target.value) {
        const inputDigits = target.value.replace(/\D/g, '');
        // Use whichever has more digits (to catch edge cases where input hasn't been formatted yet)
        if (inputDigits.length > currentDigits.length) {
          currentDigits = inputDigits;
        }
      }
      
      // Prevent typing if we already have 9 digits
      if (currentDigits.length >= 9) {
        event.preventDefault();
        return;
      }
    }
    
    // Ensure that it is a number and stop the keypress if it's not
    if ((event.shiftKey || (event.keyCode < 48 || event.keyCode > 57)) && (event.keyCode < 96 || event.keyCode > 105)) {
      event.preventDefault();
    }
  }

  onPhonePaste(event: ClipboardEvent) {
    event.preventDefault();
    const pastedText = event.clipboardData?.getData('text') || '';
    const digits = pastedText.replace(/\D/g, '').replace(/^27/, '').substring(0, 9);
    
    // Format the pasted digits
    let formatted = '';
    if (digits.length > 0) {
      formatted = digits.substring(0, 2);
      if (digits.length > 2) {
        formatted += ' ' + digits.substring(2, 5);
        if (digits.length > 5) {
          formatted += ' ' + digits.substring(5, 9);
        }
      }
    }
    
    this.phoneDisplayValue = formatted;
    const fullValue = formatted ? '+27 ' + formatted : '';
    this.signinForm.get('phone')?.setValue(fullValue, { emitEvent: false });
  }

  formatPhoneNumber(event: any) {
    const input = event.target;
    let currentValue = input.value || '';
    
    // Remove +27 prefix if it appears in the input (shouldn't happen, but just in case)
    currentValue = currentValue.replace(/^\+27\s?/, '');
    
    // Remove all non-digits
    let digits = currentValue.replace(/\D/g, '');
    
    // Remove 27 if user tries to type it
    if (digits.startsWith('27')) {
      digits = digits.substring(2);
    }
    
    // Limit to 9 digits (strictly enforce)
    if (digits.length > 9) {
      digits = digits.substring(0, 9);
    }
    
    // Format: XX XXX XXXX (only the digits part for display)
    let formatted = '';
    if (digits.length > 0) {
      formatted = digits.substring(0, 2);
      if (digits.length > 2) {
        formatted += ' ' + digits.substring(2, 5);
        if (digits.length > 5) {
          formatted += ' ' + digits.substring(5, 9);
        }
      }
    }
    
    // Update display value (never includes +27)
    this.phoneDisplayValue = formatted;
    
    // Store full value with +27 for validation: +27 XX XXX XXXX
    const fullValue = formatted ? '+27 ' + formatted : '';
    this.signinForm.get('phone')?.setValue(fullValue, { emitEvent: false });
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  signInWithEmail() {
    if (this.signinForm.valid && this.authMethod === 'email') {
      const { email, password } = this.signinForm.value;
      console.log('Sign in with email:', email);
      // Show loading screen
      this.loadingService.show('Signing in...');
      // TODO: Implement Firebase authentication
      // Simulate login process
      setTimeout(() => {
        // Navigate to home after login
        this.loadingService.hide('/');
      }, 1500);
    }
  }

  signInWithPhone() {
    if (this.signinForm.valid && this.authMethod === 'phone') {
      const { phone, password } = this.signinForm.value;
      // Format phone as +27XXXXXXXXX for Firebase (remove spaces)
      const formattedPhone = phone.replace(/\s/g, '');
      console.log('Sign in with phone:', formattedPhone);
      // Show loading screen
      this.loadingService.show('Signing in...');
      // TODO: Implement Firebase phone authentication
      // Simulate login process
      setTimeout(() => {
        // Navigate to home after login
        this.loadingService.hide('/');
      }, 1500);
    }
  }

  signInWithGoogle() {
    console.log('Sign in with Google');
    // Show loading screen
    this.loadingService.show('Signing in...');
    // TODO: Implement Google authentication
    // Simulate login process
    setTimeout(() => {
      // Navigate to home after login
      this.loadingService.hide('/');
    }, 1500);
  }

  navigateToSignup() {
    this.router.navigate(['/signup']);
  }
}
