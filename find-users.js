const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://admin:password123@mongodb:27017/codev_edu?authSource=admin')
  .then(() => {
    console.log('Connected to MongoDB');
    findUsers();
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

// Define a simple User schema (matching your actual schema structure)
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  isActive: Boolean
});

const User = mongoose.model('User', UserSchema);

async function findUsers() {
  try {
    console.log('Looking for users in the database...');
    
    // Find all users
    const users = await User.find({}, { password: 0 });
    
    console.log(`Found ${users.length} users:`);
    users.forEach((user, index) => {
      console.log(`\nUser ${index + 1}:`);
      console.log(`ID: ${user._id}`);
      console.log(`Name: ${user.name}`);
      console.log(`Email: ${user.email}`);
      console.log(`Role: ${user.role}`);
      console.log(`Active: ${user.isActive}`);
    });
    
    // Close connection
    mongoose.connection.close();
    console.log('\nMongoDB connection closed');
  } catch (error) {
    console.error('Error finding users:', error);
    mongoose.connection.close();
  }
}