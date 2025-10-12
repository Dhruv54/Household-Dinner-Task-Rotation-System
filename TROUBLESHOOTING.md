# 🔧 Troubleshooting Guide

## Login Issues: "Invalid email or password"

If you're getting a 401 error and "Invalid email or password" message, follow these steps:

### Step 1: Verify Environment Variables

Create `.env.local` file in the root directory:

```bash
# MongoDB Connection (IMPORTANT!)
MONGODB_URI=mongodb://localhost:27017/household-rotation

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-minimum-32-characters-long

# API Security
API_SECRET_KEY=your-api-key-here
CSRF_SECRET=your-csrf-secret-here

# Environment
NODE_ENV=development
```

**Generate secure secrets:**

```bash
# On Mac/Linux
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### Step 2: Verify Database Connection

Run the verification script:

```bash
npm run verify-db
```

This will check:

- ✅ MongoDB connection
- ✅ Available collections
- ✅ User count
- ✅ Admin user exists

**Expected output:**

```
✅ Successfully connected to MongoDB!
📦 Available collections:
   - users
   - tasks
   - recipes
✅ Admin user found!
   Email: admin@household.com
   Role: admin
```

### Step 3: Seed the Database

If no users are found, run:

```bash
npm run seed
```

**Expected output:**

```
✅ Connected to MongoDB
🗑️  Cleared existing data
✅ Created admin user
✅ Created 5 member users
✅ Created 6 tasks
✅ Created 3 sample recipes
```

### Step 4: Restart Development Server

After seeding, restart your server:

```bash
# Stop the server (Ctrl+C)
npm run dev
```

### Step 5: Try Logging In

Navigate to: http://localhost:3000/login

**Credentials:**

- Email: `admin@household.com`
- Password: `admin123`

---

## Common Issues & Solutions

### Issue: "Cannot connect to MongoDB"

**Symptoms:**

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solutions:**

#### Option 1: Use MongoDB Atlas (Recommended)

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a free cluster
3. Create a database user
4. Whitelist all IPs: `0.0.0.0/0`
5. Get connection string
6. Update `.env.local`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/household-rotation
   ```

#### Option 2: Install MongoDB Locally

**On Mac:**

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**On Ubuntu:**

```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**On Windows:**

- Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
- Run installer
- Start MongoDB service

### Issue: "User not found after seeding"

**Solution:**

1. Check if database was actually seeded:

   ```bash
   npm run verify-db
   ```

2. If not, clear and re-seed:

   ```bash
   npm run seed
   ```

3. Verify the models are loading correctly by checking the console logs

### Issue: "NEXTAUTH_SECRET not set"

**Symptoms:**

```
Error: Please define NEXTAUTH_SECRET environment variable
```

**Solution:**

1. Generate a secret:

   ```bash
   openssl rand -base64 32
   ```

2. Add to `.env.local`:

   ```
   NEXTAUTH_SECRET=your-generated-secret-here
   ```

3. Restart server

### Issue: Password comparison fails silently

**Check:**

1. Verify bcrypt is installed:

   ```bash
   npm list bcryptjs
   ```

2. If not installed:

   ```bash
   npm install bcryptjs
   ```

3. Re-seed the database:
   ```bash
   npm run seed
   ```

### Issue: "Port 3000 already in use"

**Solution:**

**On Mac/Linux:**

```bash
lsof -ti:3000 | xargs kill -9
```

**On Windows:**

```bash
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

**Or use different port:**

```bash
PORT=3001 npm run dev
```

---

## Debug Mode

Enable detailed logging:

### 1. Update `.env.local`:

```bash
NODE_ENV=development
DEBUG=*
```

### 2. Check Network Tab in Browser

Open DevTools → Network → Check the response from:

```
POST /api/auth/callback/credentials
```

**Expected successful response:**

```json
{
  "url": "http://localhost:3000/"
}
```

**Error response (401):**

```json
{
  "error": "CredentialsSignin"
}
```

### 3. Check Server Console

Look for these messages:

```
✅ Connected to MongoDB
✅ User found: admin@household.com
✅ Password verified
```

If you see:

```
❌ User not found
```

→ Run `npm run seed`

If you see:

```
❌ Password invalid
```

→ User exists but password is wrong. Re-seed database.

---

## Manual Database Check

If automated scripts aren't working, manually check your database:

### Using MongoDB Compass (GUI)

1. Download [MongoDB Compass](https://www.mongodb.com/products/compass)
2. Connect to your MongoDB URI
3. Navigate to `household-rotation` database
4. Check `users` collection
5. Verify admin user exists with hashed password

### Using MongoDB Shell

```bash
mongosh "your-mongodb-uri"

use household-rotation
db.users.find({ email: "admin@household.com" })
```

**Expected output:**

```javascript
{
  _id: ObjectId("..."),
  name: "Admin User",
  email: "admin@household.com",
  password: "$2a$12$...", // Should be a bcrypt hash
  role: "admin",
  isActive: true
}
```

---

## Still Having Issues?

### Checklist:

- [ ] `.env.local` file exists in root directory
- [ ] `MONGODB_URI` is set correctly
- [ ] `NEXTAUTH_SECRET` is set (at least 32 characters)
- [ ] MongoDB is running (Atlas or local)
- [ ] Database is seeded (`npm run seed`)
- [ ] Server is restarted after changes
- [ ] Using correct credentials: `admin@household.com` / `admin123`
- [ ] No console errors in browser DevTools
- [ ] No errors in terminal where server is running

### Get Help:

1. Run diagnostic:

   ```bash
   npm run verify-db
   ```

2. Check server logs in terminal

3. Check browser console (F12)

4. Open an issue on GitHub with:
   - Error messages
   - Output from `npm run verify-db`
   - Your `.env.local` (without actual secrets!)
   - Node.js version (`node --version`)
   - npm version (`npm --version`)

---

## Quick Reset

If everything is broken, start fresh:

```bash
# 1. Stop server (Ctrl+C)

# 2. Clear and reinstall
rm -rf node_modules .next
npm install

# 3. Re-seed database
npm run seed

# 4. Restart server
npm run dev

# 5. Try login at http://localhost:3000/login
```

---

**Remember:** The default credentials after seeding are:

- **Email:** `admin@household.com`
- **Password:** `admin123`

If these don't work, the database wasn't seeded properly. Run `npm run seed` again.
