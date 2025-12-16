
# Deployment Instructions for www.novaglowagency.biz

## Package Information
- **Package**: iveri-payment-app-2025-12-15T15-04-48.zip
- **Build Date**: 2025-12-15T15:04:52.728Z
- **Domain**: https://www.novaglowagency.biz

## Quick Upload Instructions

### Method 1: cPanel File Manager (Recommended)
1. Log into your hosting provider's cPanel
2. Open "File Manager"
3. Navigate to your domain's public_html folder
4. Upload the deployment package: iveri-payment-app-2025-12-15T15-04-48.zip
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
- [ ] Visit https://www.novaglowagency.biz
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
Generated on: 15/12/2025, 17:04:52
Package: iveri-payment-app-2025-12-15T15-04-48.zip
