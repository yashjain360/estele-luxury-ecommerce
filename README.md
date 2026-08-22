# Estele — Luxury Fashion Jewellery E-Commerce & ERP Suite

A high-performance full-stack jewelry e-commerce platform and executive ERP command center recreating [Estele.co](https://estele.co/) (trusted Indian luxury jewelry brand since 1989).

---

## 💎 Features

### 🛍️ Customer Storefront
- **Pixel-Perfect Luxury Aesthetic**: Styled with Plus Jakarta Sans, Playfair Display serif typography, 24Kt Gold & Rhodium accents, and pink signature ribbons matching estele.co.
- **Curated Catalog (150+ Authentic Items)**: Hasli sets, Sitara solitaires, Austrian crystal blooms, bridal chokers, jhumkas, bracelets, and spiritual idols.
- **Faceted Discovery**: Multi-faceted filter sidebar (Category, Price slider, 24Kt Gold/Rose Gold/Rhodium Plating, Occasion, In-stock toggle) and instant sorting.
- **Dual-Angle Hover Previews**: Smooth image transition to secondary angle on product cards with instant discount badges.
- **Interactive PDP**: High-resolution zoom gallery, savings calculation, pincode delivery estimator, detailed specifications accordion, and verified customer reviews.
- **Slide-Out Cart Drawer**: Free delivery unlock meter (threshold: ₹1,499), coupon applicator (`ESTELE20`, `RAKHI50`, `PREPAID5`), and gift notes.
- **Checkout & Multi-Payment**:
  - Instant UPI QR Code simulation with instant discount.
  - Razorpay card/netbanking flow.
  - Cash on Delivery (COD).
- **Interactive Store Locator**: Directory of all 45 physical Estele retail stores across Indian metro cities with filters and Google Maps navigation.
- **Authentication & Security**:
  - Google OAuth 2.0 1-Click Login.
  - Email/Password authentication with token-based sessions.
  - Forgot password flow with automated SMTP email transport.

---

### 👑 Executive Admin & ERP Suite
- **Executive Command Center**: Real-time KPI revenue metrics, today's sales velocity, orders distribution, and low-stock indicators.
- **Product Catalog ERP**: Complete CRUD management with image galleries, auto-generated SKU identifiers, category assignments, and material specifications.
- **Warehouse & Inventory Hub**: Live stock audit, automated low-stock warnings (SKUs ≤ 5 units), quick restock commit, and audit history logs.
- **Fulfillment & Logistics Pipeline**: Step-by-step order lifecycle (`Pending` ➔ `Processing` ➔ `Shipped` ➔ `Delivered` ➔ `Cancelled`) and Bluedart/DTDC tracking number management.
- **GST Invoicing Repository**: Automated 3% jewelry GST calculation, printable tax invoices, and one-click customer email dispatch via SMTP.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Canvas Confetti.
- **Backend**: Laravel 13, PHP 8.5, SQLite / MySQL, Laravel Sanctum, Symfony Mailer.
- **Authentication**: Google Identity Services OAuth 2.0 & Laravel Sanctum Bearer tokens.
- **Deployment & CI/CD**: GitHub + Vercel automatic continuous integration.

---

## 🚀 Quickstart

### 1. Backend Setup
```bash
cd backend
composer install
php artisan migrate --seed
php artisan serve
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Admin Credentials:
- Email: `admin@estele.co`
- Password: `Admin@12345`

---

## 📄 License
Private & Confidential — Built for Estele Jewelry.
