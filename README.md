# 🍽️ Household Dinner Task Rotation System

A comprehensive, production-ready **Next.js + MongoDB Atlas** application for managing household dinner task rotations. Built with modern web technologies, secure authentication, role-based access control, and automated email notifications.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Database Models](#database-models)
- [API Endpoints](#api-endpoints)
- [Authentication & Authorization](#authentication--authorization)
- [Rotation Algorithm](#rotation-algorithm)
- [Testing](#testing)
- [Deployment](#deployment)
- [Google Apps Script Setup](#google-apps-script-setup)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Functionality

- ✅ **Weekly Task Rotation**: Automatically generate fair task rotations for 6 users across 6 tasks (Monday-Saturday)
- ✅ **Role-Based Access Control**: Admin (CRUD everything) and Member (view-only) roles
- ✅ **Recipe Management**: Create and manage recipes linked to dishes
- ✅ **Task Tracking**: Monitor task completion status and progress
- ✅ **Reporting & Analytics**: Generate performance reports with insights
- ✅ **Audit Logging**: Track all system actions for accountability

### User Experience

- 📱 **Responsive Design**: Mobile-first UI with Tailwind CSS
- 🎨 **Modern UI Components**: Built with Framer Motion animations
- 📊 **Data Visualization**: Interactive charts with Recharts
- 🎯 **Intuitive Navigation**: Sidebar navigation with Lucide icons

### Security & Quality

- 🔐 **Secure Authentication**: NextAuth with bcrypt password hashing
- 🛡️ **Security Headers**: CSP, CSRF protection, rate limiting
- ✅ **Input Validation**: Zod schema validation
- 📝 **Error Monitoring**: Sentry integration
- 🧪 **Comprehensive Testing**: Jest, Supertest, Playwright
- 🚀 **CI/CD Pipeline**: GitHub Actions with automated testing

### Automation

- 📧 **Daily Email Notifications**: Google Apps Script sends task reminders at 10:00 AM IST
- 🔄 **Auto-Rotation Generation**: Fair Latin Square algorithm
- 📈 **Automated Reports**: Weekly performance summaries

## 🛠️ Tech Stack

### Frontend

- **Framework**: Next.js 14 (React 18)
- **Styling**: Tailwind CSS
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **Charts**: Recharts
- **Form Handling**: React Hooks

### Backend

- **Runtime**: Node.js 18+
- **Database**: MongoDB Atlas with Mongoose
- **Authentication**: NextAuth.js
- **Validation**: Zod
- **Security**: Helmet, CSRF tokens, Rate limiting

### Testing & Quality

- **Unit/Integration**: Jest + React Testing Library
- **API Testing**: Supertest
- **E2E Testing**: Playwright
- **Linting**: ESLint + Prettier
- **Pre-commit Hooks**: Husky + lint-staged

### DevOps

- **CI/CD**: GitHub Actions
- **Monitoring**: Sentry
- **Email**: Google Apps Script

## 🏗️ Architecture

The project follows SOLID principles and clean architecture:

```
├── components/           # Reusable UI components
│   ├── Layout/          # Layout components (Sidebar, Header)
│   ├── UI/              # Base UI components (Button, Card, Table)
│   └── Charts/          # Data visualization components
├── lib/                 # Core utilities and helpers
│   └── middleware/      # Express-style middleware
├── models/              # Mongoose schemas
├── pages/               # Next.js pages and API routes
│   ├── api/            # API endpoints
│   └── *.js            # Page components
├── services/            # Business logic layer
├── validators/          # Zod validation schemas
├── scripts/             # Utility scripts (seed, migration)
├── __tests__/           # Unit and integration tests
├── e2e/                 # End-to-end tests
└── .github/workflows/   # CI/CD pipelines
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- MongoDB Atlas account (or local MongoDB)
- Git

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/household-dinner-rotation.git
   cd household-dinner-rotation
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` with your configuration:

   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/household-rotation
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-secret-here
   API_SECRET_KEY=your-api-key-here
   ```

4. **Seed the database**

   ```bash
   npm run seed
   ```

   This creates:
   - 1 admin user (admin@household.com / admin123)
   - 5 member users (member1@household.com to member5@household.com / member123)
   - 6 tasks (Cooking, Groceries, Cutting, CleaningKitchen, CleaningOther, DecideDish)
   - 3 sample recipes

5. **Run the development server**

   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## ⚙️ Configuration

### Environment Variables

| Variable                 | Description                               | Required |
| ------------------------ | ----------------------------------------- | -------- |
| `MONGODB_URI`            | MongoDB Atlas connection string           | Yes      |
| `NEXTAUTH_URL`           | App URL (http://localhost:3000 for dev)   | Yes      |
| `NEXTAUTH_SECRET`        | Secret for JWT signing                    | Yes      |
| `API_SECRET_KEY`         | Key for Google Apps Script API access     | Yes      |
| `CSRF_SECRET`            | Secret for CSRF token generation          | Yes      |
| `NEXT_PUBLIC_SENTRY_DSN` | Sentry DSN for error tracking             | No       |
| `RATE_LIMIT_MAX`         | Max requests per window (default: 100)    | No       |
| `RATE_LIMIT_WINDOW_MS`   | Rate limit window in ms (default: 900000) | No       |

### Generate Secrets

```bash
# Generate NEXTAUTH_SECRET
openssl rand -base64 32

# Generate API_SECRET_KEY
openssl rand -base64 32

# Generate CSRF_SECRET
openssl rand -base64 32
```

## 📊 Database Models

### User

```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: 'admin' | 'member',
  phoneNumber: String,
  preferences: {
    dietaryRestrictions: [String],
    favoriteRecipes: [ObjectId],
    notifications: { email: Boolean, push: Boolean }
  },
  isActive: Boolean,
  lastLogin: Date
}
```

### Task

```javascript
{
  name: 'Cooking' | 'Groceries' | 'Cutting' | 'CleaningKitchen' | 'CleaningOther' | 'DecideDish',
  description: String,
  estimatedDuration: Number,
  priority: 'Low' | 'Medium' | 'High',
  category: 'Preparation' | 'Cooking' | 'Cleaning' | 'Planning',
  isActive: Boolean
}
```

### Rotation

```javascript
{
  weekStartDate: Date,
  weekEndDate: Date,
  weekNumber: Number,
  year: Number,
  assignments: [{
    user: ObjectId,
    task: ObjectId,
    dayOfWeek: String,
    date: Date,
    status: 'pending' | 'in-progress' | 'completed' | 'skipped',
    dish: ObjectId,
    notes: String,
    completedAt: Date
  }],
  isActive: Boolean,
  generatedBy: ObjectId,
  metadata: {
    fairnessScore: Number,
    totalSwaps: Number,
    conflicts: [String]
  }
}
```

[See full models documentation in `/models` directory]

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/signin` - Sign in
- `POST /api/auth/signout` - Sign out

### Users (Admin only for POST/PUT/DELETE)

- `GET /api/users` - List all users
- `GET /api/users/[id]` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user

### Recipes (Admin only for POST/PUT/DELETE)

- `GET /api/recipes` - List recipes
- `GET /api/recipes/[id]` - Get recipe by ID
- `POST /api/recipes` - Create recipe
- `PUT /api/recipes/[id]` - Update recipe
- `DELETE /api/recipes/[id]` - Delete recipe

### Tasks (Admin only for POST/PUT/DELETE)

- `GET /api/tasks` - List tasks
- `POST /api/tasks` - Create task

### Rotation (Admin only for POST)

- `GET /api/rotation` - List rotations
- `GET /api/rotation/current` - Get current week's rotation
- `GET /api/rotation/today` - Get today's assignments (public with API key)
- `POST /api/rotation` - Generate new rotation

### Reports (Admin only for POST)

- `GET /api/reports` - List reports
- `POST /api/reports` - Generate report

### Dishes (Admin only for POST/PUT/DELETE)

- `GET /api/dishes` - List dishes
- `GET /api/dishes/[id]` - Get dish by ID
- `POST /api/dishes` - Create dish
- `PUT /api/dishes/[id]` - Update dish
- `DELETE /api/dishes/[id]` - Delete dish

## 🔐 Authentication & Authorization

### NextAuth Configuration

The app uses NextAuth with credentials provider:

```javascript
// Login
const result = await signIn('credentials', {
  email: 'user@example.com',
  password: 'password',
  redirect: false,
});
```

### Role-Based Access

- **Admin**: Full CRUD access to all resources
- **Member**: Read-only access (view dashboards, rotations, recipes)

Middleware automatically enforces permissions:

```javascript
// Requires authentication
export default withAuth(handler);

// Requires admin role
export default withAdmin(handler);
```

## 🔄 Rotation Algorithm

The system uses a **Latin Square algorithm** to ensure fair task distribution:

### Features

- Each user gets each task exactly once per week
- Randomized assignment order for variety
- Fairness score calculation (0-100)
- Prevents consecutive same-task assignments
- Handles 6 users × 6 tasks × 6 days (Monday-Saturday)
- Sunday is a rest day

### Example Output

```
Monday:    User1→Cooking, User2→Groceries, User3→Cutting, ...
Tuesday:   User1→Groceries, User2→Cutting, User3→Cleaning, ...
Wednesday: User1→Cutting, User2→Cleaning, User3→Cooking, ...
...
```

## 🧪 Testing

### Run All Tests

```bash
# Unit and integration tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm test -- --coverage

# E2E tests
npm run test:e2e

# E2E with UI
npm run test:e2e:ui
```

### Test Structure

```
__tests__/
  ├── pages/             # Page component tests
  ├── services/          # Business logic tests
  └── api/               # API endpoint tests

e2e/
  ├── auth.spec.js       # Authentication flows
  └── navigation.spec.js # Navigation tests
```

### Coverage Goals

- **Lines**: 70%+
- **Functions**: 70%+
- **Branches**: 70%+
- **Statements**: 70%+

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**

   ```bash
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your repository
   - Add environment variables
   - Deploy

3. **Configure Environment Variables**
   Add all variables from `.env.example` in Vercel dashboard

### Docker (Alternative)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t household-rotation .
docker run -p 3000:3000 --env-file .env.local household-rotation
```

## 📧 Google Apps Script Setup

### Step 1: Create Apps Script Project

1. Go to [script.google.com](https://script.google.com)
2. Create a new project
3. Copy code from `scripts/google-apps-script.gs`
4. Paste into the script editor

### Step 2: Configure Script Properties

1. Click **Project Settings** (gear icon)
2. Scroll to **Script Properties**
3. Add properties:
   - `API_URL`: Your deployed app URL (e.g., `https://your-app.vercel.app`)
   - `API_KEY`: Your `API_SECRET_KEY` from environment variables

### Step 3: Set Up Trigger

1. Click **Triggers** (clock icon)
2. Click **Add Trigger**
3. Configure:
   - Function: `sendDailyTaskEmail`
   - Event source: Time-driven
   - Type: Day timer
   - Time: 10:00 AM - 11:00 AM
   - Timezone: Asia/Kolkata (IST)
4. Save

### Step 4: Test

Run `testEmailSetup()` function to verify configuration.

## 🛡️ Security

### Implemented Measures

1. **Authentication**
   - Secure password hashing with bcrypt (12 rounds)
   - JWT-based sessions with NextAuth
   - Secure cookie configuration

2. **Authorization**
   - Role-based access control (RBAC)
   - API route protection middleware
   - Resource-level permissions

3. **API Security**
   - CSRF token validation
   - Rate limiting (100 req/15min)
   - API key authentication for external access
   - Input validation with Zod

4. **Headers**
   - Content Security Policy (CSP)
   - HSTS (Strict-Transport-Security)
   - X-Frame-Options: SAMEORIGIN
   - X-Content-Type-Options: nosniff
   - X-XSS-Protection

5. **Database**
   - Mongoose query sanitization
   - Connection pooling
   - Audit logging

6. **Monitoring**
   - Sentry error tracking
   - Audit log for all actions
   - Failed login attempt tracking

### Security Best Practices

- ✅ Never commit `.env` files
- ✅ Rotate secrets regularly
- ✅ Use HTTPS in production
- ✅ Keep dependencies updated
- ✅ Review audit logs regularly
- ✅ Enable 2FA for admin accounts

## 📝 Scripts

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run lint:fix     # Fix linting issues
npm run type-check   # TypeScript type checking

# Testing
npm test             # Run Jest tests
npm run test:watch   # Watch mode
npm run test:e2e     # Run Playwright tests

# Database
npm run seed         # Seed database with sample data

# Security
npm audit            # Check for vulnerabilities
npm run audit        # Run npm audit
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Standards

- Follow ESLint configuration
- Write tests for new features
- Update documentation
- Use conventional commits

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

Built with ❤️ for household task management

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- MongoDB for the database platform
- Vercel for hosting
- All open-source contributors

---

**Need Help?** Open an issue or contact the maintainers.

**Happy Cooking! 🍳**
