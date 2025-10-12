import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../.env.local') });

async function clearRotations() {
  console.log('🔄 Clearing all rotations...\n');

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const result = await mongoose.connection.db
      .collection('rotations')
      .deleteMany({});

    console.log(`🗑️  Deleted ${result.deletedCount} rotation(s)`);
    console.log('✅ All rotations cleared!\n');
    console.log('You can now generate a new rotation.\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to clear rotations:', error.message);
    process.exit(1);
  }
}

clearRotations();
