// Test script to check if session exists in MongoDB
const { MongoClient, ObjectId } = require('mongodb');

// Use a valid session ID from the database
const sessionId = '68d31803686e11fbfe642af7'; // This is a valid session ID found in the database

async function checkSession() {
  const uri = 'mongodb://admin:password123@mongodb:27017/codev_edu?authSource=admin';
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('codev_edu');
    const sessionCollection = db.collection('sessions');
    
    console.log(`Searching for session with ID: ${sessionId}`);
    
    // Try to find the session
    try {
      const session = await sessionCollection.findOne({ _id: new ObjectId(sessionId) });
      if (session) {
        console.log('Session found:', session);
      } else {
        console.log('Session not found');
        
        // List all sessions to find a valid ID
        console.log('\nListing all available sessions:');
        const sessions = await sessionCollection.find().limit(5).toArray();
        sessions.forEach(s => {
          console.log(`- Session ID: ${s._id}, Student: ${s.student}, Assignment: ${s.assignment}`);
        });
      }
    } catch (error) {
      console.error('Error querying for session:', error);
    }
    
  } catch (error) {
    console.error('MongoDB connection error:', error);
  } finally {
    await client.close();
    console.log('MongoDB connection closed');
  }
}

checkSession().catch(console.error);