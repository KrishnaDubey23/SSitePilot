const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

// Load .env.local manually for the test script
try {
  const envPath = path.resolve(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const env = fs.readFileSync(envPath, 'utf8');
    env.split(/\r?\n/).forEach((line) => {
      const m = line.match(/^\s*([^#][^=\s]*)\s*=\s*(.*)\s*$/);
      if (m) process.env[m[1]] = m[2];
    });
  }
} catch (e) {
  // ignore
}

const secret = process.env.JWT_SECRET;
if (!secret) {
  console.error('JWT_SECRET not set in environment.');
  process.exit(1);
}

const payload = { userId: 'test', email: 'test@example.com', role: 'user' };
const token = jwt.sign(payload, secret, { expiresIn: 60 * 60 });
console.log('Signed token:', token);
process.exit(0);
