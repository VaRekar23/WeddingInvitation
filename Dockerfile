# Use official Node.js 20 LTS image
FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Build the application
RUN npm run build

# Expose port (Cloud Run will inject PORT env var)
ENV PORT=8080
EXPOSE 8080

# Start the application
CMD ["node", "dist/index.js"]
