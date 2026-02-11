export interface CarWashOption {
  id: string;
  name: string;
  description: string;
  price: number;
  arrivalTime: number; // Time in minutes for attendant to arrive
  washDuration: number; // Duration in minutes for the wash
}

