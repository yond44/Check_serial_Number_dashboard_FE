#!/bin/bash

DOMAIN="checkserialnumber.com"
EMAIL="jojobajojojo9@gmail.com"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Setting up SSL for ${DOMAIN}...${NC}"

# Stop any existing containers
docker-compose down

# Create required directories
mkdir -p ./certbot/conf
mkdir -p ./certbot/www
mkdir -p ./dhparam

# Generate DH parameters if they don't exist
if [ ! -f ./dhparam/dhparam-2048.pem ]; then
    echo -e "${YELLOW}Generating DH parameters...${NC}"
    openssl dhparam -out ./dhparam/dhparam-2048.pem 2048
fi

# Check if port 80 is in use
if lsof -Pi :80 -sTCP:LISTEN -t >/dev/null ; then
    echo -e "${RED}Port 80 is already in use. Please free it up first.${NC}"
    echo "Run: sudo lsof -i :80 to see what's using it"
    exit 1
fi

# Start nginx first time without SSL
echo -e "${YELLOW}Starting temporary nginx...${NC}"
docker-compose up -d frontend
docker run --rm -d \
  --name nginx-temp \
  -v $(pwd)/nginx-temp.conf:/etc/nginx/conf.d/default.conf \
  -v $(pwd)/certbot/www:/var/www/certbot \
  -p 80:80 \
  nginx:alpine

# Wait for nginx to start
sleep 5

# Get SSL certificate
echo -e "${YELLOW}Obtaining SSL certificate...${NC}"
docker run --rm \
  -v $(pwd)/certbot/conf:/etc/letsencrypt \
  -v $(pwd)/certbot/www:/var/www/certbot \
  certbot/certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email ${EMAIL} \
  --agree-tos \
  --no-eff-email \
  -d ${DOMAIN} \
  -d www.${DOMAIN}

# Stop temporary nginx
docker stop nginx-temp

# Start the full stack
echo -e "${YELLOW}Starting full application with SSL...${NC}"
docker-compose down
docker-compose up -d

echo -e "${GREEN}SSL setup completed!${NC}"
echo -e "${GREEN}Your app is available at:${NC}"
echo -e "${GREEN}- https://${DOMAIN}${NC}"
echo -e "${GREEN}- https://${DOMAIN}:8002${NC}"