'use client';

import { useState, useMemo } from 'react';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CarCard from '@/components/CarCard';

interface Filters {
  category: string;
  transmission: string;
  fuel: string;
  maxPrice: number;
  availability: string;
  search: string;
}

type SortKey = 'priceAsc' | 'priceDesc' | 'nameAsc' | 'newest';

export default function CatalogPage() {
  const { t, cars, language } = useApp();

  const maxPriceInFleet = Math.max(...cars.map(c => c.price), 1000);

  const [filters, setFilters] = useState<Filters>({
    category: '',
    transmission: '',
    fuel: '',
    maxPrice: maxPriceInFleet,
    availability: '',
    search: '',
  });
  const [sort, setSort] = useState<SortKey>('priceAsc');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set<string>();
    cars.forEach(c => cats.add(language === 'ar' ? c.categoryAr : c.category));
    return Array.from(cats);
  }, [cars, language]);

  const filtered = useMemo(() => {
    let result = [...cars];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.nameAr.includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.categoryAr.includes(q)
      );
    }

    if (filters.category) {
      result = result.filter(c =>
        (language === 'ar' ? c.categoryAr : c.category) === filters.category
      );
    }

    if (filters.transmission) {
      result = result.filter(c => c.transmission === filters.transmission);
    }

    if (filters.fuel) {
      result = result.filter(c => c.fuel === filters.fuel);
    }

    result = result.filter(c => c.price <= filters.maxPrice);

    if (filters.availability === 'available') {
      result = result.filter(c => c.available);
    } else if (filters.availability === 'unavailable') {
      result = result.filter(c => !c.available);
    }

    switch (sort) {
      case 'priceAsc': result.sort((a, b) => a.price - b.price); break;
      case 'priceDesc': result.sort((a, b) => b.price - a.price); break;
      case 'nameAsc':
        result.sort((a, b) => (language === 'ar' ? a.nameAr.localeCompare(b.nameAr, 'ar') : a.name.localeCompare(b.name)));
        break;
      case 'newest': result.sort((a, b) => b.year - a.year); break;
    }

    return result;
  }, [cars, filters, sort, language]);

  const resetFilters = () => {
    setFilters({ category: '', transmission: '', fuel: '', maxPrice: maxPriceInFleet, availability: '', search: '' });
  };

  const hasActiveFilters = filters.category || filters.transmission || filters.fuel ||
    filters.availability || filters.maxPrice < maxPriceInFleet || filters.search;

  const FilterPanel = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-gray-900">{t.catalog.filters.title}</h2>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-xs font-medium flex items-center gap-1"
            style={{ color: '#c9a227' }}
          >
            <X className="w-3 h-3" />{t.catalog.filters.reset}
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.catalog.filters.category}</label>
        <select
          value={filters.category}
          onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"
        >
          <option value="">{t.catalog.filters.allCategories}</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>

      {/* Transmission */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.catalog.filters.transmission}</label>
        <div className="flex gap-2">
          {['', 'automatic', 'manual'].map(val => (
            <button
              key={val}
              onClick={() => setFilters(f => ({ ...f, transmission: val }))}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                filters.transmission === val
                  ? 'text-white border-transparent'
                  : 'text-gray-600 border-gray-200 hover:border-gray-300'
              }`}
              style={filters.transmission === val ? { backgroundColor: '#1a2744' } : {}}
            >
              {val === '' ? t.catalog.filters.allTransmissions
                : val === 'automatic' ? t.catalog.filters.automatic
                : t.catalog.filters.manual}
            </button>
          ))}
        </div>
      </div>

      {/* Fuel */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.catalog.filters.fuel}</label>
        <select
          value={filters.fuel}
          onChange={e => setFilters(f => ({ ...f, fuel: e.target.value }))}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"
        >
          <option value="">{t.catalog.filters.allFuels}</option>
          <option value="petrol">{t.catalog.filters.petrol}</option>
          <option value="diesel">{t.catalog.filters.diesel}</option>
          <option value="electric">{t.catalog.filters.electric}</option>
          <option value="hybrid">{t.catalog.filters.hybrid}</option>
        </select>
      </div>

      {/* Max Price */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          {t.catalog.filters.priceRange}: <span style={{ color: '#c9a227' }}>{filters.maxPrice} SAR</span>
        </label>
        <input
          type="range"
          min={50}
          max={maxPriceInFleet}
          step={50}
          value={filters.maxPrice}
          onChange={e => setFilters(f => ({ ...f, maxPrice: Number(e.target.value) }))}
          className="w-full accent-yellow-600"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>50</span><span>{maxPriceInFleet}</span>
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.catalog.filters.availability}</label>
        <select
          value={filters.availability}
          onChange={e => setFilters(f => ({ ...f, availability: e.target.value }))}
          className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white"
        >
          <option value="">{t.catalog.filters.allAvailability}</option>
          <option value="available">{t.catalog.filters.available}</option>
          <option value="unavailable">{t.catalog.filters.unavailable}</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Page header */}
      <div className="hero-gradient text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-2">{t.catalog.title}</h1>
          <p className="text-gray-300">{t.catalog.subtitle}</p>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex gap-8">

          {/* Sidebar filters (desktop) */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <FilterPanel />
            </div>
          </aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                {/* Mobile filter button */}
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium"
                  style={{ borderColor: '#1a2744', color: '#1a2744' }}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  {t.catalog.filters.title}
                  {hasActiveFilters && (
                    <span className="w-5 h-5 rounded-full text-xs text-white flex items-center justify-center" style={{ backgroundColor: '#c9a227' }}>!</span>
                  )}
                </button>

                {/* Search */}
                <div className="relative">
                  <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={language === 'ar' ? 'ابحث...' : 'Search...'}
                    value={filters.search}
                    onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
                    className="ps-9 pe-4 py-2 rounded-xl border border-gray-200 text-sm w-48 focus:w-64 transition-all"
                  />
                </div>

                <span className="text-sm text-gray-500">{filtered.length} {language === 'ar' ? 'سيارة' : 'cars'}</span>
              </div>

              {/* Sort */}
              <select
                value={sort}
                onChange={e => setSort(e.target.value as SortKey)}
                className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white"
              >
                <option value="priceAsc">{t.catalog.filters.sortOptions.priceAsc}</option>
                <option value="priceDesc">{t.catalog.filters.sortOptions.priceDesc}</option>
                <option value="nameAsc">{t.catalog.filters.sortOptions.nameAsc}</option>
                <option value="newest">{t.catalog.filters.sortOptions.newest}</option>
              </select>
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-400 text-lg mb-4">{t.catalog.noResults}</p>
                <button onClick={resetFilters} className="text-sm font-semibold underline" style={{ color: '#c9a227' }}>
                  {t.catalog.resetFilters}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map(car => <CarCard key={car.id} car={car} />)}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute end-0 top-0 h-full w-80 bg-white shadow-xl overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold text-gray-900">{t.catalog.filters.title}</h2>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <FilterPanel />
            <button
              onClick={() => setSidebarOpen(false)}
              className="mt-6 w-full py-3 rounded-xl text-white font-semibold"
              style={{ backgroundColor: '#1a2744' }}
            >
              {language === 'ar' ? 'تطبيق الفلاتر' : 'Apply Filters'}
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
