# Use official Node.js LTS image
FROM node:18

# Create app directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy app source code
COPY . .

# Expose port
EXPOSE 3000

# Start server
CMD ["node", "server.js"]
