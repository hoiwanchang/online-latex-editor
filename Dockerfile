# Multi-stage build for LaTeX Editor
# Stage 1: Build frontend
FROM node:22-bookworm-slim AS frontend-builder

WORKDIR /app/client

# Copy client package files
COPY client/package*.json ./
RUN npm ci

# Copy client source and build
COPY client ./
RUN npm run build

# Stage 2: Backend with TeX Live
FROM node:22-bookworm-slim AS backend

# Install TeX Live and necessary packages
RUN apt-get update && apt-get install -y \
    bash \
    python3 \
    curl \
    wget \
    texlive \
    texlive-latex-extra \
    texlive-science \
    texlive-fonts-recommended \
    texlive-pictures \
    texlive-metapost \
    texlive-lang-chinese \
    texlive-xetex \
    fonts-noto-cjk \
    fonts-wqy-microhei \
    fonts-wqy-zenhei \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app/server

# Copy backend package files
COPY server/package*.json ./
RUN npm ci --only=production

# Copy backend source
COPY server ./
RUN npm run build

# Create temporary directory for LaTeX compilation
RUN mkdir -p /tmp/latex-compiler/images /tmp/latex-compiler/meta

# Stage 3: Final image with nginx
FROM node:22-bookworm-slim

# Install nginx and TeX Live
RUN apt-get update && apt-get install -y \
    nginx \
    texlive \
    texlive-latex-extra \
    texlive-science \
    texlive-fonts-recommended \
    texlive-pictures \
    texlive-metapost \
    texlive-lang-chinese \
    texlive-xetex \
    fonts-noto-cjk \
    fonts-wqy-microhei \
    fonts-wqy-zenhei \
    && rm -rf /var/lib/apt/lists/*

# Set up nginx
RUN mkdir -p /run/nginx \
    && mkdir -p /var/log/nginx \
    && mkdir -p /tmp/latex-compiler/images \
    && chown -R www-data:www-data /var/log/nginx /run/nginx

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built backend from previous stage
COPY --from=backend /app/server /app/server

# Copy built frontend from previous stage
COPY --from=frontend-builder /app/client/dist /usr/share/nginx/html

# Set working directory
WORKDIR /app/server

# Expose ports
EXPOSE 3002 80

# Create startup script
RUN echo '#!/bin/sh' > /start.sh \
    && echo 'mkdir -p /tmp/latex-compiler/images /tmp/latex-compiler/meta' >> /start.sh \
    && echo 'node dist/index.js &' >> /start.sh \
    && echo 'nginx -g "daemon off;"' >> /start.sh \
    && chmod +x /start.sh

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD wget -q --spider http://localhost:3002/health || exit 1

# Start both services
CMD ["/start.sh"]
