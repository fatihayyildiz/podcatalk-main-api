# 🎙️ Podcatalk API

A RESTful API backend for [Podcatalk](https://podcatalk.com) - a podcast creation and management platform. Built with NestJS, TypeORM, and PostgreSQL, featuring real-time WebSocket communication, JWT authentication, and usage tracking.

## Table of Contents <!-- omit in toc -->

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Quick Start with Docker](#quick-start-with-docker)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Testing](#testing)
- [License](#license)
- [Acknowledgments](#acknowledgments)

## Features

- **🔐 Authentication & Authorization**
  - JWT-based authentication with refresh tokens
  - Email/password sign up and sign in
  - Social login support (Google, Facebook, Apple)
  - Role-based access control (Admin/User)
  - Email confirmation and password reset

- **🎙️ Podcast Management**
  - Create, read, update, and delete podcasts
  - Podcast status management (Draft, Published, Inactive)
  - User-specific podcast ownership

- **💬 Conversations & Messages**
  - AI-powered conversation system
  - Real-time messaging via WebSockets
  - Conversation history tracking
  - Support for multiple AI platforms

- **📊 Usage Tracking & Subscriptions**
  - Track podcast creation limits
  - Monitor conversation token usage
  - Audio hours tracking
  - Subscription tier management

- **📁 File Management**
  - Local file storage
  - Amazon S3 support
  - S3 presigned URLs for secure uploads

- **🛠️ Developer Experience**
  - Swagger/OpenAPI documentation
  - TypeORM migrations
  - Database seeding
  - E2E and unit tests
  - Docker support

## Tech Stack

- **Framework:** [NestJS](https://nestjs.com/) v11
- **Language:** TypeScript
- **Database:** PostgreSQL with TypeORM
- **Authentication:** Passport.js + JWT
- **Real-time:** Socket.io
- **Documentation:** Swagger/OpenAPI
- **Containerization:** Docker & Docker Compose
- **Testing:** Jest

## Getting Started

### Prerequisites

- Node.js >= 16.0.0
- npm >= 8.0.0
- PostgreSQL (or Docker)
- Redis (optional, for background jobs)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/fatihayyildiz/podcatalk-main-api.git
   cd podcatalk-main-api
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and update the values (especially database credentials and JWT secrets).

4. **Start PostgreSQL** (if not using Docker)

   Make sure PostgreSQL is running and update `DATABASE_HOST=localhost` in your `.env` file.

5. **Run database migrations**

   ```bash
   npm run migration:run
   ```

6. **Seed the database**

   ```bash
   npm run seed:run:relational
   ```

7. **Start the development server**

   ```bash
   npm run start:dev
   ```

8. **Open the API**

   - API: http://localhost:3000
   - Swagger Docs: http://localhost:3000/docs

### Quick Start with Docker

1. **Clone and setup environment**

   ```bash
   git clone https://github.com/fatihayyildiz/podcatalk-main-api.git
   cd podcatalk-main-api
   cp .env.example .env
   ```

2. **Run with Docker Compose**

   ```bash
   docker compose up -d
   ```

3. **Check logs**

   ```bash
   docker compose logs -f
   ```

4. **Access the API**

   - API: http://localhost:3000
   - Swagger Docs: http://localhost:3000/docs

## API Documentation

Full API documentation is available via Swagger UI at `/docs` when the server is running.

### Main Endpoints

| Resource | Endpoint | Description |
|----------|----------|-------------|
| Auth | `POST /api/v1/auth/email/register` | Register a new user |
| Auth | `POST /api/v1/auth/email/login` | Login with email/password |
| Auth | `POST /api/v1/auth/refresh` | Refresh access token |
| Podcasts | `GET /api/v1/podcasts` | List user's podcasts |
| Podcasts | `POST /api/v1/podcasts` | Create a new podcast |
| Podcasts | `PATCH /api/v1/podcasts/:id` | Update a podcast |
| Conversations | `GET /api/v1/conversations` | List conversations |
| Conversations | `POST /api/v1/conversations` | Create a conversation |
| Messages | `GET /api/v1/messages/conversations/:id` | Get messages by conversation |
| Messages | `POST /api/v1/messages` | Send a message |
| Subscriptions | `GET /api/v1/subscriptions` | List subscription plans |
| Usage | `GET /api/v1/opeanai-usages/me` | Get current user's usage stats |

### WebSocket Events

Connect to the WebSocket server with a JWT token and conversation ID:

```javascript
const socket = io('http://localhost:3000', {
  query: {
    token: 'your-jwt-token',
    conversationId: 'conversation-uuid'
  }
});

// Listen for events
socket.on('event', (data) => {
  console.log('Received:', data);
});

// Send events
socket.emit('event', { message: 'Hello!' });
```

## Project Structure

```
src/
├── auth/               # Authentication module
├── config/             # App configuration
├── conversations/      # Conversations module
├── database/           # TypeORM config, migrations, seeds
├── files/              # File upload module
├── home/               # Home/health check module
├── i18n/               # Internationalization
├── mail/               # Email service
├── mailer/             # Mailer configuration
├── messages/           # Messages module
├── opeanai-usages/     # Usage tracking module
├── podcasts/           # Podcasts module
├── roles/              # User roles
├── session/            # Session management
├── socket/             # WebSocket gateway
├── statuses/           # User statuses
├── subscriptions/      # Subscription plans module
├── users/              # Users module
├── utils/              # Shared utilities
├── app.module.ts       # Root module
└── main.ts             # Application entry point
```

## Environment Variables

See [.env.example](.env.example) for all available environment variables.

Key variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `APP_PORT` | Server port | `3000` |
| `DATABASE_HOST` | PostgreSQL host | `postgres` |
| `DATABASE_PORT` | PostgreSQL port | `5432` |
| `DATABASE_NAME` | Database name | `api` |
| `AUTH_JWT_SECRET` | JWT signing secret | - |
| `FILE_DRIVER` | File storage driver | `local` |

## Database

### Running Migrations

```bash
# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# Generate a new migration
npm run migration:generate src/database/migrations/MigrationName
```

### Seeding

```bash
npm run seed:run:relational
```

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# E2E tests with Docker
npm run test:e2e:relational:docker
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

This project is built on top of the excellent [NestJS Boilerplate](https://github.com/brocoders/nestjs-boilerplate) by [Brocoders](https://brocoders.com/). Special thanks to:

- [Vladyslav Shchepotin](https://github.com/Shchepotin) - Maintenance & Code
- [SergeiLomako](https://github.com/SergeiLomako) - Code
- [Elena Vlasenko](https://github.com/ElenVlass) - Documentation
- [Rodion](https://github.com/sars) - Business Development
