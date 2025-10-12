# 🚀 Quick Start Guide

Get your Household Dinner Rotation System running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (free tier)
- A code editor

## 5-Minute Setup

### 1. Clone and Install (1 min)

```bash
# Clone the repository
git clone https://github.com/yourusername/household-dinner-rotation.git
cd household-dinner-rotation

# Install dependencies
npm install
```

### 2. Configure Environment (2 min)

Create `.env.local`:

```bash
# MongoDB Atlas (get from MongoDB Atlas dashboard)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/household-rotation

# Generate these with: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-generated-secret-1
API_SECRET_KEY=your-generated-secret-2
CSRF_SECRET=your-generated-secret-3

# Optional
NODE_ENV=development
```

**Quick secret generation:**

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 3. Seed Database (1 min)

```bash
npm run seed
```

This creates:

- ✅ 1 admin user: `admin@household.com` / `admin123`
- ✅ 5 member users: `member1@household.com` to `member5@household.com` / `member123`
- ✅ 6 tasks (Cooking, Groceries, Cutting, etc.)
- ✅ 3 sample recipes

### 4. Start Development Server (1 min)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

## First Steps

### 1. Login

- Go to http://localhost:3000/login
- Use: `admin@household.com` / `admin123`

### 2. Generate Your First Rotation

- Click **Rotation** in sidebar
- Click **Generate Rotation** button
- View the weekly task assignments

### 3. Explore Features

- 📊 **Dashboard**: See today's tasks and stats
- 🍳 **Recipes**: Browse and manage recipes
- 📅 **Rotation**: View task assignments
- 📈 **Reports**: Generate performance reports
- 👥 **Users**: Manage household members
- ⚙️ **Settings**: Update your profile

## Common Tasks

### Add a New User (Admin Only)

```bash
# Via UI: Users → Add User
# Or via API:
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@household.com",
    "password": "secure123",
    "role": "member"
  }'
```

### Create a Recipe (Admin Only)

Navigate to **Recipes** → **Add Recipe** and fill in:

- Name
- Description
- Ingredients
- Instructions
- Prep/Cook time
- Servings

### Generate Weekly Rotation (Admin Only)

1. Go to **Rotation** page
2. Click **Generate Rotation**
3. System automatically assigns tasks fairly
4. View assignments by day

## Testing

```bash
# Run all tests
npm test

# Run specific test file
npm test -- UserService.test.js

# Run with coverage
npm test -- --coverage

# Run E2E tests
npm run test:e2e
```

## Troubleshooting

### "Cannot connect to MongoDB"

**Solution**: Check your `MONGODB_URI` in `.env.local`

- Ensure IP is whitelisted in MongoDB Atlas
- Verify username/password are correct

### "Authentication failed"

**Solution**:

```bash
# Re-seed the database
npm run seed
```

### "Port 3000 is already in use"

**Solution**:

```bash
# Kill process on port 3000
# On Mac/Linux:
lsof -ti:3000 | xargs kill -9

# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different port:
PORT=3001 npm run dev
```

### Build errors

**Solution**:

```bash
# Clear cache and reinstall
rm -rf node_modules .next
npm install
npm run dev
```

## Project Structure

```
household-dinner-rotation/
├── components/         # React components
├── pages/             # Next.js pages & API routes
├── models/            # MongoDB schemas
├── lib/               # Utilities & middleware
├── services/          # Business logic
├── validators/        # Input validation
├── scripts/           # Helper scripts
└── __tests__/         # Tests
```

## Next Steps

1. **Customize**: Edit tasks in database to match your needs
2. **Deploy**: Follow [DEPLOYMENT.md](./DEPLOYMENT.md) to deploy to Vercel
3. **Set up Emails**: Configure Google Apps Script (see [README.md](./README.md))
4. **Invite Members**: Add your household members
5. **Start Rotating**: Generate your first real weekly rotation!

## Key Commands

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server
npm test             # Run tests
npm run lint         # Lint code
npm run seed         # Seed database
```

## Need Help?

- 📚 Read the full [README.md](./README.md)
- 🚀 Check [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment
- 🤝 See [CONTRIBUTING.md](./CONTRIBUTING.md) to contribute
- 💬 Open an issue on GitHub

## Development Workflow

```bash
# 1. Create a feature branch
git checkout -b feature/my-feature

# 2. Make changes and test
npm test
npm run lint

# 3. Commit changes
git commit -m "feat: add my feature"

# 4. Push and create PR
git push origin feature/my-feature
```

## Production Deployment

**Quick Deploy to Vercel:**

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy!

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

---

**You're all set! Happy rotating! 🎉**

Need help? Check the [README](./README.md) or open an issue.
