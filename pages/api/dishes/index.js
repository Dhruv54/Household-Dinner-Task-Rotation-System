import connectDB from '@/lib/mongodb';
import Dish from '@/models/Dish';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { dishCreateSchema, paginationSchema } from '@/validators/schemas';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    return await getDishes(req, res);
  } else if (req.method === 'POST') {
    return await createDish(req, res);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getDishes(req, res) {
  try {
    const { page = 1, limit = 10, sortBy = 'scheduledDate', sortOrder = 'desc' } = 
      await paginationSchema.parseAsync(req.query);

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const query = {};

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.startDate || req.query.endDate) {
      query.scheduledDate = {};
      if (req.query.startDate) {
        query.scheduledDate.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.scheduledDate.$lte = new Date(req.query.endDate);
      }
    }

    const [dishes, total] = await Promise.all([
      Dish.find(query)
        .populate('recipe', 'name description prepTime cookTime')
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Dish.countDocuments(query),
    ]);

    await AuditService.log({
      user: req.user,
      action: 'READ',
      resource: 'Dish',
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(200).json({
      dishes,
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

async function createDish(req, res) {
  try {
    const validated = await dishCreateSchema.parseAsync(req.body);
    
    const dish = await Dish.create({
      ...validated,
      createdBy: req.user.id,
    });

    await AuditService.log({
      user: req.user,
      action: 'CREATE',
      resource: 'Dish',
      resourceId: dish._id,
      details: { name: dish.name, scheduledDate: dish.scheduledDate },
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(201).json({ dish });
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

