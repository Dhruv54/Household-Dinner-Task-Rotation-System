import mongoose from 'mongoose';

const ReportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Report title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    type: {
      type: String,
      enum: [
        'weekly-summary',
        'task-completion',
        'user-performance',
        'dish-feedback',
        'custom',
      ],
      required: true,
    },
    period: {
      startDate: {
        type: Date,
        required: true,
      },
      endDate: {
        type: Date,
        required: true,
      },
    },
    data: {
      totalTasks: Number,
      completedTasks: Number,
      completionRate: Number,
      userStats: [
        {
          user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
          tasksAssigned: Number,
          tasksCompleted: Number,
          completionRate: Number,
          averageRating: Number,
        },
      ],
      taskStats: [
        {
          task: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Task',
          },
          timesAssigned: Number,
          timesCompleted: Number,
          averageDuration: Number,
        },
      ],
      dishStats: [
        {
          dish: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Dish',
          },
          timesCooked: Number,
          averageRating: Number,
        },
      ],
    },
    insights: [
      {
        category: String,
        message: String,
        severity: {
          type: String,
          enum: ['info', 'warning', 'critical'],
          default: 'info',
        },
      },
    ],
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for date-based queries
ReportSchema.index({ 'period.startDate': 1, 'period.endDate': 1 });
ReportSchema.index({ type: 1, createdAt: -1 });

export default mongoose.models.Report || mongoose.model('Report', ReportSchema);

