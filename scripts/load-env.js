const fs = require('fs');
const path = require('path');
require('dotenv').config();

const envPath = path.join(__dirname, '../src/environments');
const envDevPath = path.join(envPath, 'environment.ts');
const envProdPath = path.join(envPath, 'environment.prod.ts');

// Read environment variables from .env file
const googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY || '';

if (!googleMapsApiKey) {
  console.warn('Warning: GOOGLE_MAPS_API_KEY not found in .env file');
}

// Read existing environment files
let envDevContent = fs.readFileSync(envDevPath, 'utf8');
let envProdContent = fs.readFileSync(envProdPath, 'utf8');

// Update environment.ts - replace the googleMapsApiKey value
envDevContent = envDevContent.replace(
  /googleMapsApiKey:\s*['"`][^'"`]*['"`]/,
  `googleMapsApiKey: '${googleMapsApiKey}'`
);

// Update environment.prod.ts - replace the googleMapsApiKey value
envProdContent = envProdContent.replace(
  /googleMapsApiKey:\s*['"`][^'"`]*['"`]/,
  `googleMapsApiKey: '${googleMapsApiKey}'`
);

// Write updated files
fs.writeFileSync(envDevPath, envDevContent);
fs.writeFileSync(envProdPath, envProdContent);

console.log('Environment files updated successfully!');

