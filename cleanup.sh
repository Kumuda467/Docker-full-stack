#!/bin/bash
# cleanup.sh - Remove all containers and volumes

echo "⚠️  WARNING: This will remove all containers and volumes!"
echo "This action cannot be undone."
echo ""
read -p "Are you sure? (yes/no): " -n 3 -r
echo ""

if [[ $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
  echo "Stopping and removing services..."
  docker-compose down -v
  echo "✅ Cleanup complete"
else
  echo "❌ Cleanup cancelled"
fi
