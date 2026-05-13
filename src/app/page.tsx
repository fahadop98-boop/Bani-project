'use client';

import Link from 'next/link';
import { ArrowRight, Star, Shield, Clock, Tag, Ban, CheckCircle, ChevronRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CarCard from '@/components/CarCard';

const iconMap = [Star, Clock, Tag, CheckCircle, Ban, Shield];

export default function HomePage() {
  const { t, cars, isRTL } = useApp();

  const featuredCars = cars.filter(c => c.available).slice(0, 3);

  const stats = [
    { value: '200+', label: t.hero.stats.cars },
    { value: '15K+', label: t.hero.stats.customers },
    { value: '10+', label: t.hero.stats.years },
    { value: '25+', label: t.hero.stats.cities },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* ─── Hero ─── */}
      <section className="hero-gradient text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 start-10 w-72 h-72 rounded-full border-2 border-white" />
          <div className="absolute bottom-10 end-10 w-48 h-48 rounded-full border border-white" />
          <div className="absolute top-1/2 start-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-white" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl">
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium mb-6 pulse-gold"
              style={{ backgroundColor: 'rgba(201,162,39,0.15)', color: '#c9a227', border: '1px solid rgba(201,162,39,0.3)' }}
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              {t.hero.badge}
            </span>

            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
              {t.hero.title}{' '}
              <span style={{ color: '#c9a227' }}>{t.hero.titleHighlight}</span>{' '}
              {t.hero.titleSuffix}
            </h1>

            <p className="text-lg text-gray-300 mb-8 leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: '#c9a227' }}
              >
                {t.hero.ctaCatalog}
                <ChevronRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </Link>
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold border border-white/30 hover:bg-white/10 transition-colors"
              >
                {t.hero.ctaBook}
                <ArrowRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
              </Link>
            </div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative border-t border-white/10" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-extrabold" style={{ color: '#c9a227' }}>{s.value}</div>
                <div className="text-sm text-gray-300 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why Choose Us ─── */}
      <section className="py-20" style={{ backgroundColor: '#f8f9fa' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-sm font-semibold uppercase tracking-widest" style={{ color: '#c9a227' }}>
              {t.why.sectionLabel}
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold mt-2" style={{ color: '#1a2744' }}>
              {t.why.title}
            </h2>
            <p className="text-gray-500 mt-4 max-w-2xl mx-auto">{t.why.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.why.features.map((feature, i) => {
              const Icon = iconMap[i];
              return (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: 'rgba(201,162,39,0.1)' }}
                  >
                    <Icon className="w-6 h-6" style={{ color: '#c9a227' }} />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Featured Cars ─── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12">
            <div>
              <span className="text-sm font-semibold uppercase tracking-widest" style={{ color: '#c9a227' }}>
                {t.featured.sectionLabel}
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold mt-2" style={{ color: '#1a2744' }}>
                {t.featured.title}
              </h2>
              <p className="text-gray-500 mt-2">{t.featured.subtitle}</p>
            </div>
            <Link
              href="/catalog"
              className="hidden md:inline-flex items-center gap-1 text-sm font-semibold transition-colors hover:underline"
              style={{ color: '#c9a227' }}
            >
              {t.featured.viewAll}
              <ChevronRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCars.map(car => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>

          <div className="mt-8 text-center md:hidden">
            <Link
              href="/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white"
              style={{ backgroundColor: '#1a2744' }}
            >
              {t.featured.viewAll}
              <ChevronRight className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ─── */}
      <section className="hero-gradient py-16">
        <div className="max-w-3xl mx-auto px-4 text-center text-white">
          <h2 className="text-3xl font-extrabold mb-4">
            {isRTL ? 'جاهز للانطلاق؟' : 'Ready to Hit the Road?'}
          </h2>
          <p className="text-gray-300 mb-8">
            {isRTL
              ? 'احجز سيارتك المثالية الآن واستمتع بتجربة قيادة لا تُنسى.'
              : 'Book your perfect car today and enjoy an unforgettable driving experience.'}
          </p>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl font-bold transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#c9a227', color: '#1a2744' }}
          >
            {t.nav.booking}
            <ArrowRight className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
