# 🚀 Deployment Guide

This guide covers deploying your Household Dinner Rotation System to production.

## Table of Contents

- [Prerequisites](#prerequisites)
- [MongoDB Atlas Setup](#mongodb-atlas-setup)
- [Vercel Deployment](#vercel-deployment)
- [Environment Variables](#environment-variables)
- [Google Apps Script Setup](#google-apps-script-setup)
- [Post-Deployment Checklist](#post-deployment-checklist)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying, ensure you have:

- ✅ A GitHub account
- ✅ A Vercel account (free tier available)
- ✅ A MongoDB Atlas account (free tier available)
- ✅ A Sentry account (optional, for monitoring)
- ✅ A Google account (for Apps Script)

## MongoDB Atlas Setup

### 1. Create a Cluster

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Sign up or log in
3. Click "Build a Database"
4. Choose "Shared" (free tier)
5. Select a cloud provider and region (preferably close to your users)
6. Name your cluster (e.g., "household-rotation")
7. Click "Create Cluster"

### 2. Create a Database User

1. Go to "Database Access" in the left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Enter username and password (save these securely!)
5. Set role to "Read and write to any database"
6. Click "Add User"

### 3. Configure Network Access

1. Go to "Network Access" in the left sidebar
2. Click "Add IP Address"
3. Choose "Allow Access from Anywhere" (for serverless deployments)
4. Or add specific IPs if you know them
5. Click "Confirm"

### 4. Get Connection String

1. Go to "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with `household-rotation`

Example:

```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/household-rotation?retryWrites=true&w=majority
```

## Vercel Deployment

### Method 1: Import from GitHub (Recommended)

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/household-rotation.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Configure project settings:
     - Framework Preset: Next.js
     - Root Directory: ./
     - Build Command: `npm run build`
     - Output Directory: .next

3. **Add Environment Variables** (see section below)

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app is live! 🎉

### Method 2: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy to production
vercel --prod
```

## Environment Variables

Add these in Vercel Dashboard → Settings → Environment Variables:

### Required Variables

```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/household-rotation

# NextAuth
NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>

# API Security
API_SECRET_KEY=<generate-with-openssl-rand-base64-32>
CSRF_SECRET=<generate-with-openssl-rand-base64-32>

# Environment
NODE_ENV=production
```

### Optional Variables

```env
# Sentry (Monitoring)
NEXT_PUBLIC_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
SENTRY_AUTH_TOKEN=xxxxx

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MS=900000
```

### Generate Secrets

```bash
# On Linux/Mac
openssl rand -base64 32

# Or use this Node.js command
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Google Apps Script Setup

### 1. Create Apps Script Project

1. Go to [script.google.com](https://script.google.com)
2. Click "New Project"
3. Copy code from `scripts/google-apps-script.gs`
4. Paste into the editor
5. Save (Ctrl+S or Cmd+S)

### 2. Add Script Properties

1. Click on "Project Settings" (gear icon)
2. Scroll to "Script Properties"
3. Click "Add Script Property"
4. Add:
   - **Property**: `API_URL`
   - **Value**: `https://your-app.vercel.app`
5. Add another:
   - **Property**: `API_KEY`
   - **Value**: Your `API_SECRET_KEY` from Vercel

### 3. Test the Setup

1. Select function: `testEmailSetup`
2. Click "Run"
3. Authorize the script (first time only)
4. Check logs (Ctrl+Enter or View → Logs)

### 4. Create Trigger

1. Click "Triggers" (clock icon on left)
2. Click "Add Trigger"
3. Configure:
   - **Function**: `sendDailyTaskEmail`
   - **Event source**: Time-driven
   - **Type of time-based trigger**: Day timer
   - **Time of day**: 10am to 11am
   - **Timezone**: Asia/Kolkata (IST)
4. Save

### 5. Test Email

1. Ensure you have a rotation in your database
2. Run `sendDailyTaskEmail` function manually
3. Check if emails are sent

## Post-Deployment Checklist

### Initial Setup

- [ ] Database is accessible and seeded
- [ ] Admin user can log in
- [ ] Member users can log in
- [ ] All pages load correctly
- [ ] API endpoints respond correctly

### Security

- [ ] HTTPS is enabled (automatic on Vercel)
- [ ] Environment variables are set
- [ ] Secrets are not exposed in client-side code
- [ ] CORS is properly configured
- [ ] Rate limiting is working

### Functionality

- [ ] Generate a rotation successfully
- [ ] View rotation on dashboard
- [ ] Create and view recipes
- [ ] Generate reports
- [ ] Google Apps Script sends emails

### Performance

- [ ] Pages load in < 3 seconds
- [ ] Images are optimized
- [ ] Database queries are efficient
- [ ] API responses are fast

## Monitoring

### Sentry Setup

1. **Create Sentry Project**
   - Go to [sentry.io](https://sentry.io)
   - Create a new project
   - Select "Next.js"
   - Copy the DSN

2. **Add to Vercel**
   - Add `NEXT_PUBLIC_SENTRY_DSN` environment variable
   - Redeploy

3. **Verify**
   - Trigger an error intentionally
   - Check Sentry dashboard

### Application Insights

Monitor these metrics:

- **Error Rate**: Should be < 1%
- **Response Time**: Should be < 500ms
- **Database Connections**: Monitor connection pool
- **Failed Logins**: Track suspicious activity

### MongoDB Atlas Monitoring

1. Go to MongoDB Atlas dashboard
2. Click "Metrics" tab
3. Monitor:
   - Operations per second
   - Connection count
   - Storage size
   - Network traffic

## Troubleshooting

### Build Fails

**Error**: "Module not found"

```bash
# Solution: Clear cache and rebuild
vercel --force
```

**Error**: "Environment variable missing"

```bash
# Solution: Check all required env vars are set in Vercel
```

### Database Connection Fails

**Error**: "MongoNetworkError"

```bash
# Solutions:
# 1. Check MongoDB Atlas network access (allow all IPs for Vercel)
# 2. Verify connection string is correct
# 3. Ensure database user has correct permissions
```

### Authentication Issues

**Error**: "Invalid credentials"

```bash
# Solutions:
# 1. Verify NEXTAUTH_URL matches your domain
# 2. Check NEXTAUTH_SECRET is set
# 3. Clear cookies and try again
```

### Google Apps Script Not Sending Emails

**Error**: "API returned 401"

```bash
# Solutions:
# 1. Verify API_KEY matches your deployed API_SECRET_KEY
# 2. Check API_URL is correct (no trailing slash)
# 3. Ensure /api/rotation/today endpoint is accessible
```

**Error**: "No assignments for today"

```bash
# Solutions:
# 1. Generate a rotation in your app
# 2. Check rotation covers current date
# 3. Verify database has active users and tasks
```

### Performance Issues

**Slow Page Loads**

```bash
# Solutions:
# 1. Enable Next.js Image Optimization
# 2. Implement caching strategies
# 3. Optimize database queries (add indexes)
# 4. Use Vercel Analytics to identify bottlenecks
```

## Scaling Considerations

### When Your App Grows

1. **Database Scaling**
   - Upgrade to MongoDB Atlas M10+ tier
   - Add read replicas
   - Implement database sharding

2. **Caching**
   - Add Redis for session storage
   - Implement API response caching
   - Use Vercel Edge Caching

3. **CDN**
   - Enable Vercel CDN for static assets
   - Optimize images with next/image

4. **Monitoring**
   - Set up alerts for errors
   - Monitor response times
   - Track user behavior

## Support

Need help? Check:

- 📚 [Next.js Documentation](https://nextjs.org/docs)
- 📚 [Vercel Documentation](https://vercel.com/docs)
- 📚 [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com)
- 💬 Open an issue on GitHub

---

**Congratulations on deploying your app! 🎉**
