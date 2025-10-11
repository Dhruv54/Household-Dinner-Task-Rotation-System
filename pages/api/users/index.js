import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { userCreateSchema, paginationSchema } from '@/validators/schemas';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    return await getUsers(req, res);
  } else if (req.method === 'POST') {
    return await createUser(req, res);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

// GET /api/users - Get all users (paginated)
async function getUsers(req, res) {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = 
      await paginationSchema.parseAsync(req.query);

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const [users, total] = await Promise.all([
      User.find()
        .select('-password')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(),
    ]);

    await AuditService.log({
      user: req.user,
      action: 'READ',
      resource: 'User',
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(200).json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    throw error;
  }
}

// POST /api/users - Create a new user (admin only)
async function createUser(req, res) {
  try {
    const validated = await userCreateSchema.parseAsync(req.body);
    
    const existingUser = await User.findOne({ email: validated.email });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const user = await User.create(validated);

    await AuditService.log({
      user: req.user,
      action: 'CREATE',
      resource: 'User',
      resourceId: user._id,
      details: { email: user.email, role: user.role },
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(201).json({ user });
  } catch (error) {
    throw error;
  }
}

export default asyncHandler(withAuth(async (req, res) => {
  if (req.method === 'POST') {
    return withAdmin(handler)(req, res);
  }
  return handler(req, res);
}));

