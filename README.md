<div align="center">

# 🍕 OIBSIP — Oasis Infobyte Internship
### Web Development and Designing — Level 3 Project Showcase

[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Razorpay](https://img.shields.io/badge/Payments-Razorpay%20Test%20Mode-02042B?style=for-the-badge&logo=razorpay&logoColor=white)](https://razorpay.com/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![JWT](https://img.shields.io/badge/Security-JWT%20%2B%20Bcrypt-black?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](https://jwt.io/)

<br />

### 🌐 Live Demo — Try It Now

| | Link |
|:---|:---|
| 🖥️ **Web Application** | **https://crust-and-craft-nine.vercel.app** |
| ⚙️ **API Server (Health Check)** | https://crust-and-craft-server.vercel.app/health |
| 📂 **Project Folder** | [Web-Development-and-Designing-Level-3-Pizza-Delivery](./Web-Development-and-Designing-Level-3-Pizza-Delivery) |
| 📖 **API Documentation** | [docs/API.md](./Web-Development-and-Designing-Level-3-Pizza-Delivery/docs/API.md) |

<p align="center">
  <b>Developed by Rajender Mohan Verma</b><br />
  <i>MCA Student — JIMS Rohini (GGSIPU) • Oasis Infobyte Web Development and Designing Internship — Level 3 Task</i><br />
  <a href="https://www.linkedin.com/in/rajender-mohan-verma-10418432a">LinkedIn</a> •
  <a href="https://github.com/RajenderMohanVerma">GitHub</a>
</p>

---

</div>

## 📌 Executive Summary

This repository contains the project built for the **Oasis Infobyte Internship Program (OIB-SIP)** in the **Web Development and Designing** track.

The flagship application is **Crust & Craft** — a complete, deployed, full-stack pizza ordering and delivery platform built for the **Level 3** requirement. It is not a static prototype: it runs live on Vercel with a real MongoDB Atlas database, real authentication, server-side price validation, coupon engine, 5-stage order tracking, an admin operations console, and **end-to-end Razorpay payments (Test Mode)** with cryptographic signature verification and webhook handling.

---

## 📂 Repository Task Directory

| Level | Project | Directory | Tech Stack | Status |
|:---:|:---|:---|:---|:---:|
| **Level 3** | **Crust & Craft — Pizza Delivery Application** | [📂 Open Folder](./Web-Development-and-Designing-Level-3-Pizza-Delivery) | React 18, Vite, Express, MongoDB Atlas, Razorpay | <kbd>Complete & Live</kbd> ✅ |

---

## 🍕 Featured Application: Crust & Craft

> *"Crafted Fresh. Served Hot."*

**Crust & Craft** delivers a real-world e-commerce experience for a premium artisanal pizzeria. The platform is fully dynamic from database to client — live menu queries, persistent cart, tamper-proof server-side price revalidation, and a complete administrative control panel.

### 🎨 Visual Identity & Design System

A **Cinematic Dark Artistic Theme**, rejecting generic templates:

* 🖤 **Charcoal Black (`#171717`)** — dominant canvas, header navigation, structural layouts
* 🌲 **Forest Green (`#06110C`)** — ambient background contrast, hero surfaces, subtle depth
* 🔴 **Crimson Red (`#A31C18`)** — primary actions, call-to-actions, cart badges, live timeline states
* 🏛️ **Elevated Surfaces (`#101612`, `#1B211D`)** — soft card layers with hairline borders (`#303832`)
* 🖋️ **Editorial Typography** — `Limelight` & `Playfair Display` for cinematic headlines, `Inter` for interface text, `JetBrains Mono` for financial data & order codes

---

## 🚀 Key Functional Modules

### 1. 🍕 Customer Experience & Ordering Engine
* **Dynamic Menu & Filtering:** Live catalog fetching with vegetarian/non-vegetarian toggles, spice-level indicators, and category filtering.
* **Interactive Pizza Customizer:**
  * **Size Selection:** Small (+₹0), Medium (+₹80), Large (+₹160)
  * **Crust Choices:** Thin Crust, Classic Hand-Tossed, Cheese Stuffed (+₹60)
  * **Extra Toppings:** Real-time multi-select (Mushrooms, Jalapeños, Olives, Extra Cheese, and more)
  * **Kitchen Instructions:** Custom notes saved directly onto the order ticket
* **Tamper-Proof Shopping Cart:** Client cart with local-storage persistence and **server-side price recalculation** on every order to prevent price spoofing.
* **Coupon & Discount Engine:** One-click interactive coupon cards — `WELCOME20` (20% off up to ₹100), `FLAT50`, `CRAFTDAY` — validated on the server for expiry, minimum order value and usage limits.

### 2. 💳 Checkout & Payment Integration (Razorpay)
* **Real Payment Flow (Test Mode):** The server creates a Razorpay order from the saved order record (amount in paise, INR) → the frontend opens the official Razorpay checkout modal → the backend **verifies the HMAC-SHA256 signature** (`razorpay_order_id | razorpay_payment_id`) in constant time → only then is the order marked **Paid & Confirmed**.
* **Webhook Handling:** `payment.captured` / `payment.failed` events verified against the **raw request payload** signature.
* **Idempotent & Safe:** Re-verification never double-confirms an order; a failed or tampered signature is rejected with HTTP 400.
* **Cash on Delivery (COD):** A complete alternative flow with immediate order confirmation.
* **Live 5-Stage Order Tracking:** `Placed ➔ Confirmed ➔ Preparing ➔ Out for Delivery ➔ Delivered` visual timeline.

### 3. 🛡️ Security & Role-Based Access Control
* **Authentication:** JSON Web Tokens (JWT) with role-based guards (Customer / Admin).
* **Password Hashing:** bcrypt with salt.
* **Rate Limiting:** Express rate limiters protect authentication and payment endpoints.
* **Input Validation:** Mongoose schemas and server-side validation prevent NoSQL injection and payload pollution.
* **Secrets Hygiene:** All keys live only in environment variables — `.env` files are git-ignored and never committed.

### 4. 📊 Administrative Operations Center
* **Metrics & Analytics:** Live total revenue, order counts, pending orders, delivered orders and registered customers.
* **Order Pipeline Management:** Advance order states, inspect customer notes, review Razorpay payment IDs.
* **Menu Management (CRUD):** Create/edit pizzas, prices, toppings and stock toggles.
* **Customer Directory:** Registered users with their order histories.

---

## 🛠️ Technology Architecture

```text
[ Client — React 18 + Vite ]  ──►  https://crust-and-craft-nine.vercel.app
          │
          ▼  HTTPS / REST API
[ Express.js API — Vercel Serverless ]  ──►  https://crust-and-craft-server.vercel.app
  ├── CORS & Helmet Headers
  ├── Rate Limiters (Auth / API)
  ├── JWT Auth & Role Guard
  └── Winston Logging (console on serverless)
          │
          ├──► [ Razorpay Test Gateway — Order Create, Signature Verify, Webhooks ]
          │
          ▼
[ MongoDB Atlas — Mongoose ODM ]
  ├── Users   (Auth, Addresses, Roles)
  ├── Pizzas  (Sizes, Crusts, Pricing, In-stock)
  ├── Orders  (Snapshots, Delivery, Status, Razorpay IDs)
  └── Coupons (Codes, Discounts, Expiry, Usage Limits)
```

---

## 📁 Project Structure

```text
OIBSIP/
└── Web-Development-and-Designing-Level-3-Pizza-Delivery/
    ├── client/                  # React 18 + Vite frontend
    │   └── src/
    │       ├── pages/           # Home, Menu, Cart, Checkout, Tracking, Admin…
    │       └── components/      # Shared UI components
    ├── server/                  # Express + MongoDB backend
    │   ├── api/index.js         # Vercel serverless entry point
    │   ├── vercel.json          # Serverless routing
    │   └── src/
    │       ├── controllers/     # incl. paymentController.js (Razorpay)
    │       ├── routes/          # Auth, Pizzas, Orders, Payments, Coupons…
    │       ├── models/          # User, Pizza, Order, Coupon
    │       └── tests/           # Jest test suite (12 tests)
    └── docs/API.md              # Complete API reference
```

---

## ⚡ Quick Start (Run Locally)

### Prerequisites
* **Node.js** v18 or higher
* **MongoDB** — local server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
* **Razorpay account** (free) for Test Mode API keys — https://dashboard.razorpay.com

<details>
<summary><b>1️⃣ Clone & install</b></summary>

```bash
git clone https://github.com/RajenderMohanVerma/OIBSIP.git
cd OIBSIP/Web-Development-and-Designing-Level-3-Pizza-Delivery

# Backend
cd server && npm install

# Frontend (new terminal)
cd ../client && npm install
```
</details>

<details>
<summary><b>2️⃣ Configure environment variables</b></summary>

Create `server/.env`:

| Variable | Description |
|:---|:---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`) |
| `CLIENT_URL` | Frontend URL (CORS origin) |
| `RAZORPAY_KEY_ID` | Razorpay Test Mode Key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay Test Mode Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook signing secret |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin account created by the seed script |
| `NODE_ENV` | `development` / `production` |

Create `client/.env`:

| Variable | Description |
|:---|:---|
| `VITE_API_URL` | Backend API base URL (e.g. `http://localhost:5000/api`) |
| `VITE_RAZORPAY_KEY_ID` | Same Razorpay Test Mode Key ID (public) |
</details>

<details>
<summary><b>3️⃣ Seed the database & run</b></summary>

```bash
# Seed demo data — 12 pizzas, coupons, admin + demo customer
cd server && npm run seed

# Start backend  → http://localhost:5000
npm run dev

# Start frontend → http://localhost:5173
cd ../client && npm run dev
```
</details>

---

## 🔑 Demo Credentials

| Role | Email | Password | Access |
|:---|:---|:---|:---|
| **Administrator** | `admin@crustandcraft.dev` | `Admin@123456` | Full admin console, menu CRUD, order status control |
| **Customer** | `customer@demo.com` | `Customer@123` | Ordering, cart, addresses, order history & tracking |

> 💡 On the live site, the login page has a **one-click "Fill Demo" button** for both accounts.
> For Razorpay Test Mode payments use the official test card `4111 1111 1111 1111`, any future expiry, any CVV — **no real money moves in Test Mode.**

---

## 🧪 Testing

```bash
cd server
npm test        # Jest — 12/12 tests passing ✅
```

Coverage includes authentication workflows, menu queries, order creation with server-side pricing validation, and the Razorpay payment order + signature-verification flow (including rejection of invalid signatures).

---

## ☁️ Deployment

| Layer | Platform | Notes |
|:---|:---|:---|
| **Frontend** | Vercel (project `crust-and-craft`) | Vite build, root directory `client/` |
| **Backend** | Vercel Serverless (project `crust-and-craft-server`) | Express app wrapped via `server/api/index.js`, root directory `server/` |
| **Database** | MongoDB Atlas (Cluster0, free tier) | Database `crust-and-craft` |
| **Payments** | Razorpay Test Mode | Verified live against Razorpay's real API |

---

## 🎯 What I Learned

* Designing a **full payment lifecycle** — order creation, signature verification, webhooks, idempotency — instead of trusting the frontend.
* Adapting a classic Express server to **serverless deployment** (cached DB connections, read-only filesystem logging).
* **Server-side price revalidation** as an anti-tampering pattern for e-commerce carts.
* Debugging a payment integration end-to-end: dummy keys → real Test Mode keys → live API verification → production deployment.

---

## 📬 Contact & Acknowledgements

* **Developer:** Rajender Mohan Verma — [GitHub](https://github.com/RajenderMohanVerma) • [LinkedIn](https://www.linkedin.com/in/rajender-mohan-verma-10418432a)
* **Program:** [Oasis Infobyte](https://oasisinfobyte.com/) Internship Program (OIB-SIP), Web Development and Designing — Level 3
* **Institution:** MCA, JIMS Rohini (Guru Gobind Singh Indraprastha University)

---

<div align="center">
  <sub>Built with precision for the Oasis Infobyte Internship • 2026</sub>
</div>
