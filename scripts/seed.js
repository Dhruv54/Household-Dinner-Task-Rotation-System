const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

// Import models
const User = require('../models/User').default;
const Task = require('../models/Task').default;
const Recipe = require('../models/Recipe').default;

async function seed() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});
    await Recipe.deleteMany({});
    console.log('Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@household.com',
      password: adminPassword,
      role: 'admin',
      phoneNumber: '+1234567890',
      isActive: true,
    });
    console.log('Created admin user');

    // Create member users
    const memberPassword = await bcrypt.hash('member123', 12);
    const members = [];
    const memberNames = [
      'Alice Johnson',
      'Bob Smith',
      'Carol Williams',
      'David Brown',
      'Emma Davis',
    ];

    for (let i = 0; i < 5; i++) {
      const member = await User.create({
        name: memberNames[i],
        email: `member${i + 1}@household.com`,
        password: memberPassword,
        role: 'member',
        phoneNumber: `+123456789${i}`,
        isActive: true,
      });
      members.push(member);
    }
    console.log('Created 5 member users');

    // Create tasks
    const tasks = [
      {
        name: 'Cooking',
        description: 'Prepare and cook the main meal for the day',
        estimatedDuration: 90,
        priority: 'High',
        category: 'Cooking',
      },
      {
        name: 'Groceries',
        description: 'Shop for groceries and ingredients needed',
        estimatedDuration: 60,
        priority: 'High',
        category: 'Preparation',
      },
      {
        name: 'Cutting',
        description: 'Prepare vegetables and ingredients for cooking',
        estimatedDuration: 30,
        priority: 'Medium',
        category: 'Preparation',
      },
      {
        name: 'CleaningKitchen',
        description: 'Clean the kitchen after cooking',
        estimatedDuration: 45,
        priority: 'High',
        category: 'Cleaning',
      },
      {
        name: 'CleaningOther',
        description: 'Clean dining area and common spaces',
        estimatedDuration: 30,
        priority: 'Medium',
        category: 'Cleaning',
      },
      {
        name: 'DecideDish',
        description: 'Decide what to cook and plan the menu',
        estimatedDuration: 15,
        priority: 'Medium',
        category: 'Planning',
      },
    ];

    await Task.insertMany(tasks);
    console.log('Created 6 tasks');

    // Create sample recipes
    const recipes = [
      {
        name: 'Spaghetti Carbonara',
        description: 'Classic Italian pasta dish with eggs, cheese, and bacon',
        ingredients: [
          { name: 'Spaghetti', quantity: '400', unit: 'g' },
          { name: 'Bacon', quantity: '200', unit: 'g' },
          { name: 'Eggs', quantity: '4', unit: 'pcs' },
          { name: 'Parmesan', quantity: '100', unit: 'g' },
        ],
        instructions: [
          {
            step: 1,
            description: 'Cook pasta according to package instructions',
          },
          { step: 2, description: 'Fry bacon until crispy' },
          { step: 3, description: 'Mix eggs with cheese' },
          { step: 4, description: 'Combine all ingredients while hot' },
        ],
        prepTime: 10,
        cookTime: 20,
        servings: 4,
        difficulty: 'Easy',
        cuisine: 'Italian',
        tags: ['pasta', 'quick', 'dinner'],
        createdBy: admin._id,
      },
      {
        name: 'Chicken Curry',
        description: 'Aromatic and flavorful Indian curry',
        ingredients: [
          { name: 'Chicken', quantity: '500', unit: 'g' },
          { name: 'Onions', quantity: '2', unit: 'pcs' },
          { name: 'Tomatoes', quantity: '3', unit: 'pcs' },
          { name: 'Curry Powder', quantity: '2', unit: 'tbsp' },
        ],
        instructions: [
          { step: 1, description: 'Marinate chicken with spices' },
          { step: 2, description: 'Sauté onions and tomatoes' },
          { step: 3, description: 'Add chicken and cook' },
          { step: 4, description: 'Simmer until tender' },
        ],
        prepTime: 15,
        cookTime: 45,
        servings: 6,
        difficulty: 'Medium',
        cuisine: 'Indian',
        tags: ['curry', 'spicy', 'dinner'],
        createdBy: admin._id,
      },
      {
        name: 'Caesar Salad',
        description: 'Fresh and crispy salad with Caesar dressing',
        ingredients: [
          { name: 'Romaine Lettuce', quantity: '1', unit: 'head' },
          { name: 'Croutons', quantity: '100', unit: 'g' },
          { name: 'Parmesan', quantity: '50', unit: 'g' },
          { name: 'Caesar Dressing', quantity: '100', unit: 'ml' },
        ],
        instructions: [
          { step: 1, description: 'Wash and chop lettuce' },
          { step: 2, description: 'Add croutons and cheese' },
          { step: 3, description: 'Toss with dressing' },
        ],
        prepTime: 10,
        cookTime: 1,
        servings: 4,
        difficulty: 'Easy',
        cuisine: 'American',
        tags: ['salad', 'healthy', 'quick'],
        createdBy: admin._id,
      },
    ];

    await Recipe.insertMany(recipes);
    console.log('Created 3 sample recipes');

    console.log('\n=== Seed Data Summary ===');
    console.log('Admin credentials:');
    console.log('  Email: admin@household.com');
    console.log('  Password: admin123');
    console.log('\nMember credentials:');
    console.log('  Email: member1@household.com to member5@household.com');
    console.log('  Password: member123');
    console.log('\nTotal users created:', 6);
    console.log('Total tasks created:', 6);
    console.log('Total recipes created:', 3);
    console.log('========================\n');

    await mongoose.connection.close();
    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
