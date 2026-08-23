# 🚀 Smart ServiceHub — Full-Stack Service Marketplace

**Smart ServiceHub** is a production-style, fully functional full-stack service booking and management platform built for hackathon excellence. It seamlessly connects customers with verified service providers across categories such as Home Cleaning, Plumbing, Electrical Services, AC Repair, Appliance Repair, Carpentry, Painting, Pest Control, Gardening, and Tech Support.

---

## 🔑 Demo Quick Accounts

The database comes pre-seeded with instant demo accounts for immediate testing:

| Role | Email | Password | Features / Dashboard |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `admin@smartservicehub.com` | `admin123` | Platform Recharts Analytics, User & Provider Verification, Category CRUD, Moderation |
| **PROVIDER** | `provider@smartservicehub.com` | `provider123` | Business Profile, Service CRUD, Weekly Schedule Configurator, Accept/Reject Requests, Earnings |
| **CUSTOMER** | `customer@smartservicehub.com` | `customer123` | Service Search/Filter, Slot Booking Engine, Status Tracking, Cancellation, 5-Star Reviews |

> ⚡ *Note:* The Login page includes instant **Hackathon Quick-Fill Demo Buttons** to automatically populate credentials with one click.

---

## 🛠️ Architecture & Tech Stack

```text
React.js + Vite + Tailwind CSS SPA (Port 5173)
                    │
           Axios REST API Calls
                    ▼
Express.js + Node.js API Server (Port 5000)
                    │
           Mongoose ODM Queries
                    ▼
   MongoDB Database (Atlas / Memory Server)
```

- **Frontend:** React 18, Vite, Tailwind CSS v3, React Router v6, Axios, Recharts, Lucide React icons, React Hook Form.
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Mongoose, `mongodb-memory-server` fallback.
- **Database Collections:** `User`, `ProviderProfile`, `Category`, `Service`, `Availability`, `Booking`, `Review`, `Notification`.

---

## ⚡ Core Platform Features

1. **Real Double-Booking Prevention Engine:**
   - Verifies active status for provider and service.
   - Validates that date is in the future.
   - Checks provider's weekly schedule for operating hours.
   - Database overlap check `(newStart < existEnd) && (newEnd > existStart)` rejects conflicting bookings with a `400 Bad Request`.
2. **Locked Price Snapshot:**
   - Locks `priceAtBooking` inside the MongoDB booking record upon reservation so future provider price updates do not retroactively modify past bookings.
3. **Controlled Status Machine:**
   - `PENDING` → `ACCEPTED` / `REJECTED` / `CANCELLED`
   - `ACCEPTED` → `IN_PROGRESS` / `CANCELLED`
   - `IN_PROGRESS` → `COMPLETED`
   - Invalid status transitions (e.g. `COMPLETED` → `PENDING`) are strictly rejected.
4. **Dynamic Rating Aggregation:**
   - Customer can review once booking reaches `COMPLETED` state.
   - Provider `averageRating` and `totalReviews` update dynamically via MongoDB aggregate queries.
5. **Real-time In-App Notifications:**
   - MongoDB notification queue notifies counterparty upon booking creation, status change, or review.
6. **Admin Dashboard Analytics:**
   - Recharts graphs for Revenue trends over time, Booking status distribution, and Category market share.

---

## 📂 Project Structure

```text
service hub/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── availabilityController.js
│   │   ├── bookingController.js
│   │   ├── categoryController.js
│   │   ├── notificationController.js
│   │   ├── providerController.js
│   │   ├── reviewController.js
│   │   └── serviceController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Availability.js
│   │   ├── Booking.js
│   │   ├── Category.js
│   │   ├── Notification.js
│   │   ├── ProviderProfile.js
│   │   ├── Review.js
│   │   ├── Service.js
│   │   └── User.js
│   ├── routes/
│   ├── scripts/
│   │   ├── seed.js
│   │   └── test-api.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

---

## 🚀 Installation & Local Setup

### 1. Clone & Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Seed Database

To seed the database with 10 customers, 8 providers, 1 admin, 10 categories, 25+ services, availability schedules, ratings, and realistic booking history:

```bash
cd backend
npm run seed
```

### 3. Run Backend API Server

```bash
cd backend
npm run dev
# Backend server runs on http://localhost:5000
```

### 4. Run Frontend Client

```bash
cd frontend
npm run dev
# Frontend app runs on http://localhost:5173
```

---

## 🧪 Running Automated API Tests

To execute the backend verification test suite (testing JWT authentication, double booking prevention, past date rejection, status transitions, rating updates, and admin aggregates):

```bash
cd backend
npm run test-api
```

---

## 🌐 Deployment Configuration

- **Frontend:** Configured for **Vercel** with SPA rewrites (`frontend/vercel.json`).
- **Backend:** Configured for **Render** with Node environment settings (`backend/render.yaml`).
