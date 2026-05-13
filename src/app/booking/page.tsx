'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, Car, Calendar, MapPin, User, Mail, Phone } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Booking } from '@/lib/types';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface FormState {
  carId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
}

interface FormErrors {
  [key: string]: string;
}

function BookingContent() {
  const { t, cars, addBooking, language } = useApp();
  const searchParams = useSearchParams();

  const [form, setForm] = useState<FormState>({
    carId: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    pickupDate: '',
    returnDate: '',
    pickupLocation: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);

  useEffect(() => {
    const carId = searchParams.get('carId');
    if (carId) setForm(f => ({ ...f, carId }));
  }, [searchParams]);

  const selectedCar = cars.find(c => c.id === form.carId);
  const availableCars = cars.filter(c => c.available);

  const calcDays = () => {
    if (!form.pickupDate || !form.returnDate) return 0;
    const diff = new Date(form.returnDate).getTime() - new Date(form.pickupDate).getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  const totalDays = calcDays();
  const totalPrice = selectedCar ? totalDays * selectedCar.price : 0;

  const validate = (): boolean => {
    const errs: FormErrors = {};
    const v = t.booking.validation;
    if (!form.carId) errs.carId = v.selectCar;
    if (!form.customerName.trim()) errs.customerName = v.name;
    if (!form.customerEmail.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.customerEmail = v.email;
    if (!form.customerPhone.trim()) errs.customerPhone = v.phone;
    if (!form.pickupDate) errs.pickupDate = v.pickupDate;
    if (!form.returnDate) errs.returnDate = v.returnDate;
    if (form.pickupDate && form.returnDate && form.returnDate <= form.pickupDate) errs.returnDate = v.dateOrder;
    if (!form.pickupLocation.trim()) errs.pickupLocation = v.location;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !selectedCar) return;
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 800));

    const booking: Omit<Booking, 'id' | 'createdAt'> = {
      carId: selectedCar.id,
      carName: selectedCar.name,
      carNameAr: selectedCar.nameAr,
      customerName: form.customerName,
      customerEmail: form.customerEmail,
      customerPhone: form.customerPhone,
      pickupDate: form.pickupDate,
      returnDate: form.returnDate,
      pickupLocation: form.pickupLocation,
      totalDays,
      totalPrice,
      status: 'pending',
    };

    const id = addBooking(booking);
    setConfirmedBookingId(id);
    setSubmitting(false);
  };

  const handleReset = () => {
    setConfirmedBookingId(null);
    setForm({ carId: '', customerName: '', customerEmail: '', customerPhone: '', pickupDate: '', returnDate: '', pickupLocation: '' });
    setErrors({});
  };

  const today = new Date().toISOString().split('T')[0];

  const inputClass = (field: string) =>
    `w-full px-4 py-2.5 rounded-xl border text-sm transition-colors ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white'
    }`;

  if (confirmedBookingId) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="max-w-md w-full text-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: 'rgba(34,197,94,0.1)' }}>
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-2xl font-extrabold mb-2" style={{ color: '#1a2744' }}>
              {t.booking.success.title}
            </h1>
            <p className="text-gray-500 mb-6">{t.booking.success.message}</p>
            <div className="bg-gray-50 rounded-xl p-4 mb-6 text-sm">
              <span className="text-gray-500">{t.booking.success.id}: </span>
              <span className="font-mono font-bold" style={{ color: '#c9a227' }}>{confirmedBookingId.toUpperCase()}</span>
            </div>
            <button
              onClick={handleReset}
              className="px-6 py-3 rounded-xl font-semibold text-white"
              style={{ backgroundColor: '#1a2744' }}
            >
              {t.booking.success.newBooking}
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <div className="hero-gradient text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">{t.booking.title}</h1>
          <p className="text-gray-300">{t.booking.subtitle}</p>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex-1 space-y-6">

            {/* Car selection */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Car className="w-5 h-5" style={{ color: '#c9a227' }} />
                {t.booking.selectCar}
              </h2>
              <select
                value={form.carId}
                onChange={e => setForm(f => ({ ...f, carId: e.target.value }))}
                className={inputClass('carId')}
              >
                <option value="">{t.booking.chooseCar}</option>
                {availableCars.map(car => (
                  <option key={car.id} value={car.id}>
                    {language === 'ar' ? car.nameAr : car.name} — {car.price} SAR/day
                  </option>
                ))}
              </select>
              {errors.carId && <p className="mt-1 text-xs text-red-500">{errors.carId}</p>}
            </div>

            {/* Personal info */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5" style={{ color: '#c9a227' }} />
                {language === 'ar' ? 'البيانات الشخصية' : 'Personal Information'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.booking.form.name}</label>
                  <input
                    type="text"
                    placeholder={t.booking.form.namePlaceholder}
                    value={form.customerName}
                    onChange={e => setForm(f => ({ ...f, customerName: e.target.value }))}
                    className={inputClass('customerName')}
                  />
                  {errors.customerName && <p className="mt-1 text-xs text-red-500">{errors.customerName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5" />{t.booking.form.email}
                  </label>
                  <input
                    type="email"
                    placeholder={t.booking.form.emailPlaceholder}
                    value={form.customerEmail}
                    onChange={e => setForm(f => ({ ...f, customerEmail: e.target.value }))}
                    className={inputClass('customerEmail')}
                    dir="ltr"
                  />
                  {errors.customerEmail && <p className="mt-1 text-xs text-red-500">{errors.customerEmail}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />{t.booking.form.phone}
                  </label>
                  <input
                    type="tel"
                    placeholder={t.booking.form.phonePlaceholder}
                    value={form.customerPhone}
                    onChange={e => setForm(f => ({ ...f, customerPhone: e.target.value }))}
                    className={inputClass('customerPhone')}
                    dir="ltr"
                  />
                  {errors.customerPhone && <p className="mt-1 text-xs text-red-500">{errors.customerPhone}</p>}
                </div>
              </div>
            </div>

            {/* Dates & Location */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5" style={{ color: '#c9a227' }} />
                {language === 'ar' ? 'التواريخ والموقع' : 'Dates & Location'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.booking.form.pickupDate}</label>
                  <input
                    type="date"
                    min={today}
                    value={form.pickupDate}
                    onChange={e => setForm(f => ({ ...f, pickupDate: e.target.value }))}
                    className={inputClass('pickupDate')}
                  />
                  {errors.pickupDate && <p className="mt-1 text-xs text-red-500">{errors.pickupDate}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.booking.form.returnDate}</label>
                  <input
                    type="date"
                    min={form.pickupDate || today}
                    value={form.returnDate}
                    onChange={e => setForm(f => ({ ...f, returnDate: e.target.value }))}
                    className={inputClass('returnDate')}
                  />
                  {errors.returnDate && <p className="mt-1 text-xs text-red-500">{errors.returnDate}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />{t.booking.form.pickupLocation}
                  </label>
                  <input
                    type="text"
                    placeholder={t.booking.form.locationPlaceholder}
                    value={form.pickupLocation}
                    onChange={e => setForm(f => ({ ...f, pickupLocation: e.target.value }))}
                    className={inputClass('pickupLocation')}
                  />
                  {errors.pickupLocation && <p className="mt-1 text-xs text-red-500">{errors.pickupLocation}</p>}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl font-bold text-white text-base transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: '#c9a227' }}
            >
              {submitting ? t.booking.form.submitting : t.booking.form.submit}
            </button>
          </form>

          {/* Summary sidebar */}
          <div className="lg:w-80 shrink-0">
            <div className="sticky top-24 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-bold text-gray-900 mb-4">{t.booking.summary.title}</h2>

              {selectedCar ? (
                <div className="space-y-4">
                  {selectedCar.image && (
                    <img
                      src={selectedCar.image}
                      alt={language === 'ar' ? selectedCar.nameAr : selectedCar.name}
                      className="w-full h-36 object-cover rounded-xl"
                    />
                  )}
                  <div>
                    <div className="font-bold text-gray-900">
                      {language === 'ar' ? selectedCar.nameAr : selectedCar.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {language === 'ar' ? selectedCar.categoryAr : selectedCar.category}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">{t.booking.summary.pricePerDay}</span>
                      <span className="font-semibold">{selectedCar.price} SAR</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{t.booking.summary.duration}</span>
                      <span className="font-semibold">
                        {totalDays} {t.booking.summary.days}
                      </span>
                    </div>
                    <div className="border-t pt-2 flex justify-between">
                      <span className="font-bold">{t.booking.summary.total}</span>
                      <span className="font-extrabold text-lg" style={{ color: '#c9a227' }}>
                        {totalPrice} SAR
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <Car className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">{t.booking.summary.noCar}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading…</div>}>
      <BookingContent />
    </Suspense>
  );
}
