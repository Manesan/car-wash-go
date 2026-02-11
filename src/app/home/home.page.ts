import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CarWashOption } from '../shared/interfaces/car-wash-option.interface';
import { Location } from '../shared/interfaces/location.interface';
import carWashOptionsData from '../shared/testdata/car-wash-options.json';
import locationsData from '../shared/testdata/locations.json';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit, AfterViewInit {
  @ViewChild('mapContainer', { static: false }) mapContainer!: ElementRef;
  @ViewChild('searchInput', { static: false }) searchInput!: ElementRef;

  searchQuery: string = '';
  selectedLocation: Location | null = null;
  filteredLocations: Location[] = [];
  showSearchBar: boolean = false; // Control search bar visibility
  isInSouthAfrica: boolean = true; // Track if location is in South Africa
  
  // Google Maps
  map: google.maps.Map | null = null;
  marker: google.maps.Marker | null = null;
  autocomplete: google.maps.places.Autocomplete | null = null;
  mapCenter: google.maps.LatLngLiteral = { lat: -26.1076, lng: 28.0567 }; // Default to Johannesburg
  mapZoom: number = 13;
  
  // Modal drag state
  modalHeight: number = 33.33; // Default height percentage
  isDragging: boolean = false;
  startY: number = 0;
  startHeight: number = 33.33;
  minHeight: number = 33.33;
  maxHeight: number = 70; // Maximum height when pulled up (70% of screen)

  // Sample locations - in production, this would come from an API
  locations: Location[] = locationsData as Location[];

  carWashOptions: CarWashOption[] = carWashOptionsData as CarWashOption[];

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    // Get user's current location
    this.getCurrentLocation();
  }

  ngAfterViewInit() {
    // Wait for Google Maps API to load
    if (typeof google !== 'undefined' && google.maps) {
      this.initMap();
      this.initAutocomplete();
    } else {
      // Retry after a short delay if API hasn't loaded yet
      setTimeout(() => {
        if (typeof google !== 'undefined' && google.maps) {
          this.initMap();
          this.initAutocomplete();
        } else {
          console.error('Google Maps API failed to load');
        }
      }, 1000);
    }
  }

  checkIfInSouthAfrica(lat: number, lng: number): boolean {
    // South Africa approximate bounds
    // Latitude: -35.0 to -22.0
    // Longitude: 16.0 to 33.0
    return lat >= -35.0 && lat <= -22.0 && lng >= 16.0 && lng <= 33.0;
  }

  getCurrentLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          // Check if location is in South Africa
          this.isInSouthAfrica = this.checkIfInSouthAfrica(lat, lng);

          const currentLocation: Location = {
            name: 'Current Location',
            address: 'Your current location',
            coordinates: {
              lat: lat,
              lng: lng,
            },
          };

          this.selectedLocation = currentLocation;
          this.mapCenter = {
            lat: lat,
            lng: lng,
          };

          // Expand modal to full height (70%) when a valid location is detected
          if (this.isInSouthAfrica) {
            this.modalHeight = this.maxHeight; // 70%
          }

          // Force change detection to update the view immediately
          this.cdr.detectChanges();

          // No alert needed - message will show in location bar

          // Update map if it's already initialized
          if (this.map) {
            const mapPosition = new google.maps.LatLng(
              currentLocation.coordinates.lat,
              currentLocation.coordinates.lng
            );
            
            this.map.setCenter(mapPosition);
            this.map.setZoom(15);

            if (this.marker) {
              this.marker.setPosition(mapPosition);
            } else {
              this.marker = new google.maps.Marker({
                map: this.map,
                position: mapPosition,
                icon: {
                  url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                    <svg width="48" height="64" viewBox="0 0 48 64" xmlns="http://www.w3.org/2000/svg">
                      <path d="M24 0C10.745 0 0 10.745 0 24c0 15.5 24 40 24 40s24-24.5 24-40C48 10.745 37.255 0 24 0z" fill="#007F5C"/>
                      <circle cx="24" cy="24" r="6" fill="#ffffff"/>
                    </svg>
                  `),
                  scaledSize: new google.maps.Size(48, 64),
                  anchor: new google.maps.Point(24, 64),
                },
              });
            }
          }
        },
        (error) => {
          console.error('Error getting current location:', error);
          // Keep default location (Johannesburg) if geolocation fails
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );
    } else {
      console.error('Geolocation is not supported by this browser');
    }
  }

  initMap() {
    if (typeof google === 'undefined' || !google.maps) {
      console.error('Google Maps API not loaded');
      return;
    }

    const mapElement = this.mapContainer?.nativeElement;
    if (!mapElement) {
      console.error('Map container not found');
      return;
    }

    this.map = new google.maps.Map(mapElement, {
      center: this.mapCenter,
      zoom: this.selectedLocation ? 15 : this.mapZoom,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      clickableIcons: false, // Disable clicking on POIs
      draggable: true, // Allow panning/dragging
      zoomControl: true, // Allow zooming with controls
      scrollwheel: true, // Allow scroll wheel zoom
      disableDoubleClickZoom: false, // Allow double-click zoom
    });

    // Prevent map clicks from placing markers
    this.map.addListener('click', (event: google.maps.MapMouseEvent) => {
      // Do nothing - prevent any click interactions
      event.stop();
    });

    // Create initial marker with pin icon (use selectedLocation if available, otherwise mapCenter)
    const initialPosition = this.selectedLocation 
      ? new google.maps.LatLng(this.selectedLocation.coordinates.lat, this.selectedLocation.coordinates.lng)
      : this.mapCenter;
    
    this.marker = new google.maps.Marker({
      map: this.map,
      position: initialPosition,
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="48" height="64" viewBox="0 0 48 64" xmlns="http://www.w3.org/2000/svg">
            <path d="M24 0C10.745 0 0 10.745 0 24c0 15.5 24 40 24 40s24-24.5 24-40C48 10.745 37.255 0 24 0z" fill="#007F5C"/>
            <circle cx="24" cy="24" r="6" fill="#ffffff"/>
          </svg>
        `),
        scaledSize: new google.maps.Size(48, 64),
        anchor: new google.maps.Point(24, 64),
      },
    });
  }

  initAutocomplete() {
    if (typeof google === 'undefined' || !google.maps || !google.maps.places) {
      console.error('Google Places API not loaded');
      return;
    }

    const input = this.searchInput?.nativeElement;
    if (!input) {
      console.error('Search input not found');
      return;
    }

    this.autocomplete = new google.maps.places.Autocomplete(input, {
      types: ['geocode'], // Use 'geocode' to include addresses and locations
      componentRestrictions: { country: 'za' }, // Restrict to South Africa
    });

    this.autocomplete.addListener('place_changed', () => {
      const place = this.autocomplete?.getPlace();
      if (!place || !place.geometry) {
        return;
      }

      const location: Location = {
        name: place.name || place.formatted_address || '',
        address: place.formatted_address || '',
        coordinates: {
          lat: place.geometry.location?.lat() || 0,
          lng: place.geometry.location?.lng() || 0,
        },
      };

      this.selectLocation(location);
    });
  }

  onSearchInput(event: any) {
    // Google Places Autocomplete handles the search
    // This can be used for additional filtering if needed
    const query = event.target.value;
    if (!query) {
      this.filteredLocations = [];
    }
  }

  onSearchFocus() {
    // Ensure keyboard appears on mobile
    if (this.searchInput?.nativeElement) {
      const input = this.searchInput.nativeElement as HTMLInputElement;
      input.focus();
    }
  }

  onSearchClick() {
    // Ensure focus when clicked directly
    if (this.searchInput?.nativeElement) {
      const input = this.searchInput.nativeElement as HTMLInputElement;
      input.focus();
    }
  }

  focusSearchInput() {
    // Focus when clicking anywhere in the input wrapper
    if (this.searchInput?.nativeElement) {
      const input = this.searchInput.nativeElement as HTMLInputElement;
      input.focus();
      input.click();
    }
  }

  editLocation(event?: Event) {
    // Prevent default to ensure we can focus
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    this.showSearchBar = true;
    // Force change detection to ensure the view is updated
    this.cdr.detectChanges();
    
    // Use requestAnimationFrame for better mobile support
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.initAutocomplete();
        
        // Try to focus immediately after view update
        if (this.searchInput?.nativeElement) {
          const input = this.searchInput.nativeElement as HTMLInputElement;
          
          // For mobile, we need to ensure the input is visible and ready
          input.style.display = 'block';
          input.style.opacity = '1';
          
          // Scroll into view
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          // Try multiple methods for mobile
          setTimeout(() => {
            // Method 1: Direct focus
            input.focus();
            
            // Method 2: Click (for some mobile browsers)
            input.click();
            
            // Method 3: Create a touch event and dispatch it (for iOS)
            if ('ontouchstart' in window) {
              const touchEvent = new TouchEvent('touchstart', {
                bubbles: true,
                cancelable: true,
                view: window
              });
              input.dispatchEvent(touchEvent);
            }
            
            // Method 4: Set selection range to ensure cursor appears
            if (input.setSelectionRange) {
              const length = input.value ? input.value.length : 0;
              input.setSelectionRange(length, length);
            }
            
            // Method 5: Try focus again after a short delay
            setTimeout(() => {
              input.focus();
              input.click();
            }, 50);
          }, 50);
        }
      });
    });
  }

  cancelSearch() {
    this.showSearchBar = false;
    this.searchQuery = this.selectedLocation?.name || this.selectedLocation?.address || '';
  }

  selectLocation(location: Location) {
    this.selectedLocation = location;
    this.searchQuery = location.name || location.address;
    this.filteredLocations = [];
    this.showSearchBar = false; // Hide search bar after selection

    // Check if selected location is in South Africa
    if (location.coordinates) {
      this.isInSouthAfrica = this.checkIfInSouthAfrica(
        location.coordinates.lat,
        location.coordinates.lng
      );

      // Expand modal to full height (70%) when a valid location is selected
      if (this.isInSouthAfrica) {
        this.modalHeight = this.maxHeight; // 70%
      }

      // Force change detection to update the view immediately
      this.cdr.detectChanges();

      // No alert needed - message will show in location bar
    }

    if (this.map && location.coordinates) {
      const position = new google.maps.LatLng(
        location.coordinates.lat,
        location.coordinates.lng
      );

      // Update map center and zoom
      this.map.setCenter(position);
      this.map.setZoom(16);

      // Update or create marker with pin icon
      if (this.marker) {
        this.marker.setPosition(position);
      } else if (this.map) {
        this.marker = new google.maps.Marker({
          map: this.map,
          position: position,
          icon: {
            url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
              <svg width="48" height="64" viewBox="0 0 48 64" xmlns="http://www.w3.org/2000/svg">
                <path d="M24 0C10.745 0 0 10.745 0 24c0 15.5 24 40 24 40s24-24.5 24-40C48 10.745 37.255 0 24 0z" fill="#007F5C"/>
                <circle cx="24" cy="24" r="6" fill="#ffffff"/>
              </svg>
            `),
            scaledSize: new google.maps.Size(48, 64),
            anchor: new google.maps.Point(24, 64),
          },
        });
      }
    }
  }

  orderNow(option: CarWashOption) {
    if (!this.selectedLocation) {
      // Show a message that location needs to be selected
      alert('Please select a location first');
      return;
    }

    if (!this.isInSouthAfrica) {
      // Message already shown in location bar
      return;
    }

    console.log('Order placed:', {
      service: option.name,
      price: option.price,
      location: this.selectedLocation
    });
    // TODO: Implement order functionality
  }

  // Modal drag handlers
  onModalTouchStart(event: TouchEvent) {
    this.isDragging = true;
    this.startY = event.touches[0].clientY;
    this.startHeight = this.modalHeight;
    event.preventDefault();
  }

  onModalTouchMove(event: TouchEvent) {
    if (!this.isDragging) return;
    
    const currentY = event.touches[0].clientY;
    const deltaY = this.startY - currentY; // Negative when pulling up
    const windowHeight = window.innerHeight;
    const deltaPercentage = (deltaY / windowHeight) * 100;
    
    let newHeight = this.startHeight + deltaPercentage;
    
    // Constrain to min and max heights
    newHeight = Math.max(this.minHeight, Math.min(this.maxHeight, newHeight));
    
    this.modalHeight = newHeight;
    event.preventDefault();
  }

  onModalTouchEnd(event: TouchEvent) {
    if (!this.isDragging) return;
    
    this.isDragging = false;
    
    // Snap to nearest position
    const snapThreshold = 50; // Percentage threshold for snapping
    if (this.modalHeight < snapThreshold) {
      this.modalHeight = this.minHeight; // Snap to collapsed
    } else if (this.modalHeight < 70) {
      this.modalHeight = 66; // Snap to expanded (2/3)
    } else {
      this.modalHeight = this.maxHeight; // Snap to full
    }
  }
}
