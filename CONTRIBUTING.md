# Contributing to Household Dinner Rotation System

Thank you for your interest in contributing! This document provides guidelines and instructions for contributing to this project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Testing Guidelines](#testing-guidelines)
- [Documentation](#documentation)

## Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inclusive environment for all contributors.

### Our Standards

- ✅ Be respectful and inclusive
- ✅ Welcome newcomers and help them learn
- ✅ Accept constructive criticism gracefully
- ✅ Focus on what's best for the community
- ❌ No harassment, trolling, or derogatory comments

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- Git
- MongoDB (Atlas or local)

### Setup Development Environment

1. **Fork the repository**
   ```bash
   # Click "Fork" on GitHub
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/household-dinner-rotation.git
   cd household-dinner-rotation
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/household-dinner-rotation.git
   ```

4. **Install dependencies**
   ```bash
   npm install
   ```

5. **Set up environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

6. **Seed database**
   ```bash
   npm run seed
   ```

7. **Run development server**
   ```bash
   npm run dev
   ```

## Development Workflow

### 1. Create a Branch

```bash
# Update main branch
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name

# Or for bug fixes
git checkout -b fix/bug-description
```

### 2. Make Changes

- Write clean, readable code
- Follow existing code style
- Add comments for complex logic
- Update documentation if needed

### 3. Test Your Changes

```bash
# Run linter
npm run lint

# Run tests
npm test

# Run E2E tests
npm run test:e2e
```

### 4. Commit Changes

```bash
git add .
git commit -m "feat: add new feature"
```

### 5. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 6. Create Pull Request

- Go to GitHub
- Click "New Pull Request"
- Select your branch
- Fill in the PR template
- Submit!

## Coding Standards

### JavaScript/JSX

- Use ES6+ features
- Use functional components with hooks
- Destructure props
- Use meaningful variable names
- Keep functions small and focused

**Good Example:**
```javascript
export default function UserCard({ user, onEdit }) {
  const { name, email, role } = user;
  
  const handleClick = () => {
    onEdit(user.id);
  };
  
  return (
    <div className="card">
      <h3>{name}</h3>
      <p>{email}</p>
      <Badge variant={role === 'admin' ? 'primary' : 'secondary'}>
        {role}
      </Badge>
      <Button onClick={handleClick}>Edit</Button>
    </div>
  );
}
```

### CSS/Tailwind

- Use Tailwind utility classes
- Create custom classes only when necessary
- Follow mobile-first approach
- Use semantic color names

**Good Example:**
```jsx
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
  <h2 className="text-xl font-bold text-gray-900">Title</h2>
  <button className="btn-primary">Action</button>
</div>
```

### API Routes

- Use proper HTTP methods (GET, POST, PUT, DELETE)
- Validate input with Zod
- Use middleware for auth/validation
- Return consistent error format
- Document with comments

**Good Example:**
```javascript
import { withAuth } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { userUpdateSchema } from '@/validators/schemas';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'PUT') {
    const validated = await userUpdateSchema.parseAsync(req.body);
    
    const user = await User.findByIdAndUpdate(
      req.query.id,
      { $set: validated },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.status(200).json({ user });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

export default asyncHandler(withAuth(handler));
```

### Component Structure

```
ComponentName/
├── ComponentName.js       # Main component
├── ComponentName.test.js  # Tests
└── index.js              # Export
```

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding/updating tests
- `chore`: Maintenance tasks

### Examples

```bash
# Feature
git commit -m "feat(rotation): add fairness score calculation"

# Bug fix
git commit -m "fix(auth): resolve login redirect issue"

# Documentation
git commit -m "docs: update deployment guide"

# Breaking change
git commit -m "feat(api)!: change rotation endpoint response format

BREAKING CHANGE: rotation endpoint now returns nested assignments"
```

## Pull Request Process

### PR Checklist

Before submitting a PR, ensure:

- [ ] Code follows project style guidelines
- [ ] All tests pass (`npm test`)
- [ ] E2E tests pass (`npm run test:e2e`)
- [ ] Linter passes (`npm run lint`)
- [ ] Documentation is updated
- [ ] Commit messages follow convention
- [ ] Branch is up to date with main

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How to test these changes

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Tests pass
- [ ] Linter passes
- [ ] Documentation updated
- [ ] Self-review completed
```

### Review Process

1. Automated checks run (CI/CD)
2. Maintainer reviews code
3. Feedback addressed
4. Approval given
5. PR merged

## Testing Guidelines

### Unit Tests

Test individual functions/components:

```javascript
describe('RotationService', () => {
  it('generates valid assignments', () => {
    const result = RotationService.generateLatinSquare(users, tasks, date);
    expect(result).toHaveLength(36);
  });
});
```

### Integration Tests

Test API endpoints:

```javascript
describe('POST /api/users', () => {
  it('creates a new user', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'Test', email: 'test@example.com', password: 'pass123' })
      .expect(201);
    
    expect(res.body.user.name).toBe('Test');
  });
});
```

### E2E Tests

Test user flows:

```javascript
test('user can log in and view dashboard', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[type="email"]', 'admin@household.com');
  await page.fill('input[type="password"]', 'admin123');
  await page.click('button[type="submit"]');
  
  await expect(page).toHaveURL('/');
  await expect(page.locator('h1')).toContainText('Dashboard');
});
```

### Coverage

Maintain > 70% coverage:

```bash
npm test -- --coverage
```

## Documentation

### Code Comments

Add comments for:
- Complex algorithms
- Non-obvious decisions
- Important warnings
- API usage examples

### JSDoc

Document functions:

```javascript
/**
 * Generate a fair weekly rotation using Latin Square algorithm
 * @param {Date} weekStartDate - Start date of the week (Monday)
 * @param {string[]} userIds - Array of 6 user IDs
 * @param {string[]} taskIds - Array of 6 task IDs
 * @param {string} generatedBy - ID of user generating rotation
 * @returns {Promise<Rotation>} The created rotation document
 * @throws {Error} If rotation already exists or invalid input
 */
async function generateWeeklyRotation(weekStartDate, userIds, taskIds, generatedBy) {
  // Implementation
}
```

### README Updates

Update README.md if you:
- Add new features
- Change setup process
- Modify API endpoints
- Update dependencies

## Questions?

- 💬 Open a discussion on GitHub
- 📧 Email the maintainers
- 📖 Check existing issues

## Thank You!

Your contributions make this project better for everyone. We appreciate your time and effort! 🎉

