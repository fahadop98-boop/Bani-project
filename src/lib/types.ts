export interface Car {
  id: string;
  name: string;
  nameAr: string;
  category: string;
  categoryAr: string;
  price: number;
  image: string;
  transmission: 'automatic' | 'manual';
  fuel: 'petrol' | 'diesel' | 'electric' | 'hybrid';
  seats: number;
  year: number;
  available: boolean;
  features: string[];
  featuresAr: string[];
  description: string;
  descriptionAr: string;
}

export interface Booking {
  id: string;
  carId: string;
  carName: string;
  carNameAr: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  totalDays: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export type Language = 'en' | 'ar';
