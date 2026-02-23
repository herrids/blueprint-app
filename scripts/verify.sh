#!/bin/bash

echo "Starting verification..."

echo "Linting..."
npm run lint
if [ $? -ne 0 ]; then
  echo "Lint failed."
  exit 1
fi

echo "Type checking..."
# Ensure typescript is installed as dependency for `tsc` to work or use `npx tsc`
npx tsc --noEmit
if [ $? -ne 0 ]; then
  echo "Type check failed."
  exit 1
fi

echo "Running tests..."
npm test
if [ $? -ne 0 ]; then
  echo "Tests failed."
  exit 1
fi

echo "Verification complete!"
