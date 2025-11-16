#!/bin/bash

# Start the server
npm start

# Wait for the server to start
sleep 5

# Run tests
npx @modelcontextprotocol/inspector node dist/server.js
