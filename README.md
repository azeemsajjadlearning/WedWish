# WedWish — 100% Free Multi-Tenant Wedding Gift Registry Platform

> **"Your Wedding. Your Wishlist. Their Blessings."**

WedWish is a complete, production-ready, multi-tenant application built for weddings. It is **100% Free** for couples and guests — with zero subscriptions, zero payment gateway fees, and zero paywalls.

Every couple can independently sign up, design personalized wedding registry websites with a luxury Indian wedding aesthetic, add wishlist gifts, share unique URLs or printable QR codes with guests, receive atomic gift claims with heartfelt blessings, and manage their wedding through a private dashboard.

---

## 🌟 Key Highlights & Architectural Features

- **100% Free Forever**: All features (unlimited gifts, CSV exports, analytics, custom branding, and printable QR invitations) are fully unlocked for all couples. No payment gateways, no credit cards required.
- **Strict Multi-Tenant Isolation**: Complete data segregation across couples. Every database query, mutation, and claim is strictly validated against the authenticated session and validated tenant route context.
- **Atomic Gift Claiming & Concurrency Protection**: High-concurrency atomic MongoDB updates (`findOneAndUpdate` with `isClaimed: false`) ensure no gift can ever be double-claimed by different guests.
- **Zero-Compromise Guest Privacy**: Guest contact phone numbers submitted during claims are **strictly private** and stripped from all public projections (`/api/v1/weddings/:slug/gifts`). They are visible solely to the authenticated couple inside their dashboard for gratitude notes.
- **Luxury Aesthetic**: Designed around an opulent Indian wedding palette — Champagne Gold, Ivory, Warm Beige, Deep Emerald, and Royal Burgundy/Maroon, styled with Playfair Display and Plus Jakarta Sans.
- **Printable High-Res QR Invitations**: Printable and downloadable QR cards for wedding invitations, table cards, and digital sharing.
- **Free CSV Claim Exports**: Download a formatted spreadsheet of all claimed gifts, guest names, phone numbers, and blessings with one click.
- **Platform Super Admin Panel**: Dedicated `/platform-admin` suite for managing tenants, suspending/reactivating accounts, viewing gift and claim statistics, and configuring platform settings.
- **Comprehensive Automated Testing**: Full integration test suite covering auth, tenant isolation, atomic claims, guest privacy, and free entitlements.

---

## 🏗 Monorepo Architecture

```
/WedWish
├── /client                # React 18 + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── api/           # Axios client with interceptors
│   │   ├── components/    # Reusable UI, Badges, Modals, Navbar, Layouts
│   │   ├── context/       # AuthContext for multi-tenant sessions
│   │   ├── pages/
│   │   │   ├── admin/     # Platform Admin Dashboard
│   │   │   ├── auth/      # Login, Register, Password Reset
│   │   │   ├── dashboard/ # Couple Workspace (Overview, Gifts, Claims, Settings, QR, Analytics, Account)
│   │   │   ├── legal/     # Terms, Privacy Policy, Contact
│   │   │   ├── marketing/ # Landing Page
│   │   │   ├── onboarding/# 5-Step Wedding Setup Wizard
│   │   │   └── public/    # Public Wedding Registry (/w/:slug)
│   │   ├── App.jsx        # Route definitions & guards
│   │   └── index.css      # Luxury theme & print stylesheet
│   └── vite.config.js     # Dev server proxy & production build
│
├── /server                # Express.js + Mongoose REST API Backend
│   ├── src/
│   │   ├── config/        # Database, Cloudinary, Email, Env
│   │   ├── controllers/   # Auth, Wedding, Gift, Claim, Dashboard, Admin
│   │   ├── middleware/    # Auth (JWT), Tenant isolation, Entitlements, Rate Limiter, Multer
│   │   ├── models/        # User, WeddingTenant, GiftItem, Plan, Guest, PlatformSettings, ActivityLog
│   │   ├── routes/        # Versioned API routes (/api/v1)
│   │   ├── scripts/seed.js# Safe database seeding (free plan, platform admin)
│   │   ├── services/      # Token service, QR service, Audit logger
│   │   ├── app.js         # Security headers, CORS, body parsers, cookie parser
│   │   └── index.js       # Express bootstrap & graceful shutdown
│   └── tests/api.test.js  # Automated integration tests (Jest + Supertest)
│
├── /shared                # Shared constants & configurations
├── package.json           # Monorepo root scripts (dev, build, test, seed)
└── README.md              # Documentation & Deployment Guide
```

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS with custom Indian luxury design tokens
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios with credentials and interceptors
- **Icons**: Lucide React
- **Notifications**: Sonner
- **Charts**: Recharts (bar charts, area breakdowns)
- **QR Generation**: `qrcode.react` (SVG & Canvas rendering)

### Backend
- **Runtime**: Node.js & Express.js
- **Database**: MongoDB Atlas via Mongoose (with automated in-memory MongoDB dev/test fallback)
- **Authentication**: JWT (short-lived access tokens + refresh tokens), HTTP-only cookies, bcryptjs
- **Security**: Helmet, Express Rate Limit, CORS, input sanitization
- **Images**: Direct image URLs with curated presets and instant preview (no storage dependencies)
- **Emails**: Nodemailer with Gmail service integration
- **Testing**: Jest, Supertest, mongodb-memory-server

---

## 🚀 Quick Start & Installation

### 1. Clone and Install
```bash
git clone https://github.com/your-username/wedwish.git
cd wedwish

# Install all dependencies across workspaces
npm install
```

### 2. Environment Configuration
Default `.env` files are automatically generated:

**Server Configuration (`server/.env`)**:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Leave empty for automatic in-memory MongoDB fallback, or specify your MongoDB Atlas URI
MONGODB_URI=

JWT_SECRET=wedwish_super_secret_jwt_access_key_2026_production_grade
JWT_REFRESH_SECRET=wedwish_super_secret_jwt_refresh_key_2026_production_grade
COOKIE_SECRET=wedwish_cookie_signing_secret_hash_987654321

# Gmail Service
EMAIL_FROM=wahwahproductionhouse@gmail.com
EMAIL_PASSWORD=kngj ylri yipl nwyn

# Admin Setup
ADMIN_NAME="WedWish Platform Admin"
ADMIN_EMAIL=admin@wedwish.com
ADMIN_PASSWORD=AdminPass@123456
ADMIN_PHONE=+919876543210
```

**Client Configuration (`client/.env`)**:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Database Seeding
```bash
npm run seed
```

### 4. Start Development Servers
Run both frontend and backend concurrently:
```bash
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api/v1/health

---

## 🧪 Automated Testing

Run the integration test suite:
```bash
npm test
```

Tests include:
- `Authentication`: Registration, login, password hashing, JWT issue.
- `Multi-Tenant Isolation`: Tenant A cannot modify or inspect Tenant B's gifts or claims.
- `Atomic Gift Claiming`: Prevents double-claiming under concurrent requests with code 409.
- `Guest Privacy`: Verifies phone number is scrubbed from public endpoints and visible only in dashboard.
- `Free CSV Exports`: Verifies all couples can download their CSV guest claims list without any paywall.
- `Free Analytics`: Verifies analytics are available for all couples.

---

## 📋 REST API Reference

All endpoints are versioned under `/api/v1`.

### Public Registry Endpoints
- `GET /api/v1/weddings/:slug` — Fetch public wedding details and increment view count.
- `GET /api/v1/weddings/:slug/gifts` — Fetch public gifts (Guest phone numbers excluded).
- `POST /api/v1/weddings/:slug/gifts/:giftId/claim` — Atomically claim gift with guest name, phone, and blessing.

### Authentication Endpoints
- `POST /api/v1/auth/register` — Register a new couple account.
- `POST /api/v1/auth/login` — Sign in and issue JWT tokens/cookie.
- `POST /api/v1/auth/logout` — Clear session cookies.
- `POST /api/v1/auth/forgot-password` — Send password reset link.
- `POST /api/v1/auth/reset-password` — Reset password using token.
- `GET /api/v1/auth/me` — Fetch current user profile & tenant status.

### Wedding Tenant Endpoints (Authenticated)
- `POST /api/v1/weddings/onboarding` — Complete 5-step onboarding and create wedding tenant.
- `GET /api/v1/weddings/me` — Get authenticated couple's wedding workspace.
- `PUT /api/v1/weddings/me` — Update couple details, venue, theme, custom slug.
- `PUT /api/v1/weddings/me/publish` — Toggle public visibility.
- `POST /api/v1/weddings/upload-cover` — Upload wedding cover photograph.

### Gift Management (Authenticated)
- `GET /api/v1/gifts` — List all gifts in tenant's registry.
- `POST /api/v1/gifts` — Add a new gift to registry.
- `PUT /api/v1/gifts/:id` — Update gift details.
- `DELETE /api/v1/gifts/:id` — Remove gift from registry.
- `PATCH /api/v1/gifts/:id/release` — Release claim and restore availability.

### Guest Claims & Blessings (Authenticated)
- `GET /api/v1/claims` — List all claims with private guest phone numbers and blessings.
- `GET /api/v1/claims/export` — Download CSV of all claims (free for all couples).

### Dashboard & Analytics (Authenticated)
- `GET /api/v1/dashboard/overview` — KPI metrics, recent claims, recent blessings feed.
- `GET /api/v1/dashboard/analytics` — Category breakdowns, claim timelines, and views.
- `GET /api/v1/dashboard/activity` — Audit log of workspace events.

### Platform Super Admin (`/api/v1/platform-admin`, requires `platform_admin` role)
- `GET /api/v1/platform-admin/dashboard` — Platform overview, tenant counts, gift and claim metrics.
- `GET /api/v1/platform-admin/tenants` — List all wedding accounts with status and owner details.
- `PATCH /api/v1/platform-admin/tenants/:id/status` — Suspend or reactivate a tenant.
- `GET /api/v1/platform-admin/settings` — View platform configuration.
- `PUT /api/v1/platform-admin/settings` — Update platform configuration.

---

## 📄 License
This project is licensed under the MIT License.
