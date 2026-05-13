# Bani — باني | Premium Car Rental Website

A bilingual (Arabic / English) full-stack car rental web application built with **Next.js 16**, **Tailwind CSS 4**, and **React 19**.

---

## Features

| Area | Details |
|---|---|
| **Bilingual UI** | Full English (LTR) ↔ Arabic (RTL) switching with one click |
| **Responsive** | Mobile, Tablet (iPad), and Desktop layouts |
| **Home Page** | Hero, Why Choose Us, Featured Cars, CTA sections |
| **Car Catalog** | Filter by category, transmission, fuel type, price, availability; search; sort |
| **Booking Form** | Car selection, customer details, date picker, price summary, validation |
| **Admin Dashboard** | Fleet management (Add / Edit / Delete cars), Booking status management |
| **Data Persistence** | localStorage — works 100% client-side, no backend required |

---

## Admin Credentials

| Field | Value |
|---|---|
| URL | `/admin/login` |
| Username | `admin` |
| Password | `admin123` |

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
# http://localhost:3000
```

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home page
│   ├── catalog/page.tsx      # Car catalog with filters
│   ├── booking/page.tsx      # Booking form
│   └── admin/
│       ├── login/page.tsx    # Admin login
│       └── dashboard/page.tsx # Admin dashboard
├── components/
│   ├── Navbar.tsx
│   ├── Footer.tsx
│   └── CarCard.tsx
├── context/
│   └── AppContext.tsx        # Global state (language, cars, bookings, auth)
└── lib/
    ├── types.ts              # TypeScript interfaces
    ├── seedData.ts           # Initial car data
    └── translations.ts       # EN / AR strings
```

---

## Deployment to Vercel (Recommended)

1. Push this repository to GitHub.
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your repository.
3. Leave all settings as default (Vercel auto-detects Next.js).
4. Click **Deploy**.
5. Your live URL will be ready in ~2 minutes.

> **Note:** Data is stored in the browser's `localStorage`. Each user sees their own session data. For a production multi-user setup, replace the localStorage calls in `AppContext.tsx` with API calls to a database (e.g. Supabase, PlanetScale).

---

## Deployment to Netlify

1. Push to GitHub.
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import an existing project**.
3. Set build command: `npm run build`
4. Set publish directory: `.next`
5. Add environment variable: *(none required)*
6. Click **Deploy site**.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS 4
- **Language:** TypeScript
- **Icons:** Lucide React
- **State:** React Context + localStorage
