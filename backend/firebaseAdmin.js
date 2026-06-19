const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');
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
  // Restore newlines and remove carriage returns
  privateKey = privateKey.replace(/\\n/g, '\n');
  privateKey = privateKey.replace(/\r/g, '');
  privateKey = privateKey.trim();

  // Helper to safely get char codes for troubleshooting
  const getCharCodes = (str) => [...str].map(c => c.charCodeAt(0)).join(",");

  // Safe diagnostics to debug format issues on Render (does not leak secret contents)
  console.log("--- FIREBASE PRIVATE KEY DIAGNOSTICS ---");
  console.log(`Raw Env Length: ${FIREBASE_PRIVATE_KEY.length}`);
  console.log(`Cleaned Length: ${privateKey.length}`);
  console.log(`Cleaned Starts With CharCodes: ${getCharCodes(privateKey.substring(0, 30))}`);
  console.log(`Cleaned Ends With CharCodes: ${getCharCodes(privateKey.substring(privateKey.length - 30))}`);
  console.log("----------------------------------------");

  return {
    type: 'service_account',
    project_id: FIREBASE_PROJECT_ID,
    private_key: privateKey,
    client_email: FIREBASE_CLIENT_EMAIL,
  };
}

function getCredentials() {
  // If we have individual environment variables, use them
  if (process.env.FIREBASE_PRIVATE_KEY) {
    return buildServiceAccount();
  }

  // If we have the full JSON string in environment variables, use it
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    } catch (err) {
      throw new Error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY as JSON: ' + err.message);
    }
  }

  // Fallback to local serviceAccountKey.json file (useful for local development)
  const localKeyPath = path.join(__dirname, 'serviceAccountKey.json');
  if (fs.existsSync(localKeyPath)) {
    try {
      return require(localKeyPath);
    } catch (err) {
      throw new Error('Failed to load local serviceAccountKey.json: ' + err.message);
    }
  }

  throw new Error(
    'Firebase credentials are not configured. Set either FIREBASE_SERVICE_ACCOUNT_KEY ' +
    'or FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, and FIREBASE_CLIENT_EMAIL environment variables.'
  );
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(getCredentials()),
  });
}

module.exports = admin;
