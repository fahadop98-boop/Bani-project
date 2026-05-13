'use client';

import Link from 'next/link';
import { Users, Fuel, Zap, Settings, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { Car } from '@/lib/types';
import { useApp } from '@/context/AppContext';

interface CarCardProps {
  car: Car;
}

export default function CarCard({ car }: CarCardProps) {
  const { t, language } = useApp();

  const name = language === 'ar' ? car.nameAr : car.name;
  const category = language === 'ar' ? car.categoryAr : car.category;
  const features = language === 'ar' ? car.featuresAr : car.features;

  const fuelLabel: Record<string, string> = {
    petrol: t.car.petrol,
    diesel: t.car.diesel,
    electric: t.car.electric,
    hybrid: t.car.hybrid,
  };

  const FuelIcon = car.fuel === 'electric' ? Zap : Fuel;

  return (
    <div className="car-card-hover bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col">
      {/* Image */}
      <div className="relative h-48 overflow-hidden bg-gray-100">
        {car.image ? (
          <img
            src={car.image}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            {t.car.viewDetails}
          </div>
        )}
        {/* Category badge */}
        <span
          className="absolute top-3 start-3 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
          style={{ backgroundColor: '#1a2744' }}
        >
          {category}
        </span>
        {/* Availability badge */}
        <span
          className={`absolute top-3 end-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
            car.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {car.available
            ? <><CheckCircle className="w-3 h-3" />{t.car.available}</>
            : <><XCircle className="w-3 h-3" />{t.car.unavailable}</>
          }
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="mb-1">
          <h3 className="font-bold text-gray-900 text-lg leading-tight">{name}</h3>
        </div>

        {/* Specs row */}
        <div className="flex flex-wrap gap-3 my-3 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />{car.seats} {t.car.seats}
          </span>
          <span className="flex items-center gap-1">
            <Settings className="w-3.5 h-3.5" />
            {car.transmission === 'automatic' ? t.car.automatic : t.car.manual}
          </span>
          <span className="flex items-center gap-1">
            <FuelIcon className="w-3.5 h-3.5" />{fuelLabel[car.fuel]}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />{car.year}
          </span>
        </div>

        {/* Features */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {features.slice(0, 3).map((f, i) => (
            <span
              key={i}
              className="px-2 py-0.5 rounded-full text-xs border"
              style={{ borderColor: '#c9a227', color: '#c9a227' }}
            >
              {f}
            </span>
          ))}
          {features.length > 3 && (
            <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">
              +{features.length - 3}
            </span>
          )}
        </div>

        {/* Price + CTA */}
        <div className="mt-auto flex items-center justify-between">
          <div>
            <span className="text-2xl font-extrabold" style={{ color: '#1a2744' }}>
              {car.price}
            </span>
            <span className="text-sm text-gray-400 ms-1">SAR {t.car.perDay}</span>
          </div>

          {car.available ? (
            <Link
              href={`/booking?carId=${car.id}`}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#c9a227' }}
            >
              {t.car.bookNow}
            </Link>
          ) : (
            <span className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-400 bg-gray-100 cursor-not-allowed">
              {t.car.unavailable}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
