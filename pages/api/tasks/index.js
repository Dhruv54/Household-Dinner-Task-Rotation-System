import connectDB from '@/lib/mongodb';
import Task from '@/models/Task';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { taskCreateSchema, paginationSchema } from '@/validators/schemas';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    return await getTasks(req, res);
  } else if (req.method === 'POST') {
    return await createTask(req, res);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getTasks(req, res) {
  try {
    const { page = 1, limit = 50, sortBy = 'name', sortOrder = 'asc' } = 
      await paginationSchema.parseAsync(req.query);

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const query = { isActive: true };

    if (req.query.category) {
      query.category = req.query.category;
    }

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Task.countDocuments(query),
    ]);

    await AuditService.log({
      user: req.user,
      action: 'READ',
      resource: 'Task',
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(200).json({
      tasks,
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

async function createTask(req, res) {
  try {
    const validated = await taskCreateSchema.parseAsync(req.body);
    
    const task = await Task.create(validated);

    await AuditService.log({
      user: req.user,
      action: 'CREATE',
      resource: 'Task',
      resourceId: task._id,
      details: { name: task.name },
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(201).json({ task });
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

