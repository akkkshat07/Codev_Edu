FROM codev_edu-backend:latest

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install
RUN npm install uuid --save

# Install languages and tools for code execution
# Install languages and tools for code execution (need full JDK for javac)
RUN apk add --no-cache python3 openjdk17 g++ curl && \
  ln -sf /usr/bin/python3 /usr/bin/python || true

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S codev -u 1001

# Change ownership of the app directory
RUN chown -R codev:nodejs /app
USER codev

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Start the application with fix script
CMD ["sh", "-c", "node fix-classroom.js && npm start"]
