import { IveriConfig, IveriGatewayConfig } from "../types/iveri";
import { isProduction } from "./environment";

// --- IVERI CONFIGURATION ---
// Production mode is now controlled by environment configuration
export const IVERI_CONFIG: IveriConfig = {
    merchantProfileId: "651621",
    applicationId: isProduction() 
        ? "f29bbd7d-6793-4e8c-bc11-009a03283237" // Live - UUID format
        : "96bc06b2-3b2a-4e5e-9c9c-9d4aa777fc88", // Test - UUID format
    certificateId: isProduction() 
        ? "df09b961-8d62-4fde-a83c-855f9335f8cd" // Live
        : "a2120034-9ce1-467e-82e5-e42d349f61d5", // Test
    mode: isProduction() ? 'Live' : 'Test'
};

// --- IVERI GATEWAY ENDPOINTS ---
// Based on acquiring bank - using generic portal.iveri.co.za for this implementation
export const IVERI_GATEWAY: IveriGatewayConfig = {
    baseUrl: "https://portal.iveri.co.za",
    endpoints: {
        transactions: "/api/transactions", // Correct endpoint per Iveri docs
        merchantBins: "/api/merchant/bins"
    }
};

// --- AUTHENTICATION CONFIGURATION ---
export const IVERI_AUTH = {
    // Set to true to enable Digest Authentication (requires AuthenticationKey & AuthenticationToken)
    // Set to false for Legacy Authentication (only certificateId required)
    useDigestAuth: false,
    
    // Only required if useDigestAuth is true
    // These should be moved to environment variables in production
    authenticationSecret: "", // Generated in Iveri Backoffice - keep secure!
    
    // Base64 encoded certificate ID for digest auth
    getAuthenticationKey: () => {
        if (IVERI_AUTH.useDigestAuth) {
            return Buffer.from(`certificateid=${IVERI_CONFIG.certificateId}`).toString('base64');
        }
        return null;
    }
};

export const MERCHANT_DETAILS = {
    name: "Novaglow Agency",
    description: "Novaglow Agency",
    email: "shawtieplum@gmail.com",
    product: "Enterprise",
    currency: "USD", // Base processing currency
    supportedCurrencies: ["ZIG","ZAR", "USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF", "CNY", "INR"] // Supported display currencies
};