# Production Dockerfile for server
FROM node:18-alpine

# Install TeX Live
RUN apk add --no-cache \
    texlive \
    texlive-latexextra \
    texlive-science \
    texlive-fontsrecommended \
    texlive-pictures \
    texlive-metapost \
    bash

WORKDIR /app/server

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Create temp directory
RUN mkdir -p /tmp/latex-compiler/images

# Expose port
EXPOSE 3002

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD wget -q --spider http://localhost:3002/health || exit 1

# Start server
CMD ["npm", "start"]
