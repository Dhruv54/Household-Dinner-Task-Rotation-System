import connectDB from '@/lib/mongodb';
import Rotation from '@/models/Rotation';
import User from '@/models/User';
import Task from '@/models/Task';
import Dish from '@/models/Dish';
import { withAuth, withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { RotationService } from '@/services/rotationService';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    return await getRotations(req, res);
  } else if (req.method === 'POST') {
    return await createRotation(req, res);
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function getRotations(req, res) {
  try {
    const query = { isActive: true };

    if (req.query.year) {
      query.year = parseInt(req.query.year);
    }

    if (req.query.weekNumber) {
      query.weekNumber = parseInt(req.query.weekNumber);
    }

    const rotations = await Rotation.find(query)
      .populate('assignments.user', 'name email')
      .populate('assignments.task', 'name category')
      .populate('generatedBy', 'name email')
      .sort({ weekStartDate: -1 })
      .limit(20)
      .lean();

    await AuditService.log({
      user: req.user,
      action: 'READ',
      resource: 'Rotation',
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(200).json({ rotations });
  } catch (error) {
    throw error;
  }
}

async function createRotation(req, res) {
  try {
    const { weekStartDate, userIds, taskIds } = req.body;

    if (!weekStartDate || !userIds || !taskIds) {
      return res.status(400).json({ 
        error: 'Missing required fields: weekStartDate, userIds, taskIds' 
      });
    }

    const rotation = await RotationService.generateWeeklyRotation(
      weekStartDate,
      userIds,
      taskIds,
      req.user.id
    );

    await AuditService.log({
      user: req.user,
      action: 'GENERATE_ROTATION',
      resource: 'Rotation',
      resourceId: rotation._id,
      details: { weekStartDate, weekNumber: rotation.weekNumber },
      ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: req.headers['user-agent'],
    });

    return res.status(201).json({ rotation });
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

