# WedWish — Multi-Tenant Wedding Gift Registry SaaS Platform

> **"Your Wedding. Your Wishlist. Their Blessings."**

WedWish is a complete, production-ready, multi-tenant Software-as-a-Service (SaaS) application built for the wedding industry. It allows couples to independently sign up, design personalized wedding registry websites with a luxury Indian wedding aesthetic, add wishlist gifts, share unique URLs or printable QR codes with guests, receive atomic gift claims with heartfelt blessings, and manage their wedding through a private couple dashboard.

---

## 🌟 Key Highlights & Architectural Features

- **Strict Multi-Tenant Isolation**: Complete data segregation across couples. Every database query, mutation, and claim is strictly validated against the authenticated session and validated tenant route context.
- **Atomic Gift Claiming & Concurrency Protection**: High-concurrency atomic MongoDB updates (`findOneAndUpdate` with `isClaimed: false`) ensure no gift can ever be double-claimed by different guests.
- **Zero-Compromise Guest Privacy**: Guest contact phone numbers submitted during claims are **strictly private** and stripped from all public projections (`/api/v1/weddings/:slug/gifts`). They are visible solely to the authenticated couple inside their dashboard for gratitude notes.
- **Luxury Aesthetic**: Designed around an opulent Indian wedding palette — Champagne Gold, Ivory, Warm Beige, Deep Emerald, and Royal Burgundy/Maroon, styled with Playfair Display and Plus Jakarta Sans.
- **Printable High-Res QR Invitations**: Printable and downloadable QR cards for wedding invitations, table cards, and digital sharing.
- **SaaS Subscription Billing & Entitlements**: Three configurable tiers (Free ₹0, Premium ₹499, Pro ₹999) with centralized middleware entitlement enforcement (gift limits, CSV exports, analytics, custom branding). Seamless Razorpay and Stripe support.
- **Platform Super Admin Panel**: Dedicated `/platform-admin` suite for managing tenants, suspending/reactivating accounts, viewing MRR/revenue, inspecting payments, and configuring platform settings.
- **Comprehensive Automated Testing**: Full integration test suite covering auth, tenant isolation, atomic claims, guest privacy, plan limits, and billing.

---

## 🏗 Monorepo Architecture

```
/wedwish
├── /client                # React 18 + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── api/           # Axios client with interceptors
│   │   ├── components/    # Reusable UI, Badges, Modals, Navbar, Layouts
│   │   ├── context/       # AuthContext for multi-tenant sessions
│   │   ├── pages/
│   │   │   ├── admin/     # Platform Admin Dashboard
│   │   │   ├── auth/      # Login, Register, Password Reset
│   │   │   ├── dashboard/ # Couple Workspace (Overview, Gifts, Claims, Settings, QR, Analytics, Billing)
│   │   │   ├── legal/     # Terms, Privacy Policy, Contact
│   │   │   ├── marketing/ # Landing Page, Pricing
│   │   │   ├── onboarding/# 5-Step Wedding Setup Wizard
│   │   │   └── public/    # Public Wedding Registry (/w/:slug)
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── /server                # Express.js + Mongoose REST API Backend
│   ├── src/
│   │   ├── config/        # Database, Cloudinary, Razorpay, Email, Env
│   │   ├── controllers/   # Auth, Wedding, Gift, Claim, Dashboard, Billing, Admin, Webhook
│   │   ├── middleware/    # Auth, Tenant isolation, Entitlements, Rate limit, Multer, Error handler
│   │   ├── models/        # User, WeddingTenant, GiftItem, Subscription, Plan, Guest, Payment, etc.
│   │   ├── routes/        # Versioned API routes (/api/v1)
│   │   ├── scripts/       # Database seeding (plans, super admin)
│   │   ├── services/      # JWT tokens, QR generator, Audit logger
│   │   ├── app.js         # Express app configuration
│   │   └── index.js       # Server bootstrap & graceful shutdown
│   ├── tests/             # Automated integration tests (Jest + Supertest)
│   └── package.json
│
├── /shared                # Shared configuration constants & plan limits
├── package.json           # Monorepo root scripts (dev, build, test, seed)
└── README.md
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
- **Database**: MongoDB Atlas via Mongoose (with in-memory MongoDB dev/test fallback)
- **Authentication**: JWT (short-lived access tokens + refresh tokens), HTTP-only cookies, bcryptjs
- **Security**: Helmet, Express Rate Limit, CORS, input sanitization
- **Payments**: Razorpay (Indian payment orders & subscriptions) + Stripe (international)
- **File Uploads**: Multer with local disk storage and Cloudinary support
- **Emails**: Nodemailer with Ethereal development mailer and SMTP support
- **Testing**: Jest, Supertest, mongodb-memory-server

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- Node.js (v18+)
- npm (v9+)

### 2. Clone and Install
```bash
git clone https://github.com/your-username/wedwish.git
cd wedwish

# Install all dependencies across workspaces
npm install
```

### 3. Environment Configuration
Default `.env` files are automatically generated from `.env.example`:

**Server Configuration (`server/.env`)**:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Leave empty for automatic in-memory MongoDB fallback, or specify your MongoDB Atlas URI
MONGODB_URI=

JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
COOKIE_SECRET=your_cookie_secret_key

# Payment Gateways (Optional for local testing; mock payments work out-of-the-box)
RAZORPAY_KEY_ID=rzp_test_placeholder_key
RAZORPAY_KEY_SECRET=rzp_test_placeholder_secret
RAZORPAY_WEBHOOK_SECRET=rzp_webhook_secret_key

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

### 4. Database Seeding
Run the safe seeding script to create default subscription tiers (Free, Premium, Pro) and the platform administrator:
```bash
npm run seed
```

### 5. Start Development Servers
Run both the React frontend and Express backend concurrently:
```bash
npm run dev
```

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api/v1/health

---

## 🧪 Automated Testing

Run the full backend integration test suite:
```bash
npm test
```

Tests include:
- `Authentication`: Registration, login, password hashing, JWT issue.
- `Multi-Tenant Isolation`: Tenant A cannot modify or inspect Tenant B's gifts or claims.
- `Atomic Gift Claiming`: Prevents double-claiming under concurrent requests with code 409.
- `Guest Privacy`: Verifies phone number is scrubbed from public endpoints and visible only in dashboard.
- `Entitlements`: Enforces plan limits (e.g., CSV export blocked on Free, unlocked on Premium).
- `Billing & Verification`: Payment signature verification and instant subscription upgrades.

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
- `POST /api/v1/gifts` — Add a new gift (enforces plan gift limit).
- `PUT /api/v1/gifts/:id` — Update gift details.
- `DELETE /api/v1/gifts/:id` — Remove gift from registry.
- `PATCH /api/v1/gifts/:id/release` — Release claim and restore availability.

### Guest Claims & Blessings (Authenticated)
- `GET /api/v1/claims` — List all claims with private guest phone numbers and blessings.
- `GET /api/v1/claims/export` — Download CSV of all claims (Premium & Pro plans).

### Dashboard & Analytics (Authenticated)
- `GET /api/v1/dashboard/overview` — KPI metrics, recent claims, recent blessings feed.
- `GET /api/v1/dashboard/analytics` — Detailed category breakdowns and claim timelines.
- `GET /api/v1/dashboard/activity` — Audit log of workspace events.

### Subscriptions & Billing (Authenticated)
- `GET /api/v1/billing/plans` — Catalog of active subscription plans.
- `GET /api/v1/billing/subscription` — Tenant's current subscription details.
- `POST /api/v1/billing/checkout` — Create Razorpay order for plan upgrade.
- `POST /api/v1/billing/verify` — Verify signature and activate plan.
- `POST /api/v1/billing/cancel` — Cancel renewal at end of period.
- `GET /api/v1/billing/history` — Payment transactions and invoice history.

### Platform Super Admin (`/api/v1/platform-admin`, requires `platform_admin` role)
- `GET /api/v1/platform-admin/dashboard` — Platform overview, tenant counts, revenue metrics.
- `GET /api/v1/platform-admin/tenants` — List all wedding accounts with status and owner details.
- `PATCH /api/v1/platform-admin/tenants/:id/status` — Suspend or reactivate a tenant.
- `GET /api/v1/platform-admin/subscriptions` — All subscriptions across platform.
- `GET /api/v1/platform-admin/payments` — All payment transactions.
- `PUT /api/v1/platform-admin/plans/:id` — Modify pricing and feature allowances.

---

## 🔒 Security Best Practices Implemented

1. **Strict Multi-Tenancy**: Tenant context is resolved server-side from `req.user._id`. The client cannot spoof tenant ownership.
2. **Zero-Trust Guest Data**: Public queries explicitly exclude `claimedBy.guestPhone`.
3. **NoSQL Injection Defense**: Strict Mongoose schema casting and input validation via Zod.
4. **Rate Limiting**: Tiered limiters on auth attempts (30 reqs/15m) and public gift claiming (20 claims/5m).
5. **Secure Authentication**: Passwords hashed with bcryptjs (salt rounds: 10), short-lived JWTs, and secure SameSite cookies.
6. **Payment Webhook Verification**: Idempotent processing with `PaymentWebhookEvent` and HMAC-SHA256 signature checks.

---

## 🚢 Deployment Guide

### Frontend (Vercel / Netlify)
1. Set the root or build directory to `client`.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set environment variable: `VITE_API_URL=https://api.yourdomain.com/api/v1`

### Backend (Render / Railway / Heroku)
1. Set root directory to `server` or build monorepo.
2. Start command: `npm run start --workspace=server`
3. Set environment variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `CLIENT_URL=https://yourdomain.com`
   - `MONGODB_URI=mongodb+srv://...`
   - `JWT_SECRET=...`
   - `JWT_REFRESH_SECRET=...`
   - `COOKIE_SECRET=...`
   - `RAZORPAY_KEY_ID=...`
   - `RAZORPAY_KEY_SECRET=...`
   - `RAZORPAY_WEBHOOK_SECRET=...`

---

## 📄 License
This project is licensed under the MIT License.
