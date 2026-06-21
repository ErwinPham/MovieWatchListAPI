# Movie Watchlist API

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License: ISC](https://img.shields.io/badge/License-ISC-yellow.svg)](https://opensource.org/license/isc-license-txt)

**Author:** Huy Pham  
**Project Type:** REST API / Backend Learning Project

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Data Model](#data-model)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Reference](#api-reference)
- [Authentication](#authentication)
- [Movie Seeding](#movie-seeding)
- [Project Structure](#project-structure)
- [Security Notes](#security-notes)
- [Current Scope](#current-scope)
- [License](#license)

## Overview

Movie Watchlist API is a RESTful backend application for managing personal movie watchlists. Users can create an account, authenticate with JSON Web Tokens, add movies to their watchlist, update viewing progress, rate movies, write notes, and remove watchlist items.

The project uses Express for HTTP routing, Prisma ORM for database access, PostgreSQL for persistence, Zod for request validation, and bcrypt for password hashing.

## Features

- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- HTTP-only authentication cookie generation
- Protected watchlist routes
- Add movies to a personal watchlist
- Update watch status, rating, and notes
- Remove movies from a watchlist
- Ownership checks for update and delete operations
- Duplicate watchlist entry prevention
- Request validation with Zod
- PostgreSQL persistence through Prisma ORM
- Graceful database disconnection on process shutdown

## Tech Stack

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express 5 | HTTP server and routing |
| PostgreSQL | Relational database |
| Prisma 7 | ORM, schema, and migrations |
| Prisma PostgreSQL Adapter | PostgreSQL driver adapter |
| Zod | Request body validation |
| JSON Web Token | Authentication tokens |
| bcryptjs | Password hashing |
| dotenv | Environment variable loading |
| Nodemon | Development server reloading |

## Architecture

The application follows a layered Express structure:

```text
Client request
      |
      v
Express route
      |
      +----> Authentication middleware
      |
      +----> Validation middleware
      |
      v
Controller
      |
      v
Prisma Client
      |
      v
PostgreSQL
```

- **Routes** define endpoints and middleware chains.
- **Middleware** authenticates users and validates request bodies.
- **Controllers** contain the application logic.
- **Prisma** handles queries, relationships, and migrations.

## Data Model

The database contains three main models:

### User

- Stores name, unique email, hashed password, and creation time.
- Can create multiple movies.
- Can own multiple watchlist items.

### Movie

- Stores title, overview, release year, genres, runtime, and poster URL.
- Belongs to the user who created it.
- Can appear in multiple users' watchlists.

### WatchlistItem

- Connects a user with a movie.
- Stores watch status, rating, notes, and timestamps.
- Enforces one watchlist entry per user and movie.

Available watch statuses:

```text
PLANNED
WATCHING
COMPLETED
DROPPED
```

## Prerequisites

- Node.js 20 or later
- npm
- PostgreSQL
- Git

## Installation

```bash
git clone <your-repository-url>
cd MovieWatchListAPI
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
NODE_ENV="development"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
```

Never commit `.env` or real credentials to source control.

## Database Setup

Apply the existing migrations:

```bash
npx prisma migrate dev
```

Generate Prisma Client after installing dependencies or changing the schema:

```bash
npx prisma generate
```

Optional database inspection:

```bash
npx prisma studio
```

## Running the Application

Start the development server:

```bash
npm run dev
```

The API runs at:

```text
http://localhost:5001
```

Verify the server route:

```bash
curl http://localhost:5001/movie
```

## API Reference

### Authentication Routes

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Register a new user |
| `POST` | `/auth/login` | No | Log in and receive a JWT |
| `POST` | `/auth/logout` | No | Clear the authentication cookie |

#### Register

```bash
curl -X POST http://localhost:5001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Huy Pham",
    "email": "huy@example.com",
    "password": "password123"
  }'
```

#### Login

```bash
curl -X POST http://localhost:5001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "huy@example.com",
    "password": "password123"
  }'
```

A successful registration or login returns a token:

```json
{
  "status": "success",
  "data": {
    "user": {
      "id": "user-uuid",
      "name": "Huy Pham",
      "email": "huy@example.com"
    }
  },
  "token": "your-jwt-token"
}
```

### Movie Routes

| Method | Endpoint | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/movie` | No | Verify the movie route is available |

### Watchlist Routes

All watchlist endpoints require authentication.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/watchlist` | Add a movie to the authenticated user's watchlist |
| `PUT` | `/watchlist/:id` | Update a watchlist item owned by the user |
| `DELETE` | `/watchlist/:id` | Remove a watchlist item owned by the user |

#### Add a Movie to the Watchlist

```bash
curl -X POST http://localhost:5001/watchlist \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "movieId": "movie-uuid",
    "status": "PLANNED",
    "rating": 8,
    "notes": "Watch this weekend"
  }'
```

Request fields:

| Field | Required | Rules |
| --- | --- | --- |
| `movieId` | Yes | Valid UUID referencing an existing movie |
| `status` | No | `PLANNED`, `WATCHING`, `COMPLETED`, or `DROPPED` |
| `rating` | No | Integer from 1 to 10 |
| `notes` | No | String |

#### Update a Watchlist Item

```bash
curl -X PUT http://localhost:5001/watchlist/WATCHLIST_ITEM_ID \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "COMPLETED",
    "rating": 9,
    "notes": "Great movie"
  }'
```

#### Remove a Watchlist Item

```bash
curl -X DELETE http://localhost:5001/watchlist/WATCHLIST_ITEM_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Authentication

Protected routes accept a JWT through the `Authorization` header:

```http
Authorization: Bearer YOUR_TOKEN
```

JWT expiration is controlled by `JWT_EXPIRES_IN` and defaults to seven days. Registration and login also set the token as an HTTP-only cookie.

## Movie Seeding

The seed script inserts ten sample movies:

```bash
npm run seed:movies
```

Before running it, update the `userId` in `prisma/movieSeed.js` so it references an existing user in your database. Because `Movie.createdBy` is a required foreign key, seeding fails when that user does not exist.

## Project Structure

```text
MovieWatchListAPI/
├── prisma/
│   ├── migrations/             # Database migration history
│   ├── movieSeed.js            # Sample movie seed script
│   └── schema.prisma           # Prisma data model
├── src/
│   ├── config/
│   │   └── db.js               # Prisma PostgreSQL connection
│   ├── controllers/
│   │   ├── authController.js
│   │   └── watchlistController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── validateRequest.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── movieRoutes.js
│   │   └── watchlistRoutes.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── validators/
│   │   ├── authValidator.js
│   │   └── watchlistValidator.js
│   └── server.js               # Application entry point
├── .env                        # Local environment variables (not committed)
├── package.json
├── prisma.config.ts
└── readme.md
```

## Security Notes

- Passwords are hashed before being stored.
- Protected endpoints verify JWT signatures and confirm the user still exists.
- Update and delete operations verify watchlist ownership.
- Authentication cookies are HTTP-only and use `SameSite=Strict`.
- Production cookies are marked `Secure` and require HTTPS.
- JWT secrets and database credentials must remain outside version control.

## Current Scope

This repository currently focuses on authentication and personal watchlist management. The movie route is a basic availability endpoint; full movie CRUD, watchlist listing, automated tests, pagination, filtering, and production deployment configuration can be added in future versions.

## License

This project is distributed under the ISC license as declared in `package.json`.
