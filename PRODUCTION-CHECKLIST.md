# Production Deployment Checklist

## Pre-Deployment Security & Configuration

### ✅ Configuration Updates
- [ ] Set `isProduction = true` in `src/config/constants.ts`
- [ ] Verify Live Application ID: `f29bbd7d-6793-4e8c-bc11-009a03283237`
- [ ] Verify Live Certificate ID: `df09b961-8d62-4fde-a83c-855f9335f8cd`
- [ ] Verify Merchant Profile ID: `651621`

### ✅ Security Requirements
- [ ] HTTPS certificate installed and configured
- [ ] PCI DSS compliance verified for hosting environment
- [ ] Remove all `console.log` statements containing sensitive data
- [ ] Implement proper error logging (without exposing card data)
- [ ] Set up monitoring and alerting for failed transactions

### ✅ API Integration
- [ ] Replace mock API service with real Iveri API calls
- [ ] Test API connectivity in staging environment
- [ ] Implement proper error handling for API failures
- [ ] Set up retry logic for network failures
- [ ] Configure timeout settings for API calls

### ✅ Testing
- [ ] Test payment flow with Iveri test cards
- [ ] Verify receipt generation and printing
- [ ] Test error scenarios (declined cards, network issues)
- [ ] Mobile responsiveness testing
- [ ] Cross-browser compatibility testing
- [ ] Load testing for expected traffic

### ✅ Performance
- [ ] Run `npm run build` and verify no errors
- [ ] Check bundle size (should be under 1MB)
- [ ] Implement CDN for static assets
- [ ] Enable gzip compression on server
- [ ] Set up proper caching headers

### ✅ Monitoring & Analytics
- [ ] Set up application monitoring (e.g., Sentry)
- [ ] Implement transaction logging (without sensitive data)
- [ ] Set up uptime monitoring
- [ ] Configure performance monitoring
- [ ] Set up alerts for critical errors

### ✅ Backup & Recovery
- [ ] Database backup strategy (if applicable)
- [ ] Application backup and rollback plan
- [ ] Document recovery procedures
- [ ] Test backup restoration process

### ✅ Legal & Compliance
- [ ] Privacy policy updated for payment processing
- [ ] Terms of service include payment terms
- [ ] PCI DSS compliance documentation
- [ ] Data retention policy defined
- [ ] GDPR compliance (if applicable)

## Deployment Steps

### 1. Final Build
```bash
npm ci --production
npm run build
npm run lint
```

### 2. Deploy to Staging
- [ ] Deploy to staging environment
- [ ] Run full test suite
- [ ] Verify all functionality works
- [ ] Performance testing

### 3. Production Deployment
- [ ] Deploy to production server
- [ ] Verify HTTPS is working
- [ ] Test payment flow with small amount
- [ ] Monitor logs for any errors
- [ ] Verify receipt printing works

### 4. Post-Deployment
- [ ] Monitor application for 24 hours
- [ ] Check error logs
- [ ] Verify transaction processing
- [ ] Test from different devices/browsers
- [ ] Document any issues and resolutions

## Emergency Contacts

- **Iveri Support**: [Contact details from Iveri portal]
- **Technical Lead**: [Your technical contact]
- **System Administrator**: [Server admin contact]

## Rollback Plan

If issues are detected:
1. Immediately switch back to previous version
2. Investigate issues in staging environment
3. Fix issues and re-test
4. Re-deploy when confident

## Test Card Numbers (Staging Only)

**Never use these in production!**
- Visa: 4000000000000002
- Mastercard: 5200000000000007
- Expiry: 12/25
- CVV: 123

## Production URLs

- **Application**: [Your production URL]
- **Iveri Portal**: https://portal.iveri.co.za
- **Monitoring Dashboard**: [Your monitoring URL]

---

**⚠️ CRITICAL**: Never deploy to production without completing ALL items in this checklist!