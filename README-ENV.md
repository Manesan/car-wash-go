# Environment Variables Setup

This project uses environment variables stored in a `.env` file for API keys and other sensitive configuration.

## Setup

1. Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit the `.env` file and add your API keys:
   ```
   GOOGLE_MAPS_API_KEY=your_actual_api_key_here
   ```

## How It Works

- The `.env` file is automatically loaded before running `npm start` or `npm run build`
- A script (`scripts/load-env.js`) reads the `.env` file and updates the environment TypeScript files
- The environment files (`src/environments/environment.ts` and `environment.prod.ts`) are updated with the values from `.env`
- The `.env` file is gitignored and should never be committed to version control

## Available Environment Variables

- `GOOGLE_MAPS_API_KEY` - Your Google Maps API key for map functionality

## Manual Script Execution

If you need to manually update the environment files, you can run:
```bash
npm run load-env
```

## Important Notes

- Always use `.env.example` as a template for required environment variables
- Never commit the `.env` file to version control
- The `.env` file is automatically ignored by git (see `.gitignore`)

