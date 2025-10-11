import connectDB from '@/lib/mongodb';
import { asyncHandler } from '@/lib/middleware/errorHandler';
import { RotationService } from '@/services/rotationService';
// Import models to ensure they're registered
import User from '@/models/User';
import Task from '@/models/Task';
import Dish from '@/models/Dish';
import Rotation from '@/models/Rotation';

// Public endpoint for Google Apps Script
async function handler(req, res) {
  await connectDB();

  if (req.method === 'GET') {
    // Verify API secret key
    const apiKey = req.headers['x-api-key'] || req.query.apiKey;
    
    if (apiKey !== process.env.API_SECRET_KEY) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const assignments = await RotationService.getTodayAssignments();

    if (!assignments || assignments.length === 0) {
      return res.status(404).json({ 
        error: 'No assignments found for today' 
      });
    }

    return res.status(200).json({ 
      date: new Date().toISOString(),
      assignments: assignments.map(assignment => ({
        user: {
          name: assignment.user.name,
          email: assignment.user.email,
        },
        task: {
          name: assignment.task.name,
          description: assignment.task.description,
        },
        dish: assignment.dish ? {
          name: assignment.dish.name,
        } : null,
        dayOfWeek: assignment.dayOfWeek,
      })),
    });
  } else {
    return res.status(405).json({ error: 'Method not allowed' });
  }
}

export default asyncHandler(handler);

