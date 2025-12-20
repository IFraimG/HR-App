#!/bin/bash

# SSL initialization script for hrservise.ru
# Run this ONCE on the remote server to obtain initial certificates

DOMAIN="hrservise.ru"
EMAIL="admin@hrservise.ru"  # Change to your email

# Create directories
mkdir -p certbot/conf certbot/www

# Step 1: Use initial nginx config (HTTP only)
echo "Step 1: Copying initial nginx config..."
cp frontend/nginx-initial.conf frontend/nginx.conf.bak
cp frontend/nginx-initial.conf frontend/nginx.conf

# Step 2: Start services with HTTP only
echo "Step 2: Starting services..."
docker compose -f docker-compose.prod.yml up -d frontend

# Wait for nginx to start
sleep 5

# Step 3: Obtain certificate
echo "Step 3: Obtaining SSL certificate..."
docker compose -f docker-compose.prod.yml run --rm certbot certonly \
    --webroot \
    --webroot-path=/var/www/certbot \
    --email $EMAIL \
    --agree-tos \
    --no-eff-email \
    -d $DOMAIN \
    -d www.$DOMAIN

# Step 4: Restore SSL nginx config
echo "Step 4: Restoring SSL nginx config..."
cp frontend/nginx.conf.bak frontend/nginx.conf
rm frontend/nginx.conf.bak

# Step 5: Rebuild and restart with SSL
echo "Step 5: Rebuilding frontend with SSL config..."
docker compose -f docker-compose.prod.yml up -d --build frontend

echo ""
echo "Done! Your site should now be available at https://$DOMAIN"
echo ""
echo "To renew certificates manually: docker compose -f docker-compose.prod.yml run --rm certbot renew"
