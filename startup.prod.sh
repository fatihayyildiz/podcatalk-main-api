#!/usr/bin/env bash
set -e

echo "Starting production deployment..."

# Create empty .env file to satisfy env-cmd (actual env vars come from pipeline)
echo "Creating empty .env file..."
touch .env

# Run database migrations
echo "Running database migrations..."
npm run migration:run

# Run database seeds (optional - comment out if you don't want to seed on every deployment)
#echo "Running database seeds..."
#npm run seed:run:relational

# Start the application
echo "Starting application..."
exec npm run start:prod
