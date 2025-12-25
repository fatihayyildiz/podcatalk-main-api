#!/bin/bash

# Only run migrations if ENABLE_AUTO_MIGRATION is set to true
if [ "$ENABLE_AUTO_MIGRATION" = "true" ]; then
  echo "Running migrations..."
  npm run migration:run
  npm run seed:run:relational
else
  echo "Auto-migration disabled. Skipping migrations."
fi