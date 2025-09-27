const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect('mongodb://admin:password123@mongodb:27017/codev_edu?authSource=admin')
  .then(() => {
    console.log('Connected to MongoDB');
    checkUserPassword();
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

// Add method to check password
UserSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', UserSchema);

// Try common passwords
const commonPasswords = [
  'password',
  'password123',
  '123456',
  'student',
  'student123',
  'codev',
  'codev123',
  'testpassword',
  'Student123',
  'admin',
  'admin123',
  'Admin123',
  '1234',
  '12345',
  'qwerty',
  'test',
  'test123'
];

async function checkUserPassword() {
  try {
    console.log('Looking for student user in the database...');
    
    // Find student user
    const user = await User.findOne({ email: 'student@gmail.com' });
    
    if (!user) {
      console.log('User not found');
      mongoose.connection.close();
      return;
    }
    
    console.log(`Found user: ${user.name} (${user.email})`);
    console.log('Checking common passwords...');
    
    // Try common passwords
    for (const password of commonPasswords) {
      const match = await user.comparePassword(password);
      console.log(`Password "${password}": ${match ? 'MATCH' : 'No match'}`);
      
      if (match) {
        console.log(`\n✅ Found matching password: "${password}"`);
        break;
      }
    }
    
    // Close connection
    mongoose.connection.close();
    console.log('\nMongoDB connection closed');
  } catch (error) {
    console.error('Error checking password:', error);
    mongoose.connection.close();
  }
}