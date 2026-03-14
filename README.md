# DarshanEase - Full Stack MERN Application

A complete digital solution for temple darshan booking, pooja scheduling, and secure online donations.

## 🚀 Key Features
- **User Authentication**: Secure JWT-based login with role management (USER, ADMIN, ORGANIZER).
- **Temple Discovery**: Browse and search temples by location, deity, and rating.
- **Real-Time Booking**: Book darshan slots with real-time seat availability updates.
- **Donation Tracking**: Secure donation management with receipt processing.
- **Admin Dashboard**: Comprehensive management of temples, slots, bookings, and users.

## 🛠️ Technology Stack
- **Frontend**: React.js, React Router DOM, React Context, Material UI, Axios, React Toastify
- **Backend**: Node.js, Express.js, JWT, bcrypt.js, express-validator
- **Database**: MongoDB with Mongoose ORM

## 📁 Project Structure
```
DarshanEase/
├── client/              # React frontend
│   ├── public/          # Static assets
│   └── src/             # Frontend source code
│       ├── api/         # Axios API service instances
│       ├── components/  # Reusable UI components
│       ├── context/     # React Context for global state (Auth)
│       ├── pages/       # Next page level views
│       └── App.jsx      # Root component with routing
└── server/              # Express backend
    ├── src/
    │   ├── controllers/ # Route handlers separated by domain
    │   ├── middleware/  # Auth, validation, error handling middleware
    │   ├── models/      # Mongoose DB schemas
    │   ├── routes/      # Express API route bindings
    │   └── utils/       # Utility functions (e.g., JWT signing)
    ├── .env.example     # Template for environment variables
    └── package.json     # Node dependencies
```

## ⚙️ Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB running locally or a MongoDB Atlas URI

### 1. Server Setup
```bash
cd server
npm install

# Copy environment variables template and configure it
cp .env.example .env
# Open .env and set your MongoDB URI and JWT_SECRET

# Start development server
npm run dev
```

### 2. Client Setup
```bash
cd client
npm install

# Start React development server
npm run dev
```

### 3. API Endpoints (Quick Reference)

**Auth:**
- `POST /api/auth/register` - Create a new user
- `POST /api/auth/login` - Authenticate user & get token
- `GET /api/auth/me` - Get current user profile

**Temples:**
- `GET /api/temples` - List all temples (paginated, search limits)
- `GET /api/temples/featured` - List top-rated temples
- `POST /api/temples` - Create temple (Admin/Organizer)

**Slots:**
- `GET /api/slots/temple/:templeId` - List slots for a temple
- `POST /api/slots` - Create darshan slot (Admin/Organizer)

**Bookings:**
- `POST /api/bookings` - Book a slot (auto-decrements availability)
- `GET /api/bookings/my` - View your own bookings
- `PUT /api/bookings/:id/cancel` - Cancel a booking

**Donations:**
- `POST /api/donations` - Create a donation record
- `GET /api/donations/temple/:templeId` - Public donation feeds for a temple
