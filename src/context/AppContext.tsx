'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Car, Booking, Language } from '@/lib/types';
import { seedCars } from '@/lib/seedData';
import { translations } from '@/lib/translations';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
  isRTL: boolean;
  cars: Car[];
  addCar: (car: Omit<Car, 'id'>) => void;
  updateCar: (car: Car) => void;
  deleteCar: (id: string) => void;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => string;
  updateBookingStatus: (id: string, status: Booking['status']) => void;
  isAdminAuthenticated: boolean;
  adminLogin: (username: string, password: string) => boolean;
  adminLogout: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  LANGUAGE: 'bani_language',
  CARS: 'bani_cars',
  BOOKINGS: 'bani_bookings',
  ADMIN_AUTH: 'bani_admin_auth',
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [cars, setCars] = useState<Car[]>(seedCars);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage after mount
  useEffect(() => {
    const storedLang = localStorage.getItem(STORAGE_KEYS.LANGUAGE) as Language | null;
    if (storedLang === 'en' || storedLang === 'ar') setLanguageState(storedLang);

    const storedCars = localStorage.getItem(STORAGE_KEYS.CARS);
    if (storedCars) {
      try { setCars(JSON.parse(storedCars)); } catch { /* ignore */ }
    }

    const storedBookings = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (storedBookings) {
      try { setBookings(JSON.parse(storedBookings)); } catch { /* ignore */ }
    }

    const storedAuth = localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
    if (storedAuth === 'true') setIsAdminAuthenticated(true);

    setHydrated(true);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, []);

  // Apply direction on initial hydration and language changes
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const addCar = useCallback((carData: Omit<Car, 'id'>) => {
    const newCar: Car = { ...carData, id: generateId() };
    setCars(prev => {
      const updated = [...prev, newCar];
      localStorage.setItem(STORAGE_KEYS.CARS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateCar = useCallback((car: Car) => {
    setCars(prev => {
      const updated = prev.map(c => c.id === car.id ? car : c);
      localStorage.setItem(STORAGE_KEYS.CARS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteCar = useCallback((id: string) => {
    setCars(prev => {
      const updated = prev.filter(c => c.id !== id);
      localStorage.setItem(STORAGE_KEYS.CARS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addBooking = useCallback((bookingData: Omit<Booking, 'id' | 'createdAt'>): string => {
    const id = generateId();
    const newBooking: Booking = {
      ...bookingData,
      id,
      createdAt: new Date().toISOString(),
    };
    setBookings(prev => {
      const updated = [...prev, newBooking];
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
      return updated;
    });
    return id;
  }, []);

  const updateBookingStatus = useCallback((id: string, status: Booking['status']) => {
    setBookings(prev => {
      const updated = prev.map(b => b.id === id ? { ...b, status } : b);
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const adminLogin = useCallback((username: string, password: string): boolean => {
    if (username === 'admin' && password === 'admin123') {
      setIsAdminAuthenticated(true);
      localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
      return true;
    }
    return false;
  }, []);

  const adminLogout = useCallback(() => {
    setIsAdminAuthenticated(false);
    localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  }, []);

  const t = translations[language];
  const isRTL = language === 'ar';

  if (!hydrated) return null;

  return (
    <AppContext.Provider value={{
      language, setLanguage, t, isRTL,
      cars, addCar, updateCar, deleteCar,
      bookings, addBooking, updateBookingStatus,
      isAdminAuthenticated, adminLogin, adminLogout,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
