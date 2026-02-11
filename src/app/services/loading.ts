import { Injectable } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$: Observable<boolean> = this.loadingSubject.asObservable();

  constructor(private router: Router) {}

  /**
   * Show loading screen with optional message
   * @param message Optional message to display
   * @param route Optional route to navigate to after loading (default: '/splash')
   */
  show(message: string = 'Loading...', route: string = '/splash'): void {
    this.loadingSubject.next(true);
    const navigationExtras: NavigationExtras = {
      queryParams: { message },
      skipLocationChange: true
    };
    this.router.navigate([route], navigationExtras);
  }

  /**
   * Hide loading screen and navigate to target route
   * @param targetRoute Route to navigate to after hiding loading
   */
  hide(targetRoute?: string): void {
    this.loadingSubject.next(false);
    if (targetRoute) {
      this.router.navigate([targetRoute]);
    }
  }

  /**
   * Show loading for a specific duration then navigate
   * @param message Message to display
   * @param duration Duration in milliseconds
   * @param targetRoute Route to navigate to after duration
   */
  showForDuration(message: string, duration: number, targetRoute: string): void {
    this.show(message);
    setTimeout(() => {
      this.hide(targetRoute);
    }, duration);
  }

  /**
   * Show loading during async operation
   * @param message Message to display
   * @param promise Promise to wait for
   * @param targetRoute Route to navigate to after completion
   */
  async showDuringAsync<T>(
    message: string,
    promise: Promise<T>,
    targetRoute?: string
  ): Promise<T> {
    this.show(message);
    try {
      const result = await promise;
      this.hide(targetRoute);
      return result;
    } catch (error) {
      this.hide();
      throw error;
    }
  }
}
