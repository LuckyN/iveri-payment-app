#!/usr/bin/env node

/**
 * Local deployment script for testing deployment process
 * This script simulates the GitHub Actions deployment locally
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Starting local deployment simulation...\n');

try {
  // Step 1: Install dependencies
  console.log('📦 Installing dependencies...');
  execSync('npm ci', { stdio: 'inherit' });

  // Step 2: Run linting
  console.log('\n🔍 Running linting...');
  execSync('npm run lint', { stdio: 'inherit' });

  // Step 3: Build application
  console.log('\n🏗️  Building application...');
  execSync('npm run build', { stdio: 'inherit' });

  // Step 4: Verify build output
  console.log('\n✅ Verifying build output...');
  const distPath = path.join(__dirname, '..', 'dist');
  
  if (!fs.existsSync(distPath)) {
    throw new Error('Build failed: dist directory not found');
  }

  const files = fs.readdirSync(distPath);
  console.log('📁 Build files created:');
  files.forEach(file => {
    const filePath = path.join(distPath, file);
    const stats = fs.statSync(filePath);
    const size = (stats.size / 1024).toFixed(2);
    console.log(`   - ${file} (${size} KB)`);
  });

  // Step 5: Create deployment archive (simulation)
  console.log('\n📦 Creating deployment archive...');
  const archiveName = `iveri-payment-app-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.tar.gz`;
  
  try {
    // Use PowerShell on Windows for archive creation
    execSync(`powershell -Command "Compress-Archive -Path 'dist\\*' -DestinationPath '${archiveName.replace('.tar.gz', '.zip')}'`, { stdio: 'inherit' });
    console.log(`✅ Archive created: ${archiveName.replace('.tar.gz', '.zip')}`);
  } catch (error) {
    console.log('⚠️  Archive creation skipped (compression tool not available)');
  }

  // Step 6: Security check
  console.log('\n🔒 Running security audit...');
  try {
    execSync('npm audit --audit-level moderate', { stdio: 'inherit' });
  } catch (error) {
    console.log('⚠️  Security audit found issues. Review before deploying to production.');
  }

  // Step 7: Performance check
  console.log('\n📊 Build size analysis:');
  const totalSize = files.reduce((total, file) => {
    const filePath = path.join(distPath, file);
    const stats = fs.statSync(filePath);
    return total + stats.size;
  }, 0);
  
  console.log(`   Total build size: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
  
  if (totalSize > 10 * 1024 * 1024) { // 10MB
    console.log('⚠️  Build size is large. Consider code splitting or asset optimization.');
  }

  console.log('\n✅ Local deployment simulation completed successfully!');
  console.log('\n📋 Next steps:');
  console.log('   1. Commit and push to GitHub to trigger automatic deployment');
  console.log('   2. Monitor GitHub Actions for deployment status');
  console.log('   3. Verify deployment at http://93.127.141.189');

} catch (error) {
  console.error('\n❌ Deployment simulation failed:');
  console.error(error.message);
  process.exit(1);
}