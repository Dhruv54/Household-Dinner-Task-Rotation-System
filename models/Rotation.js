import mongoose from 'mongoose';

const RotationSchema = new mongoose.Schema(
  {
    weekStartDate: {
      type: Date,
      required: [true, 'Week start date is required'],
      index: true,
    },
    weekEndDate: {
      type: Date,
      required: [true, 'Week end date is required'],
    },
    weekNumber: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    assignments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        task: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Task',
          required: true,
        },
        dayOfWeek: {
          type: String,
          enum: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
          ],
          required: true,
        },
        date: {
          type: Date,
          required: true,
        },
        status: {
          type: String,
          enum: ['pending', 'in-progress', 'completed', 'skipped'],
          default: 'pending',
        },
        dish: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Dish',
        },
        notes: {
          type: String,
          trim: true,
        },
        completedAt: {
          type: Date,
        },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    generationAlgorithm: {
      type: String,
      default: 'round-robin',
    },
    metadata: {
      fairnessScore: Number,
      totalSwaps: { type: Number, default: 0 },
      conflicts: [String],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient weekly queries
RotationSchema.index({ weekStartDate: 1, weekEndDate: 1 });
RotationSchema.index({ year: 1, weekNumber: 1 });

export default mongoose.models.Rotation ||
  mongoose.model('Rotation', RotationSchema);

