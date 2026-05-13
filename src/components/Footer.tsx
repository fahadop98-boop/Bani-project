'use client';

import Link from 'next/link';
import { Phone, Mail, MapPin, Car } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function Footer() {
  const { t, isRTL } = useApp();

  return (
    <footer style={{ backgroundColor: '#1a2744' }} className="text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#c9a227' }}>
                <Car className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-lg">{isRTL ? 'باني' : 'Bani'}</div>
                <div className="text-xs text-gray-400">{t.nav.tagline}</div>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">{t.footer.tagline}</p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-semibold mb-4" style={{ color: '#c9a227' }}>{t.footer.links}</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/" className="hover:text-white transition-colors">{t.nav.home}</Link></li>
              <li><Link href="/catalog" className="hover:text-white transition-colors">{t.nav.catalog}</Link></li>
              <li><Link href="/booking" className="hover:text-white transition-colors">{t.nav.booking}</Link></li>
              <li><Link href="/admin/login" className="hover:text-white transition-colors">{t.nav.admin}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold mb-4" style={{ color: '#c9a227' }}>{t.footer.contact}</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" style={{ color: '#c9a227' }} />
                <span dir="ltr">{t.footer.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" style={{ color: '#c9a227' }} />
                <span>{t.footer.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 shrink-0" style={{ color: '#c9a227' }} />
                <span>{t.footer.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} {isRTL ? 'باني' : 'Bani'}. {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}
