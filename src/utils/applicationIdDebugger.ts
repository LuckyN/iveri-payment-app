/**
 * ApplicationId Debugger for Iveri Gateway Integration
 * Helps identify and resolve ApplicationId-related issues
 */

import { getCurrentIveriConfig } from '../config/dynamicConfig';
import { IveriTransactionPayload } from '../types/iveri';

export interface ApplicationIdDebugInfo {
    currentConfig: any;
    payloadStructure: any;
    validationResults: any;
    recommendations: string[];
}

export class ApplicationIdDebugger {
    
    /**
     * Comprehensive debug analysis for ApplicationId issues
     */
    static analyzeApplicationIdIssue(): ApplicationIdDebugInfo {
        const currentConfig = getCurrentIveriConfig();
        
        const debugInfo: ApplicationIdDebugInfo = {
            currentConfig: {
                environment: currentConfig.mode,
                merchantProfileId: currentConfig.merchantProfileId,
                applicationId: currentConfig.applicationId,
                certificateId: currentConfig.certificateId,
                applicationIdLength: currentConfig.applicationId?.length || 0,
                applicationIdType: typeof currentConfig.applicationId,
                isEmpty: !currentConfig.applicationId || currentConfig.applicationId.trim() === ''
            },
            payloadStructure: {},
            validationResults: {},
            recommendations: []
        };
        
        // Analyze ApplicationId format
        this.analyzeApplicationIdFormat(debugInfo);
        
        // Generate test payload
        this.generateTestPayload(debugInfo);
        
        // Validate configuration
        this.validateConfiguration(debugInfo);
        
        // Generate recommendations
        this.generateRecommendations(debugInfo);
        
        return debugInfo;
    }
    
    /**
     * Analyze ApplicationId format and characteristics
     */
    private static analyzeApplicationIdFormat(debugInfo: ApplicationIdDebugInfo): void {
        const appId = debugInfo.currentConfig.applicationId;
        
        debugInfo.validationResults.formatAnalysis = {
            isString: typeof appId === 'string',
            hasValue: !!appId,
            isNotEmpty: appId && appId.trim() !== '',
            length: appId?.length || 0,
            containsSpaces: appId?.includes(' ') || false,
            containsSpecialChars: /[^a-zA-Z0-9\-_]/.test(appId || ''),
            isUUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(appId || ''),
            isAlphanumeric: /^[a-zA-Z0-9]+$/.test(appId || ''),
            startsWithLetter: /^[a-zA-Z]/.test(appId || ''),
            caseAnalysis: {
                isLowerCase: appId === appId?.toLowerCase(),
                isUpperCase: appId === appId?.toUpperCase(),
                isMixedCase: appId !== appId?.toLowerCase() && appId !== appId?.toUpperCase()
            }
        };
    }
    
    /**
     * Generate test payload to verify structure
     */
    private static generateTestPayload(debugInfo: ApplicationIdDebugInfo): void {
        const currentConfig = getCurrentIveriConfig();
        
        const testPayload: IveriTransactionPayload = {
            MerchantProfileId: currentConfig.merchantProfileId,
            ApplicationId: currentConfig.applicationId,
            CertificateId: currentConfig.certificateId,
            Transaction: {
                Type: "Debit",
                Amount: 1000,
                Currency: "USD",
                Pan: "4000000000000002",
                ExpiryDate: "1225",
                Cvv: "123",
                CardHolderPresent: false,
                MerchantReference: "DEBUG-TEST-001",
                SoftwareIdentity: {
                    ApplicationName: "NovaglowApp",
                    ApplicationVersion: "1.0.0"
                }
            }
        };
        
        debugInfo.payloadStructure = {
            payload: testPayload,
            serialized: JSON.stringify(testPayload, null, 2),
            fieldPresence: {
                hasMerchantProfileId: !!testPayload.MerchantProfileId,
                hasApplicationId: !!testPayload.ApplicationId,
                hasCertificateId: !!testPayload.CertificateId,
                hasTransaction: !!testPayload.Transaction
            },
            fieldValues: {
                merchantProfileId: testPayload.MerchantProfileId,
                applicationId: testPayload.ApplicationId,
                certificateId: testPayload.CertificateId
            }
        };
    }
    
    /**
     * Validate configuration against known requirements
     */
    private static validateConfiguration(debugInfo: ApplicationIdDebugInfo): void {
        const config = debugInfo.currentConfig;
        const validation: any = {
            errors: [],
            warnings: [],
            passed: []
        };
        
        // Required field validation
        if (!config.applicationId) {
            validation.errors.push('ApplicationId is missing');
        } else if (config.isEmpty) {
            validation.errors.push('ApplicationId is empty');
        } else {
            validation.passed.push('ApplicationId is present');
        }
        
        if (!config.merchantProfileId) {
            validation.errors.push('MerchantProfileId is missing');
        } else {
            validation.passed.push('MerchantProfileId is present');
        }
        
        if (!config.certificateId) {
            validation.errors.push('CertificateId is missing');
        } else {
            validation.passed.push('CertificateId is present');
        }
        
        // Format validation
        if (config.applicationId) {
            if (config.applicationId.includes(' ')) {
                validation.warnings.push('ApplicationId contains spaces');
            }
            
            if (config.applicationId.length < 3) {
                validation.warnings.push('ApplicationId is very short (< 3 characters)');
            }
            
            if (config.applicationId.length > 50) {
                validation.warnings.push('ApplicationId is very long (> 50 characters)');
            }
        }
        
        // Environment-specific validation
        if (config.environment === 'Live') {
            if (config.applicationId === '96bc06b2-3b2a-4e5e-9c9c-9d4aa777fc88') {
                validation.errors.push('Using Test ApplicationId in Live environment');
            }
        } else if (config.environment === 'Test') {
            if (config.applicationId === 'f29bbd7d-6793-4e8c-bc11-009a03283237') {
                validation.warnings.push('Using Live ApplicationId in Test environment');
            }
        }
        
        debugInfo.validationResults.configValidation = validation;
    }
    
    /**
     * Generate actionable recommendations
     */
    private static generateRecommendations(debugInfo: ApplicationIdDebugInfo): void {
        const recommendations: string[] = [];
        const config = debugInfo.currentConfig;
        const validation = debugInfo.validationResults.configValidation;
        
        // Critical issues
        if (validation.errors.length > 0) {
            recommendations.push('🚨 CRITICAL: Fix configuration errors before proceeding');
            validation.errors.forEach((error: string) => {
                recommendations.push(`   - ${error}`);
            });
        }
        
        // ApplicationId specific recommendations
        if (config.environment === 'Live' && config.applicationId === 'f29bbd7d-6793-4e8c-bc11-009a03283237') {
            recommendations.push('✅ Using correct Live ApplicationId (UUID format)');
            recommendations.push('📞 If still getting errors, contact Iveri support to verify ApplicationId registration');
            recommendations.push('🔍 Ensure ApplicationId is linked to MerchantProfileId "651621"');
        }
        
        if (config.environment === 'Test' && config.applicationId === '96bc06b2-3b2a-4e5e-9c9c-9d4aa777fc88') {
            recommendations.push('✅ Using correct Test ApplicationId');
        }
        
        // General recommendations
        if (validation.warnings.length > 0) {
            recommendations.push('⚠️ Address these warnings:');
            validation.warnings.forEach((warning: string) => {
                recommendations.push(`   - ${warning}`);
            });
        }
        
        // Debugging steps
        recommendations.push('🔧 Debugging steps:');
        recommendations.push('   1. Check processing console for exact payload sent');
        recommendations.push('   2. Verify environment selection matches intended target');
        recommendations.push('   3. Test with known working credentials first');
        recommendations.push('   4. Contact Iveri support if ApplicationId registration is unclear');
        
        debugInfo.recommendations = recommendations;
    }
    
    /**
     * Log debug information to console
     */
    static logDebugInfo(): ApplicationIdDebugInfo {
        const debugInfo = this.analyzeApplicationIdIssue();
        
        console.group('🔍 ApplicationId Debug Analysis');
        console.log('Current Configuration:', debugInfo.currentConfig);
        console.log('Payload Structure:', debugInfo.payloadStructure);
        console.log('Validation Results:', debugInfo.validationResults);
        console.log('Recommendations:', debugInfo.recommendations);
        console.groupEnd();
        
        return debugInfo;
    }
    
    /**
     * Generate debug report as string
     */
    static generateDebugReport(): string {
        const debugInfo = this.analyzeApplicationIdIssue();
        
        let report = '=== ApplicationId Debug Report ===\n\n';
        
        report += 'CURRENT CONFIGURATION:\n';
        report += `Environment: ${debugInfo.currentConfig.environment}\n`;
        report += `MerchantProfileId: ${debugInfo.currentConfig.merchantProfileId}\n`;
        report += `ApplicationId: "${debugInfo.currentConfig.applicationId}"\n`;
        report += `CertificateId: ${debugInfo.currentConfig.certificateId}\n\n`;
        
        report += 'VALIDATION RESULTS:\n';
        if (debugInfo.validationResults.configValidation.errors.length > 0) {
            report += 'ERRORS:\n';
            debugInfo.validationResults.configValidation.errors.forEach((error: string) => {
                report += `  - ${error}\n`;
            });
        }
        
        if (debugInfo.validationResults.configValidation.warnings.length > 0) {
            report += 'WARNINGS:\n';
            debugInfo.validationResults.configValidation.warnings.forEach((warning: string) => {
                report += `  - ${warning}\n`;
            });
        }
        
        report += '\nRECOMMENDATIONS:\n';
        debugInfo.recommendations.forEach(rec => {
            report += `${rec}\n`;
        });
        
        report += '\nTEST PAYLOAD:\n';
        report += debugInfo.payloadStructure.serialized;
        
        return report;
    }
}

// Export for use in components
export const debugApplicationId = () => ApplicationIdDebugger.logDebugInfo();
export const getApplicationIdReport = () => ApplicationIdDebugger.generateDebugReport();