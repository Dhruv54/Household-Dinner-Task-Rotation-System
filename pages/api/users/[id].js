import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { userUpdateSchema } from '@/validators/schemas';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  const { id } = req.query;

  if (req.method === 'GET') {
    return await getUser(req, res, id);
  } else if (req.method === 'PUT') {
    return await updateUser(req, res, id);
  } else if (req.method === 'DELETE') {
    return await deleteUser(req, res, id);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getUser(req, res, id) {
  const user = await User.findById(id).select('-password').lean();

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'READ',
    resource: 'User',
    resourceId: id,
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ user });
}

async function updateUser(req, res, id) {
  const validated = await userUpdateSchema.parseAsync(req.body);

  const user = await User.findByIdAndUpdate(
    id,
    { $set: validated },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'UPDATE',
    resource: 'User',
    resourceId: id,
    details: validated,
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ user });
}

async function deleteUser(req, res, id) {
  const user = await User.findByIdAndDelete(id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  await AuditService.log({
    user: req.user,
    action: 'DELETE',
    resource: 'User',
    resourceId: id,
    details: { email: user.email },
    ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
    userAgent: req.headers['user-agent'],
  });

  return res.status(200).json({ message: 'User deleted successfully' });
}

export default asyncHandler(
  withAuth(async (req, res) => {
    if (['PUT', 'DELETE'].includes(req.method)) {
      return withAdmin(handler)(req, res);
    }
    return handler(req, res);
  })
);
