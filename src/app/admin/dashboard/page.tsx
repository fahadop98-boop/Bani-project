'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Car as CarIcon, ClipboardList, LogOut,
  Plus, Edit2, Trash2, X, Check, Clock, Ban,
  Users, TrendingUp, Menu
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Car, Booking } from '@/lib/types';

type Tab = 'overview' | 'fleet' | 'bookings';

const emptyCarForm = (): Omit<Car, 'id'> => ({
  name: '', nameAr: '', category: '', categoryAr: '',
  price: 100, image: '', transmission: 'automatic', fuel: 'petrol',
  seats: 5, year: new Date().getFullYear(), available: true,
  features: [], featuresAr: [], description: '', descriptionAr: '',
});

export default function AdminDashboardPage() {
  const { t, cars, addCar, updateCar, deleteCar, bookings, updateBookingStatus, adminLogout, isAdminAuthenticated, language, isRTL } = useApp();
  const router = useRouter();

  const [tab, setTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [showCarForm, setShowCarForm] = useState(false);
  const [carForm, setCarForm] = useState<Omit<Car, 'id'>>(emptyCarForm());
  const [carFormErrors, setCarFormErrors] = useState<Record<string, string>>({});
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdminAuthenticated) router.replace('/admin/login');
  }, [isAdminAuthenticated, router]);

  if (!isAdminAuthenticated) return null;

  const handleLogout = () => { adminLogout(); router.replace('/admin/login'); };

  // ── Fleet helpers ──
  const openAddForm = () => {
    setEditingCar(null);
    setCarForm(emptyCarForm());
    setCarFormErrors({});
    setShowCarForm(true);
  };

  const openEditForm = (car: Car) => {
    setEditingCar(car);
    setCarForm({
      name: car.name, nameAr: car.nameAr, category: car.category, categoryAr: car.categoryAr,
      price: car.price, image: car.image, transmission: car.transmission, fuel: car.fuel,
      seats: car.seats, year: car.year, available: car.available,
      features: car.features, featuresAr: car.featuresAr,
      description: car.description, descriptionAr: car.descriptionAr,
    });
    setCarFormErrors({});
    setShowCarForm(true);
  };

  const validateCarForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (!carForm.name.trim()) errs.name = 'Required';
    if (!carForm.nameAr.trim()) errs.nameAr = 'Required';
    if (!carForm.category.trim()) errs.category = 'Required';
    if (!carForm.categoryAr.trim()) errs.categoryAr = 'Required';
    if (carForm.price <= 0) errs.price = 'Must be > 0';
    setCarFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSaveCar = () => {
    if (!validateCarForm()) return;
    if (editingCar) {
      updateCar({ ...carForm, id: editingCar.id });
    } else {
      addCar(carForm);
    }
    setShowCarForm(false);
  };

  const handleDeleteCar = (id: string) => {
    deleteCar(id);
    setDeleteConfirmId(null);
  };

  // ── Stats ──
  const totalCars = cars.length;
  const availableCars = cars.filter(c => c.available).length;
  const totalBookings = bookings.length;
  const pendingBookings = bookings.filter(b => b.status === 'pending').length;

  const statCards = [
    { label: t.admin.dashboard.totalCars, value: totalCars, icon: CarIcon, color: '#1a2744' },
    { label: t.admin.dashboard.availableCars, value: availableCars, icon: Check, color: '#22c55e' },
    { label: t.admin.dashboard.totalBookings, value: totalBookings, icon: ClipboardList, color: '#c9a227' },
    { label: t.admin.dashboard.pendingBookings, value: pendingBookings, icon: Clock, color: '#f97316' },
  ];

  const navItems: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: t.admin.nav.dashboard, icon: LayoutDashboard },
    { id: 'fleet', label: t.admin.nav.fleet, icon: CarIcon },
    { id: 'bookings', label: t.admin.nav.bookings, icon: ClipboardList },
  ];

  const statusStyle: Record<Booking['status'], string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  const statusLabel: Record<Booking['status'], string> = {
    pending: t.admin.bookings.pending,
    confirmed: t.admin.bookings.confirmed,
    cancelled: t.admin.bookings.cancelled,
  };

  const inputCls = (field?: string) =>
    `w-full px-3 py-2 rounded-lg border text-sm ${field && carFormErrors[field] ? 'border-red-400' : 'border-gray-200'}`;

  const Sidebar = () => (
    <div className="flex flex-col h-full" style={{ backgroundColor: '#1a2744' }}>
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#c9a227' }}>
            <CarIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-white">{isRTL ? 'باني' : 'Bani'}</div>
            <div className="text-xs text-gray-400">{t.admin.nav.dashboard}</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => { setTab(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                tab === item.id ? 'text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
              style={tab === item.id ? { backgroundColor: '#c9a227' } : {}}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-red-500/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          {t.admin.nav.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-64 shrink-0 h-full">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="absolute start-0 top-0 h-full w-64">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
              <Menu className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-lg font-bold text-gray-900">
              {navItems.find(n => n.id === tab)?.label}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Users className="w-4 h-4" />
            <span>admin</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">

          {/* ── Overview ── */}
          {tab === 'overview' && (
            <div className="space-y-6">
              {/* Stat cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card, i) => {
                  const Icon = card.icon;
                  return (
                    <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${card.color}15` }}>
                          <Icon className="w-5 h-5" style={{ color: card.color }} />
                        </div>
                        <TrendingUp className="w-4 h-4 text-gray-300" />
                      </div>
                      <div className="text-2xl font-extrabold" style={{ color: card.color }}>{card.value}</div>
                      <div className="text-xs text-gray-500 mt-1">{card.label}</div>
                    </div>
                  );
                })}
              </div>

              {/* Recent bookings */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h2 className="font-bold text-gray-900 mb-4">{t.admin.dashboard.recentBookings}</h2>
                {bookings.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">{t.admin.bookings.noBookings}</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="text-start py-2 px-3 text-gray-500 font-medium">{t.admin.bookings.customer}</th>
                          <th className="text-start py-2 px-3 text-gray-500 font-medium">{t.admin.bookings.car}</th>
                          <th className="text-start py-2 px-3 text-gray-500 font-medium">{t.admin.bookings.total}</th>
                          <th className="text-start py-2 px-3 text-gray-500 font-medium">{t.admin.bookings.status}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.slice(-5).reverse().map(b => (
                          <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50">
                            <td className="py-2.5 px-3 font-medium text-gray-900">{b.customerName}</td>
                            <td className="py-2.5 px-3 text-gray-500">{language === 'ar' ? b.carNameAr : b.carName}</td>
                            <td className="py-2.5 px-3 font-semibold">{b.totalPrice} SAR</td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusStyle[b.status]}`}>
                                {statusLabel[b.status]}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Fleet ── */}
          {tab === 'fleet' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-gray-900">{t.admin.fleet.title}</h2>
                <button
                  onClick={openAddForm}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white"
                  style={{ backgroundColor: '#c9a227' }}
                >
                  <Plus className="w-4 h-4" />{t.admin.fleet.addCar}
                </button>
              </div>

              {/* Car list */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {cars.map(car => (
                  <div key={car.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                    {car.image && (
                      <img src={car.image} alt={car.name} className="w-full h-40 object-cover" />
                    )}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="font-bold text-gray-900 text-sm">{car.name}</div>
                          <div className="text-xs text-gray-400">{car.nameAr}</div>
                        </div>
                        <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${car.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                          {car.available ? t.admin.fleet.available : t.admin.bookings.cancelled}
                        </span>
                      </div>
                      <div className="text-sm font-bold mb-3" style={{ color: '#c9a227' }}>{car.price} SAR/day</div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditForm(car)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg border text-xs font-medium"
                          style={{ borderColor: '#1a2744', color: '#1a2744' }}
                        >
                          <Edit2 className="w-3 h-3" />{t.admin.fleet.edit}
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(car.id)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg border text-xs font-medium border-red-200 text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="w-3 h-3" />{t.admin.fleet.delete}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Bookings ── */}
          {tab === 'bookings' && (
            <div>
              <h2 className="font-bold text-gray-900 mb-4">{t.admin.bookings.title}</h2>
              {bookings.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                  <ClipboardList className="w-12 h-12 mx-auto mb-3 text-gray-200" />
                  <p className="text-gray-400">{t.admin.bookings.noBookings}</p>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead style={{ backgroundColor: '#1a2744' }}>
                        <tr>
                          {[t.admin.bookings.customer, t.admin.bookings.car, t.admin.bookings.dates, t.admin.bookings.location, t.admin.bookings.total, t.admin.bookings.status, t.admin.bookings.actions].map(h => (
                            <th key={h} className="text-start py-3 px-4 text-white/80 font-medium text-xs whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[...bookings].reverse().map(b => (
                          <tr key={b.id} className="border-b border-gray-50 hover:bg-gray-50">
                            <td className="py-3 px-4">
                              <div className="font-medium text-gray-900">{b.customerName}</div>
                              <div className="text-xs text-gray-400">{b.customerEmail}</div>
                              <div className="text-xs text-gray-400" dir="ltr">{b.customerPhone}</div>
                            </td>
                            <td className="py-3 px-4 text-gray-700 whitespace-nowrap">
                              {language === 'ar' ? b.carNameAr : b.carName}
                            </td>
                            <td className="py-3 px-4 text-gray-500 text-xs whitespace-nowrap">
                              <div dir="ltr">{b.pickupDate}</div>
                              <div dir="ltr">{b.returnDate}</div>
                              <div className="text-gray-400">{b.totalDays} {t.admin.bookings.days}</div>
                            </td>
                            <td className="py-3 px-4 text-gray-500 text-xs max-w-28 truncate">{b.pickupLocation}</td>
                            <td className="py-3 px-4 font-bold whitespace-nowrap" style={{ color: '#c9a227' }}>
                              {b.totalPrice} SAR
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusStyle[b.status]}`}>
                                {statusLabel[b.status]}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex gap-1.5">
                                {b.status !== 'confirmed' && (
                                  <button
                                    onClick={() => updateBookingStatus(b.id, 'confirmed')}
                                    className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100"
                                    title={t.admin.bookings.confirm}
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {b.status !== 'cancelled' && (
                                  <button
                                    onClick={() => updateBookingStatus(b.id, 'cancelled')}
                                    className="p-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100"
                                    title={t.admin.bookings.cancel}
                                  >
                                    <Ban className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── Car Form Modal ── */}
      {showCarForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
              <h2 className="font-bold text-gray-900">
                {editingCar ? t.admin.fleet.editCar : t.admin.fleet.addCar}
              </h2>
              <button onClick={() => setShowCarForm(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Names */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.name}</label>
                  <input value={carForm.name} onChange={e => setCarForm(f => ({ ...f, name: e.target.value }))} className={inputCls('name')} />
                  {carFormErrors.name && <p className="text-xs text-red-500 mt-0.5">{carFormErrors.name}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.nameAr}</label>
                  <input value={carForm.nameAr} onChange={e => setCarForm(f => ({ ...f, nameAr: e.target.value }))} className={inputCls('nameAr')} dir="rtl" />
                  {carFormErrors.nameAr && <p className="text-xs text-red-500 mt-0.5">{carFormErrors.nameAr}</p>}
                </div>
              </div>

              {/* Categories */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.category}</label>
                  <input value={carForm.category} onChange={e => setCarForm(f => ({ ...f, category: e.target.value }))} className={inputCls('category')} placeholder="Sedan, SUV, Luxury…" />
                  {carFormErrors.category && <p className="text-xs text-red-500 mt-0.5">{carFormErrors.category}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.categoryAr}</label>
                  <input value={carForm.categoryAr} onChange={e => setCarForm(f => ({ ...f, categoryAr: e.target.value }))} className={inputCls('categoryAr')} dir="rtl" placeholder="سيدان، دفع رباعي…" />
                  {carFormErrors.categoryAr && <p className="text-xs text-red-500 mt-0.5">{carFormErrors.categoryAr}</p>}
                </div>
              </div>

              {/* Price, Year, Seats */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.price}</label>
                  <input type="number" min={1} value={carForm.price} onChange={e => setCarForm(f => ({ ...f, price: Number(e.target.value) }))} className={inputCls('price')} />
                  {carFormErrors.price && <p className="text-xs text-red-500 mt-0.5">{carFormErrors.price}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.year}</label>
                  <input type="number" min={2000} max={2030} value={carForm.year} onChange={e => setCarForm(f => ({ ...f, year: Number(e.target.value) }))} className={inputCls()} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.seats}</label>
                  <input type="number" min={2} max={12} value={carForm.seats} onChange={e => setCarForm(f => ({ ...f, seats: Number(e.target.value) }))} className={inputCls()} />
                </div>
              </div>

              {/* Transmission & Fuel */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.transmission}</label>
                  <select value={carForm.transmission} onChange={e => setCarForm(f => ({ ...f, transmission: e.target.value as Car['transmission'] }))} className={inputCls()}>
                    <option value="automatic">{t.catalog.filters.automatic}</option>
                    <option value="manual">{t.catalog.filters.manual}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.fuel}</label>
                  <select value={carForm.fuel} onChange={e => setCarForm(f => ({ ...f, fuel: e.target.value as Car['fuel'] }))} className={inputCls()}>
                    <option value="petrol">{t.catalog.filters.petrol}</option>
                    <option value="diesel">{t.catalog.filters.diesel}</option>
                    <option value="electric">{t.catalog.filters.electric}</option>
                    <option value="hybrid">{t.catalog.filters.hybrid}</option>
                  </select>
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.imageUrl}</label>
                <input value={carForm.image} onChange={e => setCarForm(f => ({ ...f, image: e.target.value }))} className={inputCls()} placeholder="https://…" dir="ltr" />
                {carForm.image && (
                  <img src={carForm.image} alt="Preview" className="mt-2 h-24 w-full object-cover rounded-lg" onError={e => (e.currentTarget.style.display = 'none')} />
                )}
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.description}</label>
                  <textarea rows={2} value={carForm.description} onChange={e => setCarForm(f => ({ ...f, description: e.target.value }))} className={`${inputCls()} resize-none`} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.descriptionAr}</label>
                  <textarea rows={2} value={carForm.descriptionAr} onChange={e => setCarForm(f => ({ ...f, descriptionAr: e.target.value }))} className={`${inputCls()} resize-none`} dir="rtl" />
                </div>
              </div>

              {/* Features */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.features}</label>
                  <input
                    value={carForm.features.join(', ')}
                    onChange={e => setCarForm(f => ({ ...f, features: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
                    className={inputCls()}
                    placeholder="Bluetooth, GPS, …"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">{t.admin.fleet.featuresAr}</label>
                  <input
                    value={carForm.featuresAr.join(', ')}
                    onChange={e => setCarForm(f => ({ ...f, featuresAr: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
                    className={inputCls()}
                    dir="rtl"
                    placeholder="بلوتوث، ملاحة، …"
                  />
                </div>
              </div>

              {/* Availability toggle */}
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setCarForm(f => ({ ...f, available: !f.available }))}
                  className={`relative w-11 h-6 rounded-full transition-colors ${carForm.available ? 'bg-green-500' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${carForm.available ? 'start-5' : 'start-0.5'}`} />
                </div>
                <span className="text-sm font-medium text-gray-700">{t.admin.fleet.available}</span>
              </label>
            </div>

            <div className="flex gap-3 p-6 border-t sticky bottom-0 bg-white">
              <button
                onClick={handleSaveCar}
                className="flex-1 py-2.5 rounded-xl font-semibold text-white"
                style={{ backgroundColor: '#c9a227' }}
              >
                {t.admin.fleet.save}
              </button>
              <button
                onClick={() => setShowCarForm(false)}
                className="px-6 py-2.5 rounded-xl font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                {t.admin.fleet.cancel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-red-500" />
            </div>
            <h3 className="font-bold text-gray-900 mb-4">{t.admin.fleet.confirmDelete}</h3>
            <div className="flex gap-3">
              <button
                onClick={() => handleDeleteCar(deleteConfirmId)}
                className="flex-1 py-2.5 rounded-xl font-semibold text-white bg-red-500"
              >
                {t.admin.fleet.delete}
              </button>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 rounded-xl font-semibold border border-gray-200 text-gray-600"
              >
                {t.admin.fleet.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
