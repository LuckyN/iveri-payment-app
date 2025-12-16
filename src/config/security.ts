/**
 * Security Configuration for Payment Portal
 * Centralized security settings and PIN management
 */

// PIN Authentication Configuration
export const PIN_CONFIG = {
    // Default PIN (can be changed for production)
    defaultPin: '99999',
    
    // PIN Requirements
    length: 5,
    maxAttempts: 5,
    
    // Session Management
    sessionTimeout: 30 * 60 * 1000, // 30 minutes in milliseconds
    autoLogoutWarning: 5 * 60 * 1000, // 5 minutes warning before logout
    
    // Security Features
    enableBruteForceProtection: true,
    enableSessionTimeout: true,
    enableAuditLogging: true,
    
    // Development Settings
    showPinInDevelopment: true,
    bypassPinInDevelopment: false, // Set to true to skip PIN in dev mode
};

// Security Audit Logging
export interface SecurityAuditLog {
    timestamp: Date;
    event: 'login_attempt' | 'login_success' | 'login_failed' | 'logout' | 'session_timeout';
    details: {
        attempts?: number;
        ip?: string;
        userAgent?: string;
        sessionDuration?: number;
    };
}

export class SecurityManager {
    private static auditLogs: SecurityAuditLog[] = [];
    private static sessionStartTime: Date | null = null;
    private static sessionTimeoutId: NodeJS.Timeout | null = null;

    // PIN Validation
    static validatePin(inputPin: string): boolean {
        return inputPin === PIN_CONFIG.defaultPin;
    }

    // Session Management
    static startSession(): void {
        this.sessionStartTime = new Date();
        this.logSecurityEvent('login_success');
        
        if (PIN_CONFIG.enableSessionTimeout) {
            this.resetSessionTimeout();
        }
    }

    static endSession(): void {
        const sessionDuration = this.sessionStartTime 
            ? Date.now() - this.sessionStartTime.getTime()
            : 0;

        this.logSecurityEvent('logout', { sessionDuration });
        this.sessionStartTime = null;
        
        if (this.sessionTimeoutId) {
            clearTimeout(this.sessionTimeoutId);
            this.sessionTimeoutId = null;
        }
    }

    static resetSessionTimeout(): void {
        if (this.sessionTimeoutId) {
            clearTimeout(this.sessionTimeoutId);
        }

        this.sessionTimeoutId = setTimeout(() => {
            this.logSecurityEvent('session_timeout');
            // In a real app, this would trigger logout
            console.warn('Session timeout - user should be logged out');
        }, PIN_CONFIG.sessionTimeout);
    }

    // Audit Logging
    static logSecurityEvent(
        event: SecurityAuditLog['event'], 
        details: SecurityAuditLog['details'] = {}
    ): void {
        if (!PIN_CONFIG.enableAuditLogging) return;

        const logEntry: SecurityAuditLog = {
            timestamp: new Date(),
            event,
            details: {
                ...details,
                ip: this.getClientIP(),
                userAgent: navigator.userAgent
            }
        };

        this.auditLogs.push(logEntry);
        
        // Keep only last 100 entries
        if (this.auditLogs.length > 100) {
            this.auditLogs = this.auditLogs.slice(-100);
        }

        // Log to console in development
        if (process.env.NODE_ENV === 'development') {
            console.log('Security Event:', logEntry);
        }
    }

    // Get Security Audit Logs
    static getAuditLogs(): SecurityAuditLog[] {
        return [...this.auditLogs];
    }

    // Get Client IP (simplified for demo)
    private static getClientIP(): string {
        // In a real application, this would get the actual client IP
        return 'localhost';
    }

    // Generate Security Report
    static generateSecurityReport(): {
        totalLogins: number;
        failedAttempts: number;
        averageSessionDuration: number;
        lastLogin: Date | null;
        securityEvents: SecurityAuditLog[];
    } {
        const logins = this.auditLogs.filter(log => log.event === 'login_success');
        const failures = this.auditLogs.filter(log => log.event === 'login_failed');
        const logouts = this.auditLogs.filter(log => log.event === 'logout');
        
        const avgSessionDuration = logouts.length > 0
            ? logouts.reduce((sum, log) => sum + (log.details.sessionDuration || 0), 0) / logouts.length
            : 0;

        return {
            totalLogins: logins.length,
            failedAttempts: failures.length,
            averageSessionDuration: avgSessionDuration,
            lastLogin: logins.length > 0 ? logins[logins.length - 1].timestamp : null,
            securityEvents: this.auditLogs
        };
    }
}

// PIN Strength Validation (for future PIN changes)
export const validatePinStrength = (pin: string): {
    isValid: boolean;
    errors: string[];
    strength: 'weak' | 'medium' | 'strong';
} => {
    const errors: string[] = [];
    
    // Length check
    if (pin.length !== PIN_CONFIG.length) {
        errors.push(`PIN must be exactly ${PIN_CONFIG.length} digits`);
    }
    
    // Digits only
    if (!/^\d+$/.test(pin)) {
        errors.push('PIN must contain only digits');
    }
    
    // No sequential numbers
    if (/01234|12345|23456|34567|45678|56789/.test(pin)) {
        errors.push('PIN cannot contain sequential numbers');
    }
    
    // No repeated digits
    if (/(.)\1{2,}/.test(pin)) {
        errors.push('PIN cannot have more than 2 repeated digits');
    }
    
    // Common weak PINs
    const weakPins = ['00000', '11111', '22222', '33333', '44444', '55555', '66666', '77777', '88888', '99999', '12345', '54321'];
    if (weakPins.includes(pin)) {
        errors.push('PIN is too common and easily guessed');
    }
    
    // Determine strength
    let strength: 'weak' | 'medium' | 'strong' = 'strong';
    if (errors.length > 2) {
        strength = 'weak';
    } else if (errors.length > 0) {
        strength = 'medium';
    }
    
    return {
        isValid: errors.length === 0,
        errors,
        strength
    };
};

// Environment-specific PIN handling
export const getPinForEnvironment = (): string => {
    // In production, this could read from environment variables
    // For now, return the default PIN
    return PIN_CONFIG.defaultPin;
};

// Security Headers (for production deployment)
export const SECURITY_HEADERS = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
};

// Rate Limiting Configuration
export const RATE_LIMIT_CONFIG = {
    maxAttemptsPerMinute: 10,
    maxAttemptsPerHour: 50,
    blockDurationMinutes: 15,
    enableRateLimit: true
};