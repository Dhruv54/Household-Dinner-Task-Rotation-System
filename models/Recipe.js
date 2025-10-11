import mongoose from 'mongoose';

const RecipeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Recipe name is required'],
      trim: true,
      minlength: [2, 'Recipe name must be at least 2 characters'],
      maxlength: [100, 'Recipe name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    ingredients: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
        },
        quantity: {
          type: String,
          required: true,
        },
        unit: {
          type: String,
          required: true,
        },
      },
    ],
    instructions: [
      {
        step: {
          type: Number,
          required: true,
        },
        description: {
          type: String,
          required: true,
        },
      },
    ],
    prepTime: {
      type: Number, // in minutes
      required: true,
      min: [1, 'Prep time must be at least 1 minute'],
    },
    cookTime: {
      type: Number, // in minutes
      required: true,
      min: [1, 'Cook time must be at least 1 minute'],
    },
    servings: {
      type: Number,
      required: true,
      min: [1, 'Servings must be at least 1'],
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    cuisine: {
      type: String,
      trim: true,
    },
    tags: [String],
    nutritionalInfo: {
      calories: Number,
      protein: Number,
      carbs: Number,
      fat: Number,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search
RecipeSchema.index({ name: 'text', description: 'text', cuisine: 'text' });

export default mongoose.models.Recipe || mongoose.model('Recipe', RecipeSchema);

