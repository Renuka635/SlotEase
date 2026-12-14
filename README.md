# SlotEase

**Book smarter. Manage appointments effortlessly.**

SlotEase is a full-stack MERN (MongoDB, Express, React, Node.js) appointment booking and management web application designed for a single business. It provides separate, role-protected experiences for **Customers** (browsing services, checking real-time available slots, booking, and managing appointments) and **Admins** (managing services, weekly working hours, customer bookings, and business statistics).

----------------------------------------------------------------------------

## Features and Functionality:

### Customer Features
- **Account Registration & Authentication:** Customers register publicly (`customer` role enforced server-side) and sign in with JWT-backed sessions.
- **Browse Active Services:** Search and view active services with descriptions, duration, and pricing.
- **Real-Time Slot Selection & Booking:** Select a service and date to view open time slots computed from business working hours and existing confirmed appointments, with optional booking notes.
- **Customer Dashboard:** View summary metrics (upcoming, completed, total bookings, active services), next upcoming appointment, and quick booking links.
- **Appointment Management:** Filter appointments across **Upcoming**, **History**, and **All**, and cancel eligible upcoming confirmed bookings.

### Admin Features
- **Controlled Admin Access:** Admin accounts are created via a controlled CLI seed script (`npm run seed:admin`), never via public registration.
- **Admin Dashboard:** Real-time statistics (today's appointments, upcoming bookings, completed count, active/total services, total customers, completed revenue), today's confirmed schedule, and recent bookings.
- **Service Management:** Create, edit, activate/deactivate, and delete services (deletion is guarded if appointments reference the service).
- **Booking Operations:** View all customer appointments, filter by status or date, and update appointment statuses (`confirmed`, `completed`, `cancelled`).
- **Availability Management:** Configure open/closed status and working hours (`HH:mm`) for each day of the week (`Sunday`–`Saturday`).

### Security & Scheduling Safeguards
- Passwords hashed with `bcryptjs` (12 salt rounds); password hashes are excluded from queries (`select: false`) and API responses.
- JWT verification (`authMiddleware`) and role enforcement (`adminOnly`) on protected routes.
- Request validation with `express-validator` and Mongoose schema validation.
- Server-side `endTime` calculation, past-date/time rejection, working-hours bounds checking, ownership checks on cancellation, and double-booking/overlap prevention (partial unique index on confirmed slots + overlap conflict detection).

---------------------------------------------------------------

## Technologies Used:

- **Frontend:** React 19, Vite 8, JavaScript, Bootstrap 5, CSS, React Router DOM 7, Axios, Lucide React
- **Backend:** Node.js, Express 5, JavaScript, MongoDB Atlas, Mongoose 9, JSON Web Token (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv`
- **Testing & Tooling:** Node.js built-in test runner (`node --test`), ESLint, Nodemon, Git

-----------------------------------------------------------------------------------

## Application Architecture:

SlotEase follows a decoupled client–server REST architecture:

1. **Client (`client/`):**
   - Single-page React application bundled with Vite.
   - `AuthContext` manages JWT persistence (`localStorage`), verifies active sessions via `GET /api/auth/profile`, and handles `401` session expiration events.
   - `ProtectedRoute` and `GuestRoute` guard customer and admin routes in the UI, while `api.js` and `slotEaseApi.js` centralize Axios HTTP communication.
2. **Server (`server/`):**
   - Express REST API organized into **Routes → Validation/Auth Middleware → Controllers → Mongoose Models**.
   - **Data Models (`server/models/`):**
     - `User` (`name`, `email`, `password`, `role`)
     - `Service` (`name`, `description`, `duration`, `price`, `isActive`)
     - `Availability` (`dayOfWeek`, `startTime`, `endTime`, `isAvailable`)
     - `Appointment` (`customerId` → `User`, `serviceId` → `Service`, `appointmentDate`, `startTime`, `endTime`, `startMinutes`, `endMinutes`, `notes`, `status`)
3. **Database (MongoDB Atlas):**
   - Stores users, services, weekly availability rules, and appointments with indexes for slot conflict prevention and query performance.

### Folder Structure

```text
SlotEase/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Layout (Header/Footer), routing guards, common UI states
│   │   ├── context/        # AuthContext (JWT + profile verification)
│   │   ├── pages/          # Public, Customer, and Admin pages
│   │   ├── services/       # Axios instance and SlotEase API wrappers
│   │   └── utils/          # Date, time, and currency formatters
│   └── package.json
├── server/                 # Node + Express backend
│   ├── config/             # MongoDB connection (db.js)
│   ├── controllers/        # Auth, Service, Availability, Appointment, Dashboard
│   ├── middleware/         # JWT auth, adminOnly, optionalAuth, validation, error handling
│   ├── models/             # User, Service, Availability, Appointment
│   ├── routes/             # Express route definitions
│   ├── scripts/            # seedAdmin.js
│   ├── tests/              # Automated unit, security, and booking rule tests
│   ├── utils/              # Time & UTC date validation helpers
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── screenshots/            # Application UI screenshots
└── .gitignore
```

### API Endpoints

- **Health:** `GET /api/health`
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`
- **Services:** `GET /api/services`, `POST /api/services`, `PUT /api/services/:id`, `DELETE /api/services/:id`
- **Availability:** `GET /api/availability`, `GET /api/availability/slots`, `POST /api/availability`, `PUT /api/availability/:id`
- **Appointments:** `POST /api/appointments`, `GET /api/appointments/my`, `GET /api/appointments`, `PATCH /api/appointments/:id/cancel`, `PATCH /api/appointments/:id/status`
- **Dashboard:** `GET /api/dashboard`

-------------------------------------------------------------------------------

## Setup and Installation Instructions:

### Prerequisites
- **Node.js** (v20+ recommended) and **npm**
- A **MongoDB Atlas** cluster (with your current IP address whitelisted under Network Access)

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd SlotEase
```

### 2. Configure Backend Environment (`server/.env`)

Copy `server/.env.example` to `server/.env` and set your credentials:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_jwt_secret
ADMIN_NAME=SlotEase Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_admin_password_min_8_chars
```

### 3. Install Dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 4. Seed the Admin Account

```bash
cd server
npm run seed:admin
```

-------------------------------------------------------------------------------------------

## Instructions to Run the Application:

1. **Start the Backend Server** (from `server/`):
   ```bash
   npm run dev
   ```
   The API listens on `http://localhost:5000` (health check at `http://localhost:5000/api/health`).

2. **Start the Frontend Dev Server** (in a second terminal, from `client/`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser. *(To point the frontend to a custom API URL, set `VITE_API_URL` in `client/.env`.)*

3. **Run Tests, Lint, and Production Build:**
   ```bash
   # Backend unit & security tests
   cd server
   npm test

   # Frontend lint & build
   cd ../client
   npm run lint
   npm run build
   ```

-----------------------------------------------------------------------------------

## Screenshots / Demonstration:

Screenshots are stored in the `screenshots/` directory:

| Screen | File |
| :--- | :--- |
| Home / Landing Page | ![Home Page](screenshots/homepage.png) |
| Register | ![Register Page](screenshots/register.png) |
| Login | ![Login Page](screenshots/login.png) |
| Public Services | ![Services Page](screenshots/services.png) |
| Customer Dashboard | ![Customer Dashboard](screenshots/customerdashboard.png) |
| Customer Services | ![Customer Services](screenshots/customerservices.png) |
| Book Appointment | ![Book Appointment](screenshots/customerbookings.png) |
| My Appointments | ![My Appointments](screenshots/customerappointments.png) |
| Admin Dashboard | ![Admin Dashboard](screenshots/admindashboard.png) |
| Manage Services | ![Manage Services](screenshots/adminservices.png) |
| Manage Bookings | ![Manage Bookings](screenshots/adminbookings.png) |
| Manage Availability | ![Manage Availability](screenshots/adminavailability.png) |


## AI Development Experience – Use of Code0 in specific tasks:

I used Code0 as an AI development assistant during the initial development of my SlotEase – Appointment Booking System. The following are four tasks where I used Code0:

### 1. Project Setup and Backend Architecture
Used Code0 to help set up the Node.js and Express backend, install the required dependencies, and organize the project using a structured folder architecture for routes, controllers, models, and middleware.

### 2. Database Schema and User Model Development
Used Code0 to create the MongoDB User model using Mongoose. This included defining fields such as name, email, password, and role, along with password hashing using bcryptjs.

### 3. Authentication and REST API Implementation
Used Code0 to assist with implementing the authentication module and REST API structure, including user registration, login, and protected profile access using JWT-based authentication.

### 4. Frontend Setup and API Integration
Used Code0 to assist with setting up the React frontend, organizing the application structure, and preparing the frontend for communication with the Express backend through API requests.

### My Contribution and Verification
I reviewed the generated code, followed the implementation steps, and tested the application during development. When errors occurred during the later stages, I used Antigravity to investigate and resolve them. This helped me understand the generated code and the interaction between the frontend, backend, and database.