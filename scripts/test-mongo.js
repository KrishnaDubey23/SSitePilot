const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sitepilot';

async function test() {
  try {
    await mongoose.connect(uri, { bufferCommands: false });
    console.log('Connected to MongoDB at', uri);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

test();
