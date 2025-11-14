import mongoose from 'mongoose';
import User from '../src/models/User';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI not found in environment variables');
  process.exit(1);
}

async function checkUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully!\n');

    const users = await User.find({}).select('-password').lean();
    
    console.log(`Found ${users.length} user(s) in database:\n`);
    
    if (users.length === 0) {
      console.log('No users found in database.');
    } else {
      users.forEach((user, index) => {
        console.log(`User ${index + 1}:`);
        console.log(`  ID: ${user._id}`);
        console.log(`  Email: ${user.email}`);
        console.log(`  Name: ${user.name || '(not set)'}`);
        console.log(`  Is Subscribed: ${user.isSubscribed}`);
        console.log(`  Created At: ${user.createdAt}`);
        console.log(`  Updated At: ${user.updatedAt}`);
        console.log('');
      });
    }

    // Also check with password hash (for verification)
    const usersWithPassword = await User.find({}).lean();
    console.log('\nPassword verification (first 20 chars of hash):');
    usersWithPassword.forEach((user, index) => {
      console.log(`  User ${index + 1} (${user.email}): ${user.password.substring(0, 20)}...`);
    });

    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB.');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUsers();





