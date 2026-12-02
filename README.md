# EventHive — Event Management API

A RESTful backend API for an event management platform where users can register, authenticate, explore events, and book event tickets.

**Live API:** https://b8-a2-event-hive-five.vercel.app

---

## Overview

EventHive is a backend application built with Node.js, Express.js, TypeScript, and PostgreSQL. It provides APIs for user authentication, event management, and ticket booking.

The project focuses on RESTful API development, role-based access control, database relationships, and secure authentication.

## Features

- **User Authentication** — User registration and login.
- **Role-Based Access** — Supports attendee and organizer roles.
- **Event Management** — APIs for managing and retrieving events.
- **Ticket Booking** — Book event tickets and manage bookings.
- **Booking Cancellation** — Cancel existing bookings.
- **JWT Authentication** — Protect private routes using JSON Web Tokens.
- **Password Hashing** — Secure password storage.
- **Centralized Error Handling** — Consistent API error responses.
- **PostgreSQL Database** — Relational database with structured tables.

## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | Backend framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| node-postgres (pg) | Database connection |
| JSON Web Token | Authentication |
| bcrypt | Password hashing |
| dotenv | Environment configuration |
| Vercel | Deployment |

## Project Structure

```text
src/
├── config/
│   ├── db.ts
│   └── env.ts
├── middleware/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
├── modules/
│   ├── auth/
│   ├── event/
│   └── booking/
├── types/
│   └── express.d.ts
├── utils/
├── app.ts
└── server.ts

dist/
package.json
tsconfig.json
tsup.config.ts
vercel.json
```

## Database Schema

The application uses PostgreSQL with three main tables:

- **users** — Stores user information, credentials, and roles.
- **events** — Stores event details, availability, pricing, and organizer information.
- **bookings** — Stores ticket booking details, attendee information, and booking status.

### User Roles

| Role | Description |
|---|---|
| attendee | Can explore events and book tickets |
| organizer | Can manage events and access organizer features |

New users receive the `attendee` role by default when no role is provided.

## API Base URL

```text
https://b8-a2-event-hive-five.vercel.app
```

### API Routes

| Module | Base Endpoint |
|---|---|
| Health Check | `GET /` |
| Authentication | `/api/v1/auth` |
| Events | `/api/v1/events` |
| Bookings | `/api/v1/bookings` |

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/signup` | Register a new user |
| POST | `/api/v1/auth/login` | Authenticate an existing user |

### Booking Endpoint

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/bookings` | Book event tickets |

Protected endpoints require a valid JWT token in the Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## Getting Started

Follow these instructions to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Nabil593/B8A2-EventHive.git
```

### 2. Navigate to the Project Directory

```bash
cd B8A2-EventHive
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your own configuration.

### 5. Run the Development Server

```bash
npm run dev
```

The API will be available at:

```text
http://localhost:5000
```

### 6. Build the Project

```bash
npm run build
```

### 7. Run the Production Build

```bash
npm start
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Compile the application |
| `npm start` | Run the production build |

## API Response Format

Successful responses follow a consistent structure:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Nabil",
    "email": "nabil@example.com",
    "role": "attendee"
  }
}
```

Error responses:

```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

## Deployment

The backend is deployed on **Vercel**.

- Production URL: https://b8-a2-event-hive-five.vercel.app
- Build output: `dist/server.js`
- Deployment configuration: `vercel.json`

## Author

**Shariea Reza Nabil**

- GitHub: https://github.com/Nabil593
- LinkedIn: https://www.linkedin.com/in/shariea-reza-nabil/
- Portfolio: https://sharieanabil.vercel.app/

---

*Built with Node.js, TypeScript, Express.js, and PostgreSQL.*
