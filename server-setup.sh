#!/bin/bash

# Server Setup Script for Ubuntu 24.02
# Run this script on your server (93.127.141.189) as Administrator user

set -e

echo "🚀 Setting up Iveri Payment App server..."

# Update system
echo "📦 Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install required packages
echo "📦 Installing required packages..."
sudo apt install -y nginx certbot python3-certbot-nginx ufw curl wget git

# Configure firewall
echo "🔒 Configuring firewall..."
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Create application directory
echo "📁 Creating application directory..."
sudo mkdir -p /var/www/iveri-payment-app
sudo chown -R $USER:$USER /var/www/iveri-payment-app
sudo chmod -R 755 /var/www/iveri-payment-app

# Create nginx configuration
echo "⚙️ Configuring Nginx..."
sudo tee /etc/nginx/sites-available/iveri-payment-app > /dev/null <<EOF
server {
    listen 80;
    server_name 93.127.141.189;  # Replace with your domain if you have one
    
    root /var/www/iveri-payment-app;
    index index.html;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript;
    
    # Handle SPA routing
    location / {
        try_files \$uri \$uri/ /index.html;
    }
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Security - deny access to sensitive files
    location ~ /\. {
        deny all;
    }
    
    location ~ \.(env|log|config)$ {
        deny all;
    }
}
EOF

# Enable the site
sudo ln -sf /etc/nginx/sites-available/iveri-payment-app /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Test nginx configuration
sudo nginx -t

# Start and enable nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Create a simple index.html for testing
cat > /var/www/iveri-payment-app/index.html <<EOF
<!DOCTYPE html>
<html>
<head>
    <title>Iveri Payment App - Server Ready</title>
    <style>
        body { font-family: Arial, sans-serif; text-align: center; margin-top: 50px; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .status { color: #28a745; font-size: 24px; margin-bottom: 20px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="status">✅ Server Ready for Deployment</div>
        <h1>Iveri Payment App</h1>
        <p>Server is configured and ready to receive deployments from GitHub Actions.</p>
        <p><strong>Server IP:</strong> 93.127.141.189</p>
        <p><strong>Deployment Path:</strong> /var/www/iveri-payment-app</p>
        <p><strong>Status:</strong> Waiting for first deployment...</p>
    </div>
</body>
</html>
EOF

# Set proper permissions
sudo chown -R www-data:www-data /var/www/iveri-payment-app
sudo chmod -R 755 /var/www/iveri-payment-app

echo ""
echo "✅ Server setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Generate SSH key pair for GitHub Actions:"
echo "   ssh-keygen -t rsa -b 4096 -f ~/.ssh/github-deploy -N ''"
echo ""
echo "2. Add the public key to authorized_keys:"
echo "   cat ~/.ssh/github-deploy.pub >> ~/.ssh/authorized_keys"
echo ""
echo "3. Copy the private key content for GitHub secrets:"
echo "   cat ~/.ssh/github-deploy"
echo ""
echo "4. Test the server by visiting: http://93.127.141.189"
echo ""
echo "🔒 For production, set up SSL certificate:"
echo "   sudo certbot --nginx -d yourdomain.com"
echo ""