import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../.env.local') });

async function verifyDatabase() {
  console.log('🔍 Verifying database connection...\n');

  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is not set in .env.local');
    process.exit(1);
  }

  console.log('📡 Connecting to MongoDB...');
  console.log(
    `   URI: ${process.env.MONGODB_URI.replace(/\/\/.*@/, '//<credentials>@')}`
  );

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Successfully connected to MongoDB!\n');

    // Check collections
    const collections = await mongoose.connection.db
      .listCollections()
      .toArray();
    console.log('📦 Available collections:');
    collections.forEach(col => {
      console.log(`   - ${col.name}`);
    });

    // Check users
    const usersCount = await mongoose.connection.db
      .collection('users')
      .countDocuments();
    const tasksCount = await mongoose.connection.db
      .collection('tasks')
      .countDocuments();
    const recipesCount = await mongoose.connection.db
      .collection('recipes')
      .countDocuments();

    console.log('\n📊 Document counts:');
    console.log(`   Users: ${usersCount}`);
    console.log(`   Tasks: ${tasksCount}`);
    console.log(`   Recipes: ${recipesCount}`);

    if (usersCount === 0) {
      console.log('\n⚠️  No users found! Please run: npm run seed');
    } else {
      // Try to find admin user
      const adminUser = await mongoose.connection.db
        .collection('users')
        .findOne({ email: 'admin@household.com' });
      if (adminUser) {
        console.log('\n✅ Admin user found!');
        console.log(`   Email: ${adminUser.email}`);
        console.log(`   Role: ${adminUser.role}`);
        console.log(`   Has password: ${!!adminUser.password}`);
      } else {
        console.log('\n❌ Admin user not found! Please run: npm run seed');
      }
    }

    await mongoose.connection.close();
    console.log('\n✅ Verification complete!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database connection failed:', error.message);
    process.exit(1);
  }
}

verifyDatabase();
