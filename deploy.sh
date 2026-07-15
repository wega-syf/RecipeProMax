#!/bin/bash
# deploy.sh — Run this on your Proxmox VM (or LXC container)
# Usage: ./deploy.sh
set -e

APP_DIR="/opt/recipepromax"
DATA_DIR="/opt/recipepromax/data"

echo "=== RecipeProMax Deployment ==="

# 1. Create app directory
mkdir -p "$APP_DIR"
mkdir -p "$DATA_DIR/images"

# 2. Copy project files (if not already there)
# If you cloned/copied the project to the VM, cd into it first.
# If you transferred a tarball, extract it:
#   tar xzf recipepromax.tar.gz -C "$APP_DIR"

cd "$APP_DIR"

# 3. Create .env if it doesn't exist
if [ ! -f .env ]; then
  echo "Creating .env from .env.example..."
  cp .env.example .env
  echo "⚠️  EDIT .env NOW and set your secrets!"
  echo "   nano $APP_DIR/.env"
  echo "   Then re-run this script."
  exit 1
fi

# 4. Build and start with Docker Compose
echo "Building and starting container..."
docker compose up -d --build

# 5. Wait for health check
echo "Waiting for app to start..."
sleep 5

# 6. Check if it's running
if docker compose ps | grep -q "Up"; then
  echo ""
  echo "✅ RecipeProMax is running!"
  echo "   URL: http://$(hostname -I | awk '{print $1}'):3000"
  echo "   Data: $DATA_DIR"
  echo ""
  echo "   To stop:   docker compose down"
  echo "   To update: git pull && docker compose up -d --build"
  echo "   To backup: docker run --rm -v recipepromax-data:/data -v \$(pwd):/backup alpine tar czf /backup/backup.tar.gz -C /data ."
else
  echo "❌ Container failed to start. Check logs:"
  docker compose logs
  exit 1
fi
