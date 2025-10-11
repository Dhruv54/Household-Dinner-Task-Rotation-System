import connectDB from '@/lib/mongodb';
import { withAuth } from '@/lib/middleware/auth';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { RotationService } from '@/services/rotationService';
// Import models to ensure they're registered
import User from '@/models/User';
import Task from '@/models/Task';
import Dish from '@/models/Dish';
import Rotation from '@/models/Rotation';

async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    const rotation = await RotationService.getCurrentRotation();

    if (!rotation) {
      return res.status(404).json({ 
        error: 'No rotation found for current week' 
      });
    }

    return res.status(200).json({ rotation });
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

export default asyncHandler(withAuth(handler));

