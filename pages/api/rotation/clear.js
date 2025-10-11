import connectDB from '@/lib/mongodb';
import { withAdmin } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { RotationService } from '@/services/rotationService';
import { AuditService } from '@/services/auditService';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'DELETE') {
    try {
      const result = await RotationService.deleteAllRotations();

      await AuditService.log({
        user: req.user,
        action: 'DELETE',
        resource: 'Rotation',
        details: { deletedCount: result.deletedCount },
        ipAddress: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
        userAgent: req.headers['user-agent'],
      });

      return res.status(200).json({
        message: 'All rotations cleared successfully',
        deletedCount: result.deletedCount,
      });
    } catch (error) {
      throw error;
    }
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

export default asyncHandler(withAdmin(handler));

