import connectDB from '@/lib/mongodb';
import Dish from '@/models/Dish';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { dishUpdateSchema } from '@/validators/schemas';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  const { id } = req.query;

  if (req.method === 'GET') {
    return await getDish(req, res, id);
  } else if (req.method === 'PUT') {
    return await updateDish(req, res, id);
  } else if (req.method === 'DELETE') {
    return await deleteDish(req, res, id);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getDish(req, res, id) {
  const dish = await Dish.findById(id)
    .populate('recipe')
    .populate('createdBy', 'name email')
    .lean();

  if (!dish) {
    return res.status(404).json({ error: 'Dish not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'READ',
    resource: 'Dish',
    resourceId: id,
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ dish });
}

async function updateDish(req, res, id) {
  const validated = await dishUpdateSchema.parseAsync(req.body);

  const dish = await Dish.findByIdAndUpdate(
    id,
    { $set: validated },
    { new: true, runValidators: true }
  )
    .populate('recipe')
    .populate('createdBy', 'name email');

  if (!dish) {
    return res.status(404).json({ error: 'Dish not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'UPDATE',
    resource: 'Dish',
    resourceId: id,
    details: { name: dish.name },
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ dish });
}

async function deleteDish(req, res, id) {
  const dish = await Dish.findByIdAndDelete(id);

  if (!dish) {
    return res.status(404).json({ error: 'Dish not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'DELETE',
    resource: 'Dish',
    resourceId: id,
    details: { name: dish.name },
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ message: 'Dish deleted successfully' });
}

export default asyncHandler(
  withAuth(async (req, res) => {
    if (['PUT', 'DELETE'].includes(req.method)) {
      return withAdmin(handler)(req, res);
    }
    return handler(req, res);
  })
);
