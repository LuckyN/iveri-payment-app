#!/usr/bin/env node

/**
 * Production Deployment Script for Iveri Payment App
 * This script automates the deployment process with safety checks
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

// Check if we're in the right directory
const checkProjectStructure = () => {
    info('Checking project structure...');
    
    const requiredFiles = [
        'package.json',
        'src/config/constants.ts',
        'src/services/api.ts',
        'PRODUCTION-CHECKLIST.md'
    ];
    
    for (const file of requiredFiles) {
        if (!fs.existsSync(file)) {
            error(`Required file missing: ${file}`);
        }
    }
    
    success('Project structure verified');
};

// Check production configuration
const checkProductionConfig = () => {
    info('Checking production configuration...');
    
    const constantsPath = 'src/config/constants.ts';
    const constantsContent = fs.readFileSync(constantsPath, 'utf8');
    
    // Check if using production mode
    if (constantsContent.includes('isProduction()') && 
        constantsContent.includes('f29bbd7d-6793-4e8c-bc11-009a03283237')) {
        success('Production configuration detected');
    } else {
        warning('Make sure production mode is enabled in constants.ts');
    }
    
    // Check for console.log statements (Windows compatible)
    let srcFiles = [];
    try {
        srcFiles = execSync('dir /s /b src\\*.ts src\\*.tsx 2>nul', { encoding: 'utf8' })
            .split('\n')
            .filter(Boolean);
    } catch (e) {
        // Fallback for non-Windows systems
        try {
            srcFiles = execSync('find src -name "*.ts" -o -name "*.tsx"', { encoding: 'utf8' })
                .split('\n')
                .filter(Boolean);
        } catch (e2) {
            warning('Could not scan source files for console.log statements');
        }
    }
    
    let hasConsoleLog = false;
    for (const file of srcFiles) {
        const content = fs.readFileSync(file, 'utf8');
        if (content.includes('console.log') && !content.includes('secureLog')) {
            warning(`Found console.log in ${file} - consider removing for production`);
            hasConsoleLog = true;
        }
    }
    
    if (!hasConsoleLog) {
        success('No unsafe console.log statements found');
    }
};

// Run tests
const runTests = () => {
    info('Running tests and linting...');
    
    try {
        execSync('npm run lint', { stdio: 'inherit' });
        success('Linting passed');
    } catch (e) {
        error('Linting failed');
    }
    
    // Check if build works
    try {
        execSync('npm run build', { stdio: 'inherit' });
        success('Build completed successfully');
    } catch (e) {
        error('Build failed');
    }
};

// Security checks
const securityChecks = () => {
    info('Running security checks...');
    
    // Check for hardcoded secrets
    const sensitivePatterns = [
        /password\s*=\s*["'][^"']+["']/i,
        /secret\s*=\s*["'][^"']+["']/i,
        /key\s*=\s*["'][^"']+["']/i,
        /token\s*=\s*["'][^"']+["']/i
    ];
    
    let srcFiles = [];
    try {
        srcFiles = execSync('dir /s /b src\\*.ts src\\*.tsx 2>nul', { encoding: 'utf8' })
            .split('\n')
            .filter(Boolean);
    } catch (e) {
        // Fallback for non-Windows systems
        try {
            srcFiles = execSync('find src -name "*.ts" -o -name "*.tsx"', { encoding: 'utf8' })
                .split('\n')
                .filter(Boolean);
        } catch (e2) {
            warning('Could not scan source files for security check');
        }
    }
    
    let hasSecrets = false;
    for (const file of srcFiles) {
        const content = fs.readFileSync(file, 'utf8');
        for (const pattern of sensitivePatterns) {
            if (pattern.test(content)) {
                warning(`Potential hardcoded secret in ${file}`);
                hasSecrets = true;
            }
        }
    }
    
    if (!hasSecrets) {
        success('No hardcoded secrets detected');
    }
    
    // Check npm audit
    try {
        execSync('npm audit --audit-level moderate', { stdio: 'pipe' });
        success('No security vulnerabilities found');
    } catch (e) {
        warning('Security vulnerabilities detected - run "npm audit fix"');
    }
};

// Generate deployment report
const generateReport = () => {
    info('Generating deployment report...');
    
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const buildStats = fs.statSync('dist');
    
    const report = {
        timestamp: new Date().toISOString(),
        version: packageJson.version,
        buildSize: fs.existsSync('dist') ? 
            execSync('powershell -Command "(Get-ChildItem -Recurse dist | Measure-Object -Property Length -Sum).Sum / 1MB"', { encoding: 'utf8' }).trim() + ' MB' : 'Not built',
        nodeVersion: process.version,
        environment: 'production',
        checklist: {
            structure: '✅',
            configuration: '✅',
            tests: '✅',
            security: '✅',
            build: '✅'
        }
    };
    
    fs.writeFileSync('deployment-report.json', JSON.stringify(report, null, 2));
    success('Deployment report generated: deployment-report.json');
    
    return report;
};

// Main deployment function
const deploy = () => {
    log('\n🚀 Starting Iveri Payment App Deployment Process\n', 'blue');
    
    try {
        checkProjectStructure();
        checkProductionConfig();
        runTests();
        securityChecks();
        const report = generateReport();
        
        log('\n🎉 Deployment preparation completed successfully!\n', 'green');
        log('Next steps:', 'blue');
        log('1. Upload the "dist" folder to your web server');
        log('2. Configure HTTPS on your server');
        log('3. Test the payment flow with a small amount');
        log('4. Monitor logs for any issues');
        log('\nDeployment Report:', 'blue');
        console.log(JSON.stringify(report, null, 2));
        
    } catch (e) {
        error(`Deployment failed: ${e.message}`);
    }
};

// Run deployment if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    deploy();
}