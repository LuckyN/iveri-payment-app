import axios, { AxiosError } from 'axios';
import { IVERI_GATEWAY, IVERI_AUTH, MERCHANT_DETAILS } from '../config/constants';
import { config, secureLog, performanceMonitor, isDevelopment } from '../config/environment';
import { getCurrentIveriConfig } from '../config/dynamicConfig';
import { PaymentRequest, TransactionReceipt, IveriApiResponse } from '../types/iveri';
import { buildCNPTransaction, enhanceCNPReceipt } from '../config/cardNotPresent';
import CryptoJS from 'crypto-js';

// API Configuration from environment
const API_CONFIG = {
    timeout: config.timeout,
    maxRetries: config.retryAttempts,
    retryDelay: 1000, // 1 second base delay
};

// Iveri Authentication Helper Functions
const generateUnixTimestamp = (): string => {
    return Math.floor(Date.now() / 1000).toString();
};

const generateAuthenticationToken = (
    sharedSecret: string,
    resource: string,
    queryString: string,
    data: string,
    timestamp: string
): string => {
    // Concatenate: timestamp + resource + queryString + data
    const message = timestamp + resource + queryString + data;
    
    // Generate HMAC-SHA256
    const hash = CryptoJS.HmacSHA256(message, sharedSecret);
    return hash.toString(CryptoJS.enc.Hex);
};

// Configure axios instance with proper headers
const createApiClient = (useAuth: boolean = false, timestamp?: string, token?: string) => {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };
    
    // Add Digest Authentication headers if enabled
    if (useAuth && timestamp && token) {
        const authKey = IVERI_AUTH.getAuthenticationKey();
        if (authKey) {
            headers['AuthenticationKey'] = authKey;
            headers['AuthenticationToken'] = token;
        }
    }
    
    return axios.create({
        timeout: API_CONFIG.timeout,
        headers
    });
};

// Error types for better error handling
export class PaymentError extends Error {
    constructor(
        message: string,
        public code: string,
        public details?: any
    ) {
        super(message);
        this.name = 'PaymentError';
    }
}

// Retry utility function
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const retryOperation = async <T>(
    operation: () => Promise<T>,
    maxRetries: number = API_CONFIG.maxRetries,
    delay: number = API_CONFIG.retryDelay
): Promise<T> => {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await operation();
        } catch (error) {
            lastError = error as Error;
            
            // Don't retry on client errors (4xx) or validation errors
            if (error instanceof AxiosError && error.response?.status && error.response.status < 500) {
                throw error;
            }
            
            if (attempt === maxRetries) {
                throw lastError;
            }
            
            // Exponential backoff
            const waitTime = delay * Math.pow(2, attempt - 1);
            await sleep(waitTime);
        }
    }
    
    throw lastError!;
};

// Validate payment data
const validatePaymentData = (data: PaymentRequest): void => {
    if (!data.cardNumber || data.cardNumber.length < 13) {
        throw new PaymentError('Invalid card number', 'INVALID_CARD_NUMBER');
    }
    
    if (!data.expiryMonth || !data.expiryYear) {
        throw new PaymentError('Invalid expiry date', 'INVALID_EXPIRY');
    }
    
    if (!data.cvv || data.cvv.length < 3) {
        throw new PaymentError('Invalid CVV', 'INVALID_CVV');
    }
    
    if (!data.amount || data.amount <= 0) {
        throw new PaymentError('Invalid amount', 'INVALID_AMOUNT');
    }
};

// Main payment processing function - Compliant with Iveri REST API
export const processPayment = async (data: PaymentRequest): Promise<TransactionReceipt> => {
    try {
        // Validate input data
        validatePaymentData(data);
        
        // Get current dynamic configuration
        const currentConfig = getCurrentIveriConfig();
        
        // Validate configuration
        if (!currentConfig.applicationId || currentConfig.applicationId.trim() === '') {
            throw new PaymentError('ApplicationId is not configured', 'MISSING_APPLICATION_ID');
        }
        
        if (!currentConfig.certificateId || currentConfig.certificateId.trim() === '') {
            throw new PaymentError('CertificateId is not configured', 'MISSING_CERTIFICATE_ID');
        }
        
        // Use custom merchant reference or generate one
        const merchantReference = data.merchantReference || generateReference();
        
        // Construct CNP-optimized payload using dedicated CNP builder with correct Iveri REST API structure
        const payload = buildCNPTransaction(
            currentConfig.merchantProfileId,
            currentConfig.applicationId,
            currentConfig.certificateId,
            {
                type: "Debit",
                amount: data.amount,
                currency: data.currency,
                pan: data.cardNumber,
                expiryDate: `${data.expiryMonth.padStart(2, '0')}${data.expiryYear.padStart(2, '0')}`,
                cvv: data.cvv,
                merchantReference: merchantReference,
                cardholderName: (data as any).cardholderName,
                cardholderEmail: (data as any).cardholderEmail,
                orderDescription: (data as any).orderDescription
            },
            currentConfig.mode // Pass the current environment mode
        );
        
        // Prepare authentication if Digest Auth is enabled
        let apiClient;
        const apiUrl = `${IVERI_GATEWAY.baseUrl}${IVERI_GATEWAY.endpoints.transactions}`;
        const resource = IVERI_GATEWAY.endpoints.transactions;
        const queryString = ""; // Empty for transaction submission
        const payloadString = JSON.stringify(payload);
        
        if (IVERI_AUTH.useDigestAuth && IVERI_AUTH.authenticationSecret) {
            // Generate timestamp and authentication token for Digest Auth
            const timestamp = generateUnixTimestamp();
            const authToken = generateAuthenticationToken(
                IVERI_AUTH.authenticationSecret,
                resource,
                queryString,
                payloadString,
                timestamp
            );
            
            apiClient = createApiClient(true, timestamp, authToken);
            
            secureLog("Using Digest Authentication", {
                timestamp,
                resource,
                hasAuthToken: !!authToken
            });
        } else {
            // Use Legacy Authentication (certificateId only)
            apiClient = createApiClient(false);
            
            secureLog("Using Legacy Authentication", {
                certificateId: currentConfig.certificateId
            });
        }
        
        // Secure logging with environment awareness - FIXED for flat structure
        secureLog("Sending payment request to Iveri", {
            mode: currentConfig.mode,
            merchantId: currentConfig.merchantProfileId,
            applicationId: currentConfig.applicationId,
            certificateId: currentConfig.certificateId,
            amount: payload.Amount,                    // Fixed: flat structure
            currency: payload.Currency,                // Fixed: flat structure
            merchantReference: payload.MerchantReference, // Fixed: flat structure
            endpoint: apiUrl,
            payloadStructure: {
                hasApplicationID: !!payload.ApplicationID,     // Fixed: correct field names
                hasCertificateID: !!payload.CertificateID,     // Fixed: correct field names
                hasMode: !!payload.Mode,                       // Fixed: flat structure
                hasCommand: !!payload.Command,                 // Fixed: flat structure
                hasCategory: !!payload.Category,               // Fixed: flat structure
                isFlat: !payload.Transaction                   // Fixed: should be true for flat structure
            }
        });
        
        // Make API call with retry logic and performance monitoring
        performanceMonitor.startTimer('payment-api-call');
        const startTime = Date.now();
        
        // Capture request payload for monitoring
        if (typeof window !== 'undefined' && (window as any).capturePayload) {
            (window as any).capturePayload({
                request: payload,
                timestamp: new Date(),
                endpoint: apiUrl,
                method: 'POST'
            });
        }
        
        const response = await retryOperation(async () => {
            return await apiClient.post(apiUrl, payload);
        });
        
        const duration = Date.now() - startTime;
        performanceMonitor.endTimer('payment-api-call');
        
        // Capture response payload for monitoring
        if (typeof window !== 'undefined' && (window as any).capturePayload) {
            (window as any).capturePayload({
                request: payload,
                response: response.data,
                timestamp: new Date(),
                endpoint: apiUrl,
                method: 'POST',
                status: response.status,
                duration
            });
        }
        
        // Process successful response
        const iveriResponse: IveriApiResponse = response.data;
        
        secureLog("Received response from Iveri", {
            status: iveriResponse.Result?.Status,
            responseCode: iveriResponse.Result?.ResponseCode,
            requestId: iveriResponse.Result?.RequestId,
            transactionIndex: iveriResponse.Result?.TransactionIndex
        });
        
        // Check if transaction was approved - FIXED for correct Iveri response format
        // Iveri returns Status: "0" and Code: "0" for successful transactions
        const isApproved = iveriResponse.Result?.Status === "0" || 
                          iveriResponse.Result?.Status === 0 ||
                          iveriResponse.Result?.Status === "Approved";
        
        if (!isApproved) {
            const errorMessage = iveriResponse.Result?.Description || 
                                iveriResponse.Result?.DisplayMessage || 
                                'Transaction declined';
            
            throw new PaymentError(
                errorMessage,
                'TRANSACTION_DECLINED',
                {
                    status: iveriResponse.Result?.Status,
                    code: iveriResponse.Result?.Code,
                    description: iveriResponse.Result?.Description,
                    responseCode: iveriResponse.Result?.ResponseCode,
                    responseMessage: iveriResponse.Result?.ResponseMessage,
                    fullResponse: iveriResponse
                }
            );
        }
        
        // Create base receipt
        const baseReceipt = {
            transactionId: iveriResponse.Result?.RequestId || generateTransactionId(),
            date: new Date().toISOString(),
            amount: data.amount,
            currency: data.currency,
            maskedCard: `**** **** **** ${data.cardNumber.slice(-4)}`,
            merchantName: MERCHANT_DETAILS.name,
            status: iveriResponse.Result?.Status || 'Approved',
            reference: merchantReference,
            // Additional Iveri-specific fields
            acquirerReference: iveriResponse.Result?.AcquirerReference,
            authCode: iveriResponse.Result?.AuthCode,
            transactionIndex: iveriResponse.Result?.TransactionIndex
        };
        
        // Enhance receipt with CNP-specific information
        return enhanceCNPReceipt(baseReceipt, data);
        
    } catch (error) {
        // Enhanced error handling for Iveri-specific responses
        if (error instanceof PaymentError) {
            throw error;
        }
        
        if (error instanceof AxiosError) {
            if (error.code === 'ECONNABORTED') {
                throw new PaymentError('Request timeout', 'TIMEOUT');
            }
            
            if (error.response?.status === 400) {
                throw new PaymentError(
                    'Invalid request data - check payload format', 
                    'BAD_REQUEST', 
                    error.response.data
                );
            }
            
            if (error.response?.status === 401) {
                throw new PaymentError(
                    'Authentication failed - check certificate ID or auth token', 
                    'UNAUTHORIZED'
                );
            }
            
            if (error.response?.status === 403) {
                throw new PaymentError(
                    'Forbidden - check merchant profile permissions', 
                    'FORBIDDEN'
                );
            }
            
            if (error.response?.status && error.response.status >= 500) {
                throw new PaymentError('Iveri Gateway server error', 'SERVER_ERROR');
            }
        }
        
        // Generic error
        throw new PaymentError('Payment processing failed', 'UNKNOWN_ERROR', error);
    }
};

// Mock mode for development/testing
export const processPaymentMock = async (data: PaymentRequest): Promise<TransactionReceipt> => {
    // Validate input data
    validatePaymentData(data);
    
    // Simulate API delay
    await sleep(2000);
    
    // Simulate occasional failures for testing
    if (Math.random() < 0.1) { // 10% failure rate
        throw new PaymentError('Simulated decline', 'TRANSACTION_DECLINED');
    }
    
    return {
        transactionId: generateTransactionId(),
        date: new Date().toISOString(),
        amount: data.amount,
        currency: data.currency,
        maskedCard: `**** **** **** ${data.cardNumber.slice(-4)}`,
        merchantName: MERCHANT_DETAILS.name,
        status: "Approved",
        reference: generateReference()
    };
};

// Utility functions
const generateTransactionId = (): string => {
    return `TRANS_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
};

const generateReference = (): string => {
    return `INV-${Date.now().toString().slice(-6)}`;
};

// Export the appropriate function based on environment
export const processPaymentSafe = config.enableMockMode && isDevelopment()
    ? processPaymentMock 
    : processPayment;

// Force real gateway testing (bypasses mock mode)
export const processPaymentReal = processPayment;
// Transaction Query Function - As per Iveri REST API
export const queryTransaction = async (
    queryType: 'merchantReference' | 'transactionIndex' | 'requestId' | 'merchantTrace',
    queryValue: string
): Promise<IveriApiResponse> => {
    try {
        const apiUrl = `${IVERI_GATEWAY.baseUrl}${IVERI_GATEWAY.endpoints.transactions}`;
        const queryString = `${queryType}=${encodeURIComponent(queryValue)}`;
        const resource = IVERI_GATEWAY.endpoints.transactions;
        
        let apiClient;
        
        if (IVERI_AUTH.useDigestAuth && IVERI_AUTH.authenticationSecret) {
            // Generate timestamp and authentication token for Digest Auth
            const timestamp = generateUnixTimestamp();
            const authToken = generateAuthenticationToken(
                IVERI_AUTH.authenticationSecret,
                resource,
                queryString,
                "", // No data payload for queries
                timestamp
            );
            
            apiClient = createApiClient(true, timestamp, authToken);
        } else {
            // Use Legacy Authentication
            apiClient = createApiClient(false);
        }
        
        secureLog("Querying transaction", {
            queryType,
            queryValue: queryValue.substring(0, 10) + "...", // Partial value for security
            endpoint: `${apiUrl}?${queryString}`
        });
        
        const response = await retryOperation(async () => {
            return await apiClient.post(`${apiUrl}?${queryString}`, {
                CertificateId: getCurrentIveriConfig().certificateId
            });
        });
        
        const iveriResponse: IveriApiResponse = response.data;
        
        secureLog("Transaction query response", {
            status: iveriResponse.Result?.Status,
            responseCode: iveriResponse.Result?.ResponseCode
        });
        
        return iveriResponse;
        
    } catch (error) {
        if (error instanceof AxiosError) {
            if (error.response?.status === 404) {
                throw new PaymentError('Transaction not found', 'TRANSACTION_NOT_FOUND');
            }
        }
        
        throw new PaymentError('Transaction query failed', 'QUERY_ERROR', error);
    }
};

// Get Merchant BIN List - As per Iveri REST API
export const getMerchantBins = async (): Promise<any> => {
    try {
        const apiUrl = `${IVERI_GATEWAY.baseUrl}${IVERI_GATEWAY.endpoints.merchantBins}`;
        
        const apiClient = axios.create({
            timeout: API_CONFIG.timeout,
            headers: {
                'Accept': 'application/json',
            },
        });
        
        secureLog("Fetching merchant BIN list", {
            endpoint: apiUrl
        });
        
        const response = await apiClient.get(apiUrl);
        
        secureLog("Merchant BIN list retrieved", {
            binCount: Array.isArray(response.data) ? response.data.length : 'unknown'
        });
        
        return response.data;
        
    } catch (error) {
        throw new PaymentError('Failed to fetch merchant BIN list', 'BIN_FETCH_ERROR', error);
    }
};