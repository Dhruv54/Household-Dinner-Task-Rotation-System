import connectDB from '@/lib/mongodb';
import Recipe from '@/models/Recipe';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { recipeUpdateSchema } from '@/validators/schemas';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  const { id } = req.query;

  if (req.method === 'GET') {
    return await getRecipe(req, res, id);
  } else if (req.method === 'PUT') {
    return await updateRecipe(req, res, id);
  } else if (req.method === 'DELETE') {
    return await deleteRecipe(req, res, id);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getRecipe(req, res, id) {
  const recipe = await Recipe.findById(id)
    .populate('createdBy', 'name email')
    .lean();

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'READ',
    resource: 'Recipe',
    resourceId: id,
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ recipe });
}

async function updateRecipe(req, res, id) {
  const validated = await recipeUpdateSchema.parseAsync(req.body);

  const recipe = await Recipe.findByIdAndUpdate(
    id,
    { $set: validated },
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email');

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'UPDATE',
    resource: 'Recipe',
    resourceId: id,
    details: { name: recipe.name },
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ recipe });
}

async function deleteRecipe(req, res, id) {
  const recipe = await Recipe.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  );

  if (!recipe) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'DELETE',
    resource: 'Recipe',
    resourceId: id,
    details: { name: recipe.name },
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ message: 'Recipe deleted successfully' });
}

export default asyncHandler(
  withAuth(async (req, res) => {
    if (['PUT', 'DELETE'].includes(req.method)) {
      return withAdmin(handler)(req, res);
    }
    return handler(req, res);
  })
);
