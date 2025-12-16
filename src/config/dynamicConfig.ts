// Dynamic configuration manager for runtime environment switching
import { IveriConfig } from "../types/iveri";

export type RuntimeEnvironment = 'Test' | 'Live';

interface EnvironmentCredentials {
    applicationId: string;
    certificateId: string;
}

// Environment credentials from .env
const ENVIRONMENT_CREDENTIALS: Record<RuntimeEnvironment, EnvironmentCredentials> = {
    Test: {
        applicationId: (import.meta as any).env?.VITE_IVERI_TEST_APP_ID || "96bc06b2-3b2a-4e5e-9c9c-9d4aa777fc88",
        certificateId: (import.meta as any).env?.VITE_IVERI_TEST_CERT_ID || "a2120034-9ce1-467e-82e5-e42d349f61d5"
    },
    Live: {
        applicationId: (import.meta as any).env?.VITE_IVERI_LIVE_APP_ID || "f29bbd7d-6793-4e8c-bc11-009a03283237",
        certificateId: (import.meta as any).env?.VITE_IVERI_LIVE_CERT_ID || "df09b961-8d62-4fde-a83c-855f9335f8cd"
    }
};

class ConfigurationManager {
    private currentEnvironment: RuntimeEnvironment = 'Test';
    private listeners: Array<(env: RuntimeEnvironment) => void> = [];

    // Get current environment
    getCurrentEnvironment(): RuntimeEnvironment {
        return this.currentEnvironment;
    }

    // Set environment and notify listeners
    setEnvironment(environment: RuntimeEnvironment): void {
        if (this.currentEnvironment !== environment) {
            this.currentEnvironment = environment;
            this.notifyListeners();
        }
    }

    // Get current Iveri configuration
    getIveriConfig(): IveriConfig {
        const credentials = ENVIRONMENT_CREDENTIALS[this.currentEnvironment];
        
        return {
            merchantProfileId: (import.meta as any).env?.VITE_IVERI_MERCHANT_ID || "651621",
            applicationId: credentials.applicationId,
            certificateId: credentials.certificateId,
            mode: this.currentEnvironment
        };
    }

    // Subscribe to environment changes
    onEnvironmentChange(callback: (env: RuntimeEnvironment) => void): () => void {
        this.listeners.push(callback);
        
        // Return unsubscribe function
        return () => {
            const index = this.listeners.indexOf(callback);
            if (index > -1) {
                this.listeners.splice(index, 1);
            }
        };
    }

    // Notify all listeners of environment change
    private notifyListeners(): void {
        this.listeners.forEach(callback => callback(this.currentEnvironment));
    }

    // Get environment-specific gateway URL
    getGatewayUrl(): string {
        // Same URL for both Test and Live environments
        return "https://portal.iveri.co.za";
    }

    // Check if current environment is production
    isLiveEnvironment(): boolean {
        return this.currentEnvironment === 'Live';
    }

    // Get environment display information
    getEnvironmentInfo() {
        const config = this.getIveriConfig();
        
        return {
            environment: this.currentEnvironment,
            merchantId: config.merchantProfileId,
            applicationId: config.applicationId,
            certificateId: config.certificateId,
            gatewayUrl: this.getGatewayUrl(),
            isLive: this.isLiveEnvironment()
        };
    }
}

// Export singleton instance
export const configManager = new ConfigurationManager();

// Export convenience functions
export const getCurrentIveriConfig = () => configManager.getIveriConfig();
export const setRuntimeEnvironment = (env: RuntimeEnvironment) => configManager.setEnvironment(env);
export const getCurrentEnvironment = () => configManager.getCurrentEnvironment();
export const isLiveMode = () => configManager.isLiveEnvironment();

// Hook for React components to subscribe to config changes
export const useConfigManager = () => {
    return {
        currentEnvironment: configManager.getCurrentEnvironment(),
        setEnvironment: configManager.setEnvironment.bind(configManager),
        getConfig: configManager.getIveriConfig.bind(configManager),
        onEnvironmentChange: configManager.onEnvironmentChange.bind(configManager),
        getEnvironmentInfo: configManager.getEnvironmentInfo.bind(configManager)
    };
};