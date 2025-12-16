export interface IveriConfig {
    merchantProfileId: string;
    applicationId: string;
    certificateId: string;
    mode: 'Test' | 'Live';
}

export interface PaymentRequest {
    cardNumber: string;
    expiryMonth: string;
    expiryYear: string;
    cvv: string;
    amount: number;
    currency: string;
    // Optional CNP-specific fields
    cardholderName?: string;
    cardholderEmail?: string;
    orderDescription?: string;
    merchantReference?: string;
    billingAddress?: {
        street?: string;
        city?: string;
        country?: string;
        postalCode?: string;
    };
}

export interface TransactionReceipt {
    transactionId: string;
    date: string;
    amount: number;
    currency: string;
    maskedCard: string;
    merchantName: string;
    status: string;
    reference: string;
    // Additional Iveri-specific fields
    acquirerReference?: string;
    authCode?: string;
    transactionIndex?: string;
    // CNP-specific fields
    transactionType?: string;
    paymentMethod?: string;
    cardPresent?: boolean;
    ecommerceIndicator?: string;
    securityFeatures?: {
        cvvVerified?: boolean;
        expiryVerified?: boolean;
        httpsSecured?: boolean;
    };
    riskAssessment?: {
        riskLevel?: string;
        validationsPassed?: string[];
    };
}
export interface IveriGatewayConfig {
    baseUrl: string;
    endpoints: {
        transactions: string;
        merchantBins: string;
    };
}

export interface IveriApiResponse {
    Version?: string;
    Direction?: string;
    Result?: {
        Status: string | number;        // "0" for success, "-1" for error
        Code?: string | number;         // "0" for success, error codes for failures
        Description?: string;           // Error description
        DisplayMessage?: string;        // User-friendly message
        RequestID?: string;             // Iveri request ID
        RequestId?: string;             // Alternative field name
        MerchantReference?: string;     // Merchant reference
        ResponseCode?: string;          // Additional response code
        ResponseMessage?: string;       // Additional response message
        TransactionIndex?: string;      // Transaction index
        AcquirerReference?: string;     // Acquirer reference
        AuthCode?: string;              // Authorization code
        Source?: string;                // Error source
        AppServer?: string;             // Application server
        DBServer?: string;              // Database server
        Gateway?: string;               // Gateway identifier
    };
}

export interface IveriTransactionPayload {
    MerchantProfileId: string;
    ApplicationId: string;
    CertificateId: string;
    Transaction: {
        Type: "Debit" | "Credit" | "Authorisation";
        Amount: number; // In cents
        Currency: string;
        Pan: string;
        ExpiryDate: string; // MMYY format
        Cvv: string;
        CardHolderPresent: boolean;
        MerchantReference?: string;
        SoftwareIdentity?: {
            ApplicationName: string;
            ApplicationVersion: string;
        };
    };
}

export interface ApiError {
    code: string;
    message: string;
    details?: any;
}

export type PaymentStatus = 'Approved' | 'Declined' | 'Error' | 'Timeout';