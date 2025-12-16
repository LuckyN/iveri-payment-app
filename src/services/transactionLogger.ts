import CryptoJS from 'crypto-js';

// Transaction log entry interface
export interface TransactionLogEntry {
    id: string;
    timestamp: Date;
    userId: string;
    username: string;
    type: 'payment' | 'test' | 'refund' | 'void';
    status: 'pending' | 'success' | 'failed' | 'cancelled';
    environment: 'Test' | 'Live';
    
    // Transaction details
    amount: number;
    currency: string;
    merchantReference?: string;
    cardNumber: string; // Masked
    
    // Gateway response
    transactionId?: string;
    authCode?: string;
    responseCode?: string;
    responseMessage?: string;
    
    // Processing details
    duration?: number;
    endpoint: string;
    
    // Error details (if failed)
    errorCode?: string;
    errorMessage?: string;
    errorDetails?: any;
    
    // Additional metadata
    deviceInfo?: {
        userAgent: string;
        platform: string;
        timestamp: Date;
    };
}

// Activity log entry for general system activities
export interface ActivityLogEntry {
    id: string;
    timestamp: Date;
    userId: string;
    username: string;
    action: string;
    details: string;
    category: 'auth' | 'config' | 'transaction' | 'system' | 'error';
    severity: 'info' | 'warning' | 'error' | 'critical';
    metadata?: any;
}

// Transaction statistics interface
export interface TransactionStats {
    total: number;
    successful: number;
    failed: number;
    pending: number;
    totalAmount: number;
    averageAmount: number;
    byEnvironment: { Test: number; Live: number };
    byType: Record<string, number>;
}

// Export logs interface
export interface ExportedLogs {
    transactions: TransactionLogEntry[];
    activities: ActivityLogEntry[];
    exportedAt: Date;
}

// Encrypted storage keys
const TRANSACTION_LOG_KEY = 'iveri_transaction_log_encrypted';
const ACTIVITY_LOG_KEY = 'iveri_activity_log_encrypted';
const ENCRYPTION_KEY = 'IveriLoggerService2024SecureKey!@#';

// Export the class for extensibility, testing, and proper module imports
export class TransactionLoggerService {
    private transactionLogs: TransactionLogEntry[] = [];
    private activityLogs: ActivityLogEntry[] = [];
    private maxLogEntries = 1000; // Limit to prevent storage overflow

    constructor() {
        this.loadLogs();
    }

    // Encrypt data before storing
    private encrypt(data: string): string {
        return CryptoJS.AES.encrypt(data, ENCRYPTION_KEY).toString();
    }

    // Decrypt data after loading
    private decrypt(encryptedData: string): string {
        const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
        return bytes.toString(CryptoJS.enc.Utf8);
    }

    // Load logs from encrypted localStorage
    private loadLogs(): void {
        try {
            // Load transaction logs
            const encryptedTransactionData = localStorage.getItem(TRANSACTION_LOG_KEY);
            if (encryptedTransactionData) {
                const decryptedData = this.decrypt(encryptedTransactionData);
                const logData = JSON.parse(decryptedData);
                this.transactionLogs = logData.map((log: any) => ({
                    ...log,
                    timestamp: new Date(log.timestamp),
                    deviceInfo: log.deviceInfo ? {
                        ...log.deviceInfo,
                        timestamp: new Date(log.deviceInfo.timestamp)
                    } : undefined
                }));
            }

            // Load activity logs
            const encryptedActivityData = localStorage.getItem(ACTIVITY_LOG_KEY);
            if (encryptedActivityData) {
                const decryptedData = this.decrypt(encryptedActivityData);
                const logData = JSON.parse(decryptedData);
                this.activityLogs = logData.map((log: any) => ({
                    ...log,
                    timestamp: new Date(log.timestamp)
                }));
            }
        } catch (error) {
            console.error('Failed to load logs:', error);
            this.transactionLogs = [];
            this.activityLogs = [];
        }
    }

    // Save logs to encrypted localStorage
    private saveLogs(): void {
        try {
            // Limit log size to prevent storage overflow
            if (this.transactionLogs.length > this.maxLogEntries) {
                this.transactionLogs = this.transactionLogs.slice(-this.maxLogEntries);
            }
            if (this.activityLogs.length > this.maxLogEntries) {
                this.activityLogs = this.activityLogs.slice(-this.maxLogEntries);
            }

            // Save transaction logs
            const transactionData = JSON.stringify(this.transactionLogs);
            const encryptedTransactionData = this.encrypt(transactionData);
            localStorage.setItem(TRANSACTION_LOG_KEY, encryptedTransactionData);

            // Save activity logs
            const activityData = JSON.stringify(this.activityLogs);
            const encryptedActivityData = this.encrypt(activityData);
            localStorage.setItem(ACTIVITY_LOG_KEY, encryptedActivityData);
        } catch (error) {
            console.error('Failed to save logs:', error);
        }
    }

    // Mask card number for logging
    private maskCardNumber(cardNumber: string): string {
        if (!cardNumber || cardNumber.length < 4) return '****';
        return `****-****-****-${cardNumber.slice(-4)}`;
    }

    // Get device information
    private getDeviceInfo() {
        return {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            timestamp: new Date()
        };
    }

    // Log transaction
    logTransaction(
        userId: string,
        username: string,
        type: TransactionLogEntry['type'],
        status: TransactionLogEntry['status'],
        environment: 'Test' | 'Live',
        transactionData: {
            amount: number;
            currency: string;
            cardNumber: string;
            merchantReference?: string;
            endpoint: string;
            duration?: number;
        },
        response?: {
            transactionId?: string;
            authCode?: string;
            responseCode?: string;
            responseMessage?: string;
        },
        error?: {
            code?: string;
            message?: string;
            details?: any;
        }
    ): string {
        const logEntry: TransactionLogEntry = {
            id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            timestamp: new Date(),
            userId,
            username,
            type,
            status,
            environment,
            amount: transactionData.amount,
            currency: transactionData.currency,
            merchantReference: transactionData.merchantReference,
            cardNumber: this.maskCardNumber(transactionData.cardNumber),
            endpoint: transactionData.endpoint,
            duration: transactionData.duration,
            deviceInfo: this.getDeviceInfo()
        };

        // Add response data if provided
        if (response) {
            logEntry.transactionId = response.transactionId;
            logEntry.authCode = response.authCode;
            logEntry.responseCode = response.responseCode;
            logEntry.responseMessage = response.responseMessage;
        }

        // Add error data if provided
        if (error) {
            logEntry.errorCode = error.code;
            logEntry.errorMessage = error.message;
            logEntry.errorDetails = error.details;
        }

        this.transactionLogs.push(logEntry);
        this.saveLogs();

        // Also log as activity
        this.logActivity(
            userId,
            username,
            `${type.toUpperCase()}_${status.toUpperCase()}`,
            `${type} transaction ${status}: ${transactionData.currency} ${transactionData.amount}`,
            'transaction',
            status === 'failed' ? 'error' : 'info',
            { transactionId: logEntry.id, environment }
        );

        return logEntry.id;
    }

    // Log general activity
    logActivity(
        userId: string,
        username: string,
        action: string,
        details: string,
        category: ActivityLogEntry['category'],
        severity: ActivityLogEntry['severity'] = 'info',
        metadata?: any
    ): string {
        const logEntry: ActivityLogEntry = {
            id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            timestamp: new Date(),
            userId,
            username,
            action,
            details,
            category,
            severity,
            metadata
        };

        this.activityLogs.push(logEntry);
        this.saveLogs();
        return logEntry.id;
    }

    // Get transaction logs with filtering
    getTransactionLogs(filters?: {
        userId?: string;
        type?: TransactionLogEntry['type'];
        status?: TransactionLogEntry['status'];
        environment?: 'Test' | 'Live';
        dateFrom?: Date;
        dateTo?: Date;
        limit?: number;
    }): TransactionLogEntry[] {
        let logs = [...this.transactionLogs];

        if (filters) {
            if (filters.userId) {
                logs = logs.filter(log => log.userId === filters.userId);
            }
            if (filters.type) {
                logs = logs.filter(log => log.type === filters.type);
            }
            if (filters.status) {
                logs = logs.filter(log => log.status === filters.status);
            }
            if (filters.environment) {
                logs = logs.filter(log => log.environment === filters.environment);
            }
            if (filters.dateFrom) {
                logs = logs.filter(log => log.timestamp >= filters.dateFrom!);
            }
            if (filters.dateTo) {
                logs = logs.filter(log => log.timestamp <= filters.dateTo!);
            }
        }

        // Sort by timestamp (newest first)
        logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        // Apply limit
        if (filters?.limit) {
            logs = logs.slice(0, filters.limit);
        }

        return logs;
    }

    // Get activity logs with filtering
    getActivityLogs(filters?: {
        userId?: string;
        category?: ActivityLogEntry['category'];
        severity?: ActivityLogEntry['severity'];
        dateFrom?: Date;
        dateTo?: Date;
        limit?: number;
    }): ActivityLogEntry[] {
        let logs = [...this.activityLogs];

        if (filters) {
            if (filters.userId) {
                logs = logs.filter(log => log.userId === filters.userId);
            }
            if (filters.category) {
                logs = logs.filter(log => log.category === filters.category);
            }
            if (filters.severity) {
                logs = logs.filter(log => log.severity === filters.severity);
            }
            if (filters.dateFrom) {
                logs = logs.filter(log => log.timestamp >= filters.dateFrom!);
            }
            if (filters.dateTo) {
                logs = logs.filter(log => log.timestamp <= filters.dateTo!);
            }
        }

        // Sort by timestamp (newest first)
        logs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

        // Apply limit
        if (filters?.limit) {
            logs = logs.slice(0, filters.limit);
        }

        return logs;
    }

    // Get transaction statistics
    getTransactionStats(userId?: string): TransactionStats {
        let logs = this.transactionLogs;
        if (userId) {
            logs = logs.filter(log => log.userId === userId);
        }

        const stats: TransactionStats = {
            total: logs.length,
            successful: logs.filter(log => log.status === 'success').length,
            failed: logs.filter(log => log.status === 'failed').length,
            pending: logs.filter(log => log.status === 'pending').length,
            totalAmount: logs.reduce((sum, log) => sum + log.amount, 0),
            averageAmount: 0,
            byEnvironment: {
                Test: logs.filter(log => log.environment === 'Test').length,
                Live: logs.filter(log => log.environment === 'Live').length
            },
            byType: {} as Record<string, number>
        };

        stats.averageAmount = stats.total > 0 ? stats.totalAmount / stats.total : 0;

        // Count by type
        logs.forEach(log => {
            stats.byType[log.type] = (stats.byType[log.type] || 0) + 1;
        });

        return stats;
    }

    // Export logs for backup/analysis
    exportLogs(): ExportedLogs {
        return {
            transactions: this.transactionLogs,
            activities: this.activityLogs,
            exportedAt: new Date()
        };
    }

    // Clear old logs (keep last N days)
    clearOldLogs(daysToKeep: number = 30): void {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

        this.transactionLogs = this.transactionLogs.filter(
            log => log.timestamp >= cutoffDate
        );
        this.activityLogs = this.activityLogs.filter(
            log => log.timestamp >= cutoffDate
        );

        this.saveLogs();
    }

    // Reset all logs (development only)
    resetAllLogs(): void {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Cannot reset logs in production');
        }
        
        localStorage.removeItem(TRANSACTION_LOG_KEY);
        localStorage.removeItem(ACTIVITY_LOG_KEY);
        this.transactionLogs = [];
        this.activityLogs = [];
    }
}

// Export singleton instance as named export
export const transactionLogger = new TransactionLoggerService();

// Default export for compatibility
export default transactionLogger;