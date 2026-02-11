export interface CarWashHistory {
  id: string;
  serviceName: string;
  serviceDescription: string;
  price: number;
  date: Date;
  location: {
    name: string;
    address: string;
  };
  attendant: {
    name: string;
    phone: string;
    rating?: number;
  };
  status: 'completed' | 'cancelled' | 'in-progress';
  duration: number; // Duration in minutes
  arrivalTime: number; // Arrival time in minutes
}

