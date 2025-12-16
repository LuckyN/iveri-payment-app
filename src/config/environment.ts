// Environment configuration for different deployment stages

export type Environment = 'development' | 'staging' | 'production';

export interface EnvironmentConfig {
    apiUrl: string;
    timeout: number;
    retryAttempts: number;
    enableLogging: boolean;
    enableMockMode: boolean;
    enablePerformanceMonitoring: boolean;
}

const getEnvironment = (): Environment => {
    if (typeof window !== 'undefined') {
        // Browser environment
        return (window as any).__ENV__ || 'development';
    }
    
    // Node environment
    return (typeof process !== 'undefined' ? process.env.NODE_ENV as Environment : 'development') || 'development';
};

const environmentConfigs: Record<Environment, EnvironmentConfig> = {
    development: {
        apiUrl: 'https://portal.iveri.co.za/api/v1/debit',
        timeout: 30000,
        retryAttempts: 3,
        enableLogging: true,
        enableMockMode: true,
        enablePerformanceMonitoring: false,
    },
    staging: {
        apiUrl: 'https://portal.iveri.co.za/api/v1/debit',
        timeout: 25000,
        retryAttempts: 3,
        enableLogging: true,
        enableMockMode: false,
        enablePerformanceMonitoring: true,
    },
    production: {
        apiUrl: 'https://portal.iveri.co.za/api/v1/debit',
        timeout: 20000,
        retryAttempts: 2,
        enableLogging: false,
        enableMockMode: false,
        enablePerformanceMonitoring: true,
    },
};

export const currentEnvironment = getEnvironment();
export const config = environmentConfigs[currentEnvironment];

// Security helpers
export const isProduction = () => currentEnvironment === 'production';
export const isDevelopment = () => currentEnvironment === 'development';
export const isStaging = () => currentEnvironment === 'staging';

// Logging utility that respects environment settings
export const secureLog = (message: string, data?: any) => {
    if (config.enableLogging) {
        if (data && typeof data === 'object') {
            // Remove sensitive data in all environments
            const sanitized = { ...data };
            if (sanitized.Pan) sanitized.Pan = `****${sanitized.Pan.slice(-4)}`;
            if (sanitized.Cvv) sanitized.Cvv = '***';
            if (sanitized.cardNumber) sanitized.cardNumber = `****${sanitized.cardNumber.slice(-4)}`;
            if (sanitized.cvv) sanitized.cvv = '***';
            
            console.log(message, sanitized);
        } else {
            console.log(message, data);
        }
    }
};

// Performance monitoring
export const performanceMonitor = {
    startTimer: (label: string) => {
        if (config.enablePerformanceMonitoring) {
            console.time(label);
        }
    },
    
    endTimer: (label: string) => {
        if (config.enablePerformanceMonitoring) {
            console.timeEnd(label);
        }
    },
    
    mark: (eventName: string, data?: any) => {
        if (config.enablePerformanceMonitoring) {
            secureLog(`Performance Mark: ${eventName}`, data);
        }
    }
};