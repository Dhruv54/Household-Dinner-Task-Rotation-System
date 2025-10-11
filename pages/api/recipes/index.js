import connectDB from '@/lib/mongodb';
import Recipe from '@/models/Recipe';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { recipeCreateSchema, paginationSchema } from '@/validators/schemas';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    return await getRecipes(req, res);
  } else if (req.method === 'POST') {
    return await createRecipe(req, res);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getRecipes(req, res) {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = 
      await paginationSchema.parseAsync(req.query);

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    const query = { isActive: true };

    // Search functionality
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    if (req.query.difficulty) {
      query.difficulty = req.query.difficulty;
    }

    if (req.query.cuisine) {
      query.cuisine = req.query.cuisine;
    }

    const [recipes, total] = await Promise.all([
      Recipe.find(query)
        .populate('createdBy', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Recipe.countDocuments(query),
    ]);

    await AuditService.log({
      user: req.user,
      action: 'READ',
      resource: 'Recipe',
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(200).json({
      recipes,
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

async function createRecipe(req, res) {
  try {
    const validated = await recipeCreateSchema.parseAsync(req.body);
    
    const recipe = await Recipe.create({
      ...validated,
      createdBy: req.user.id,
    });

    await AuditService.log({
      user: req.user,
      action: 'CREATE',
      resource: 'Recipe',
      resourceId: recipe._id,
      details: { name: recipe.name },
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(201).json({ recipe });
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

