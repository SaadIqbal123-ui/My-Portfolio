const admin = require('firebase-admin');
require('dotenv').config();

function buildServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    } catch (err) {
      throw new Error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY as JSON: ' + err.message);
    }
  }

  const { FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL } = process.env;

  if (!FIREBASE_PROJECT_ID || !FIREBASE_PRIVATE_KEY || !FIREBASE_CLIENT_EMAIL) {
    throw new Error(
      'Firebase credentials are not configured. Set either FIREBASE_SERVICE_ACCOUNT_KEY ' +
      'or FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, and FIREBASE_CLIENT_EMAIL environment variables.'
    );
  }

  let privateKey = FIREBASE_PRIVATE_KEY.trim();
  // Strip outer quotes if they were pasted accidentally
  if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
    privateKey = privateKey.slice(1, -1);
  }
  if (privateKey.startsWith("'") && privateKey.endsWith("'")) {
    privateKey = privateKey.slice(1, -1);
  }
  // Restore newlines
  privateKey = privateKey.replace(/\\n/g, '\n').trim();

  // Safe diagnostics to debug format issues on Render (does not leak secret contents)
  console.log("--- FIREBASE PRIVATE KEY DIAGNOSTICS ---");
  console.log(`Raw Env Length: ${FIREBASE_PRIVATE_KEY.length}`);
  console.log(`Raw Starts With: ${JSON.stringify(FIREBASE_PRIVATE_KEY.substring(0, 30))}`);
  console.log(`Raw Ends With: ${JSON.stringify(FIREBASE_PRIVATE_KEY.substring(FIREBASE_PRIVATE_KEY.length - 30))}`);
  console.log(`Cleaned Length: ${privateKey.length}`);
  console.log(`Cleaned Starts With: ${JSON.stringify(privateKey.substring(0, 30))}`);
  console.log(`Cleaned Ends With: ${JSON.stringify(privateKey.substring(privateKey.length - 30))}`);
  console.log("----------------------------------------");

  return {
    type: 'service_account',
    project_id: FIREBASE_PROJECT_ID,
    private_key: privateKey,
    client_email: FIREBASE_CLIENT_EMAIL,
  };
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(buildServiceAccount()),
  });
}

module.exports = admin;
