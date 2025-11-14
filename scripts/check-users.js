// Simple Node.js script to check users in MongoDB
require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI not found in environment variables');
  process.exit(1);
}

const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  name: String,
  isSubscribed: Boolean,
  createdAt: Date,
  updatedAt: Date,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', userSchema);

async function checkUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected successfully!\n');

    const users = await User.find({});
    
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
        console.log(`  Password Hash: ${user.password.substring(0, 30)}... (${user.password.length} chars)`);
        console.log('');
      });
    }

    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB.');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkUsers();





