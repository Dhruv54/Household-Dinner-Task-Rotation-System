import { z } from 'zod';

// User Schemas
export const userCreateSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: z.enum(['admin', 'member']).optional(),
  phoneNumber: z.string().optional(),
  preferences: z
    .object({
      dietaryRestrictions: z.array(z.string()).optional(),
      notifications: z
        .object({
          email: z.boolean().optional(),
          push: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
});

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  email: z.string().email().optional(),
  phoneNumber: z.string().optional(),
  preferences: z
    .object({
      dietaryRestrictions: z.array(z.string()).optional(),
      notifications: z
        .object({
          email: z.boolean().optional(),
          push: z.boolean().optional(),
        })
        .optional(),
    })
    .optional(),
  isActive: z.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// Recipe Schemas
export const ingredientSchema = z.object({
  name: z.string().min(1),
  quantity: z.string().min(1),
  unit: z.string().min(1),
});

export const instructionSchema = z.object({
  step: z.number().int().positive(),
  description: z.string().min(1),
});

export const recipeCreateSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  ingredients: z.array(ingredientSchema).min(1),
  instructions: z.array(instructionSchema).min(1),
  prepTime: z.number().int().positive(),
  cookTime: z.number().int().positive(),
  servings: z.number().int().positive(),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']).optional(),
  cuisine: z.string().optional(),
  tags: z.array(z.string()).optional(),
  nutritionalInfo: z
    .object({
      calories: z.number().optional(),
      protein: z.number().optional(),
      carbs: z.number().optional(),
      fat: z.number().optional(),
    })
    .optional(),
  imageUrl: z.string().url().optional(),
});

export const recipeUpdateSchema = recipeCreateSchema.partial();

// Dish Schemas
export const dishCreateSchema = z.object({
  name: z.string().min(2).max(100),
  recipe: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid recipe ID'),
  scheduledDate: z.string().datetime().or(z.date()),
  notes: z.string().max(500).optional(),
});

export const dishUpdateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  scheduledDate: z.string().datetime().or(z.date()).optional(),
  status: z
    .enum(['planned', 'in-progress', 'completed', 'cancelled'])
    .optional(),
  notes: z.string().max(500).optional(),
  actualCookTime: z.number().int().positive().optional(),
  rating: z.number().int().min(1).max(5).optional(),
  feedback: z.string().optional(),
});

// Task Schemas
export const taskCreateSchema = z.object({
  name: z.enum([
    'Cooking',
    'Groceries',
    'Cutting',
    'CleaningKitchen',
    'CleaningOther',
    'DecideDish',
  ]),
  description: z.string().max(500).optional(),
  estimatedDuration: z.number().int().positive().optional(),
  priority: z.enum(['Low', 'Medium', 'High']).optional(),
  category: z.enum(['Preparation', 'Cooking', 'Cleaning', 'Planning']),
});

export const taskUpdateSchema = taskCreateSchema.partial();

// Rotation Schemas
export const rotationGenerateSchema = z.object({
  weekStartDate: z.string().datetime().or(z.date()),
  userIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).length(6),
  taskIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).length(6),
});

export const assignmentUpdateSchema = z.object({
  assignmentId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  status: z.enum(['pending', 'in-progress', 'completed', 'skipped']).optional(),
  dish: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/)
    .optional(),
  notes: z.string().optional(),
});

// Report Schemas
export const reportCreateSchema = z.object({
  title: z.string().min(1).max(200),
  type: z.enum([
    'weekly-summary',
    'task-completion',
    'user-performance',
    'dish-feedback',
    'custom',
  ]),
  period: z.object({
    startDate: z.string().datetime().or(z.date()),
    endDate: z.string().datetime().or(z.date()),
  }),
  isPublic: z.boolean().optional(),
});

// Query Schemas
export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const dateRangeSchema = z.object({
  startDate: z.string().datetime().or(z.date()),
  endDate: z.string().datetime().or(z.date()),
});
