#!/usr/bin/env node

/**
 * Simple Deployment Script for Iveri Payment App
 * Creates deployment package from existing build
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const COLORS = {
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    reset: '\x1b[0m'
};

const log = (message, color = 'reset') => {
    console.log(`${COLORS[color]}${message}${COLORS.reset}`);
};

const error = (message) => {
    log(`❌ ERROR: ${message}`, 'red');
    process.exit(1);
};

const success = (message) => {
    log(`✅ ${message}`, 'green');
};

const warning = (message) => {
    log(`⚠️  WARNING: ${message}`, 'yellow');
};

const info = (message) => {
    log(`ℹ️  ${message}`, 'blue');
};

const step = (message) => {
    log(`🚀 ${message}`, 'cyan');
};

// Configuration
const DEPLOYMENT_CONFIG = {
    domain: 'www.novaglowagency.biz',
    protocol: 'https',
    buildDir: 'dist',
    backupDir: 'deployment-backups'
};

// Main deployment function
const main = () => {
    log('\n🚀 Iveri Payment App - Simple Deployment Package Creator\n', 'magenta');
    
    try {
        // Check if we're in the right directory
        step('Checking project structure...');
        if (!fs.existsSync('package.json')) {
            error('package.json not found. Run this script from the project root.');
        }
        success('Project structure verified');

        // Check if build exists
        step('Checking build directory...');
        if (!fs.existsSync(DEPLOYMENT_CONFIG.buildDir)) {
            error(`Build directory '${DEPLOYMENT_CONFIG.buildDir}' not found. Run 'npm run build' first.`);
        }
        success('Build directory found');

        // Create backup directory
        step('Creating deployment package...');
        if (!fs.existsSync(DEPLOYMENT_CONFIG.backupDir)) {
            fs.mkdirSync(DEPLOYMENT_CONFIG.backupDir);
        }

        // Create deployment package
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const packageName = `iveri-payment-app-${timestamp}`;
        const packagePath = path.join(DEPLOYMENT_CONFIG.backupDir, `${packageName}.zip`);

        try {
            // Use PowerShell to create zip
            execSync(`powershell -Command "Compress-Archive -Path '${DEPLOYMENT_CONFIG.buildDir}\\*' -DestinationPath '${packagePath}'"`, { stdio: 'inherit' });
            success(`Deployment package created: ${packagePath}`);
        } catch (e) {
            error(`Failed to create deployment package: ${e.message}`);
        }

        // Generate deployment instructions
        step('Generating deployment instructions...');
        
        const instructions = `
# Deployment Instructions for ${DEPLOYMENT_CONFIG.domain}

## Package Information
- **Package**: ${path.basename(packagePath)}
- **Build Date**: ${new Date().toISOString()}
- **Domain**: ${DEPLOYMENT_CONFIG.protocol}://${DEPLOYMENT_CONFIG.domain}

## Quick Upload Instructions

### Method 1: cPanel File Manager (Recommended)
1. Log into your hosting provider's cPanel
2. Open "File Manager"
3. Navigate to your domain's public_html folder
4. Upload the deployment package: ${path.basename(packagePath)}
5. Right-click the zip file and select "Extract"
6. Move all extracted files to the root directory (not in a subfolder)
7. Delete the zip file after extraction

### Method 2: FTP/SFTP Upload
1. Connect to your server via FTP/SFTP client (FileZilla, WinSCP, etc.)
2. Navigate to the web root directory (usually public_html or www)
3. Extract the zip file locally first
4. Upload all files from the extracted folder to the web root
5. Ensure index.html is in the root directory

## Post-Upload Checklist

### 1. Test the Application
- [ ] Visit ${DEPLOYMENT_CONFIG.protocol}://${DEPLOYMENT_CONFIG.domain}
- [ ] Verify the payment form loads correctly
- [ ] Test with Iveri test cards:
  - **Visa**: 4000000000000002
  - **Mastercard**: 5200000000000007
  - **Expiry**: 12/25, **CVV**: 123

### 2. Verify SSL Certificate
- [ ] Ensure HTTPS is working (no browser warnings)
- [ ] Payment processing requires secure connection

### 3. Check Mobile Responsiveness
- [ ] Test on mobile devices
- [ ] Verify touch interactions work properly

## Files Included in Package
- index.html (main application file)
- assets/ (CSS, JavaScript, and other resources)
- All necessary static files for the payment application

## Support
- **Iveri Support**: Contact through Iveri portal for payment gateway issues
- **Hosting Support**: Contact your hosting provider for server-related issues

## Security Notes
- This package contains production-ready files
- HTTPS is required for payment processing
- Test thoroughly before processing real payments

---
Generated on: ${new Date().toLocaleString()}
Package: ${path.basename(packagePath)}
`;

        const instructionsPath = path.join(DEPLOYMENT_CONFIG.backupDir, `deployment-instructions-${timestamp}.md`);
        fs.writeFileSync(instructionsPath, instructions);
        success(`Deployment instructions saved: ${instructionsPath}`);

        // Get package size
        const stats = fs.statSync(packagePath);
        const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);

        log('\n🎉 Deployment package ready!\n', 'green');
        
        log('📦 Package Details:', 'cyan');
        log(`   File: ${packagePath}`, 'blue');
        log(`   Size: ${sizeInMB} MB`, 'blue');
        log(`   Instructions: ${instructionsPath}`, 'blue');
        
        log('\n🌐 Target Domain:', 'cyan');
        log(`   ${DEPLOYMENT_CONFIG.protocol}://${DEPLOYMENT_CONFIG.domain}`, 'blue');
        
        log('\n📋 Next Steps:', 'cyan');
        log('   1. Upload the zip file to your web server', 'blue');
        log('   2. Extract files to your domain\'s root directory', 'blue');
        log('   3. Test the application with the provided test cards', 'blue');
        log('   4. Verify SSL certificate is working', 'blue');
        
        log('\n📖 Full instructions available in:', 'yellow');
        log(`   ${instructionsPath}`, 'yellow');
        
    } catch (e) {
        error(`Deployment preparation failed: ${e.message}`);
    }
};

// Run the main function
main();