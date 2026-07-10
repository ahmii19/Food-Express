# Food Express 🍕

A full-stack MERN food delivery application with real-time order tracking, admin dashboard, and a responsive user interface.

## Features

- **User Authentication** – Register, login, and profile management with JWT
- **Browse Foods** – Search, filter by category, view food details with ratings
- **Shopping Cart** – Add/remove items, update quantities, persistent cart
- **Checkout** – Multi-step checkout (address, payment, review) with Cash on Delivery
- **Order Management** – Place orders, view order history, real-time status updates
- **Admin Dashboard** – Manage foods, orders, users, and view sales analytics
- **Discount System** – Percentage-based discounts on food items
- **Responsive Design** – Fully responsive UI built with Tailwind CSS
- **Dark Mode** – Toggle between light and dark themes

## Tech Stack

### Frontend
- React 19
- Redux Toolkit (state management)
- React Router v7
- Tailwind CSS v4
- Framer Motion (animations)
- React Hot Toast (notifications)
- Vite (build tool)

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Socket.io (real-time updates)
- Multer (file uploads)

## Installation

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Clone the repository
```bash
git clone https://github.com/ahmii19/Food-Express.git
cd Food-Express
```

### Backend setup
```bash
cd backend
npm install
# Create a .env file (see Environment Variables below)
npm run dev
```

### Frontend setup
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
NODE_ENV=development
```

## Folder Structure

```
Food-Express/
├── backend/
│   ├── config/         # Database & app configuration
│   ├── controllers/    # Route handlers
│   ├── middleware/      # Auth, error handling, upload
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routes
│   ├── services/       # Business logic
│   ├── sockets/        # Socket.io setup
│   ├── utils/          # Helper functions
│   ├── validations/    # Request validation
│   ├── uploads/        # Uploaded images
│   ├── app.js          # Express app setup
│   └── server.js       # Entry point
├── frontend/
│   ├── public/         # Static assets
│   ├── src/
│   │   ├── components/ # Reusable components
│   │   ├── pages/      # Page components
│   │   ├── redux/      # Redux slices & store
│   │   ├── routes/     # App routing
│   │   ├── services/   # API service layer
│   │   └── utils/      # Constants & helpers
│   ├── index.html
│   ├── vite.config.js
│   └── tailwind.config.js
├── .gitignore
└── README.md
```

## Screenshots

> *Screenshots coming soon*

## Future Improvements

- Online payment integration (Stripe, PayPal)
- Restaurant owner panel
- Rider tracking with live map
- Push notifications
- Multi-language support
- Reviews & ratings system
- Wishlist / favorites

## License

MIT
