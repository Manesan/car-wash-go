import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoadingService } from '../../services/loading';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
  standalone: false,
})
export class SignupPage implements OnInit {
  signupForm: FormGroup;
  authMethod: 'email' | 'phone' = 'email';
  showPassword = false;
  showConfirmPassword = false;
  phoneDisplayValue = ''; // Separate display value that never includes +27

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private loadingService: LoadingService
  ) {
    this.signupForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.email, Validators.required]],
      phone: ['', [Validators.pattern(/^\+?[1-9]\d{1,14}$/), Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    }, { validators: this.passwordMatchValidator.bind(this) });
  }

  ngOnInit() {
    // Set default to email
    this.authMethod = 'email';
    this.updateValidators();
  }

  passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get('password');
    const confirmPassword = formGroup.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    } else {
      if (confirmPassword && !confirmPassword.hasError('required')) {
        confirmPassword.setErrors(null);
      }
      return null;
    }
  }

  onAuthMethodChange() {
    this.updateValidators();
    this.signupForm.reset();
    this.phoneDisplayValue = '';
  }

  updateValidators() {
    const emailControl = this.signupForm.get('email');
    const phoneControl = this.signupForm.get('phone');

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
    this.signupForm.get('phone')?.setValue(fullValue, { emitEvent: false });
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
    this.signupForm.get('phone')?.setValue(fullValue, { emitEvent: false });
  }

  getPhoneDigits(): string {
    const phoneValue = this.signupForm.get('phone')?.value || '';
    return phoneValue.replace(/\D/g, '').replace(/^27/, '');
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  signUpWithEmail() {
    if (this.signupForm.valid && this.authMethod === 'email') {
      const { name, email, password } = this.signupForm.value;
      console.log('Sign up with email:', { name, email });
      // Show loading screen
      this.loadingService.show('Creating account...');
      // TODO: Implement Firebase authentication
      // Simulate signup process
      setTimeout(() => {
        // Navigate to home after signup
        this.loadingService.hide('/');
      }, 1500);
    }
  }

  signUpWithPhone() {
    if (this.signupForm.valid && this.authMethod === 'phone') {
      const { name, phone, password } = this.signupForm.value;
      // Format phone as +27XXXXXXXXX for Firebase (remove spaces)
      const formattedPhone = phone.replace(/\s/g, '');
      console.log('Sign up with phone:', { name, phone: formattedPhone });
      // Show loading screen
      this.loadingService.show('Creating account...');
      // TODO: Implement Firebase phone authentication
      // Simulate signup process
      setTimeout(() => {
        // Navigate to home after signup
        this.loadingService.hide('/');
      }, 1500);
    }
  }

  signUpWithGoogle() {
    console.log('Sign up with Google');
    // Show loading screen
    this.loadingService.show('Creating account...');
    // TODO: Implement Google authentication
    // Simulate signup process
    setTimeout(() => {
      // Navigate to home after signup
      this.loadingService.hide('/');
    }, 1500);
  }

  navigateToSignin() {
    this.router.navigate(['/signin']);
  }
}
