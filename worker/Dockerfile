FROM node:18-alpine

WORKDIR /app

# Install dumb-init
RUN apk add --no-cache dumb-init

# Create logs directory
RUN mkdir -p /logs

# Copy package files
COPY worker/package*.json ./

# Install dependencies
RUN npm ci --production

# Copy application code
COPY worker/src ./src

# Health check
HEALTHCHECK --interval=60s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "console.log('ok')" || exit 1

# Set entrypoint
ENTRYPOINT ["dumb-init", "--"]

# Start the worker
CMD ["node", "src/worker.js"]
