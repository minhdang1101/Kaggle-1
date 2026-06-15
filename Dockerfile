# Build and execution stage using official lightweight Node.js environment
FROM node:20-slim

# Set working directory inside container
WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install dependencies (including devDependencies required for the esbuild/vite compiling step)
RUN npm install

# Copy application source files
COPY . .

# Compile both Vite web assets and the production Express server
RUN npm run build

# Expose the correct port 3000 mapping internally inside the container
EXPOSE 3000

# Set environment to production
ENV NODE_ENV=production

# Start command running the bundled CommonJS production server
CMD ["npm", "start"]
