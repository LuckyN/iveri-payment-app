/**
 * Card Not Present (CNP) Configuration for Iveri Gateway
 * Optimized for e-commerce, online, and remote payment scenarios
 */

// import { IveriTransactionPayload } from '../types/iveri';

// Card Not Present Transaction Types
export type CNPTransactionType = 'Debit' | 'Authorisation' | 'Credit';

// Card Not Present specific configuration
export const CNP_CONFIG = {
    // Core CNP settings
    cardHolderPresent: false, // Always false for CNP transactions
    
    // E-commerce indicators
    ecommerceIndicators: {
        moto: '01', // Mail Order/Telephone Order
        ecommerce: '02', // E-commerce transaction
        recurring: '03', // Recurring payment
    },
    
    // CNP risk management
    riskControls: {
        enableCVVValidation: true,
        enableExpiryValidation: true,
        enableAmountLimits: true,
        maxTransactionAmount: 50000, // R500.00 in cents
        minTransactionAmount: 100,   // R1.00 in cents
    },
    
    // CNP-specific validation rules
    validation: {
        requireCVV: true,
        requireExpiryDate: true,
        requireMerchantReference: true,
        panMinLength: 13,
        panMaxLength: 19,
        cvvMinLength: 3,
        cvvMaxLength: 4,
    }
};

// Enhanced CNP transaction payload builder - CORRECTED FOR IVERI REST API
export const buildCNPTransaction = (
    _merchantProfileId: string,
    applicationId: string,
    certificateId: string,
    transactionData: {
        type: CNPTransactionType;
        amount: number;
        currency: string;
        pan: string;
        expiryDate: string;
        cvv: string;
        merchantReference: string;
        cardholderName?: string;
        cardholderEmail?: string;
        orderDescription?: string;
    },
    mode: 'Test' | 'Live' = 'Test'
): any => {
    
    // Validate CNP requirements
    validateCNPTransaction(transactionData);
    
    // CORRECTED: Flat structure as required by Iveri REST API
    const payload: any = {
        // Core Iveri parameters with correct casing
        ApplicationID: applicationId,           // Capital ID
        CertificateID: certificateId,          // Capital ID
        Mode: mode,                            // Required: Test or Live
        Command: transactionData.type,         // Required: Debit, Authorisation, etc.
        Category: "Ecommerce",                 // Required: Transaction category
        
        // Transaction details - flat structure
        Amount: Math.round(transactionData.amount * 100), // Convert to cents
        Currency: transactionData.currency,
        PAN: transactionData.pan.replace(/\s/g, ''), // Correct field name
        ExpiryDate: transactionData.expiryDate,
        CardSecurityCode: transactionData.cvv,       // Correct field name
        CardHolderPresence: "false",                 // String, not boolean
        MerchantReference: transactionData.merchantReference,
        
        // Software identity (optional but recommended)
        ApplicationName: "NovaglowApp",
        ApplicationVersion: "1.0.0"
    };
    
    // Add optional CNP fields if provided
    if (transactionData.cardholderName) {
        payload.CardholderName = transactionData.cardholderName;
    }
    
    if (transactionData.cardholderEmail) {
        payload.CardholderEmail = transactionData.cardholderEmail;
    }
    
    if (transactionData.orderDescription) {
        payload.OrderDescription = transactionData.orderDescription;
    }
    
    return payload;
};

// CNP-specific validation
export const validateCNPTransaction = (data: {
    amount: number;
    pan: string;
    expiryDate: string;
    cvv: string;
    merchantReference: string;
}): void => {
    const { validation, riskControls } = CNP_CONFIG;
    
    // Amount validation
    if (riskControls.enableAmountLimits) {
        const amountInCents = Math.round(data.amount * 100);
        if (amountInCents < riskControls.minTransactionAmount) {
            throw new Error(`Amount too small. Minimum: R${riskControls.minTransactionAmount / 100}`);
        }
        if (amountInCents > riskControls.maxTransactionAmount) {
            throw new Error(`Amount too large. Maximum: R${riskControls.maxTransactionAmount / 100}`);
        }
    }
    
    // PAN validation
    const cleanPan = data.pan.replace(/\s/g, '');
    if (cleanPan.length < validation.panMinLength || cleanPan.length > validation.panMaxLength) {
        throw new Error(`Invalid card number length. Must be ${validation.panMinLength}-${validation.panMaxLength} digits`);
    }
    
    // CVV validation
    if (validation.requireCVV && riskControls.enableCVVValidation) {
        if (!data.cvv || data.cvv.length < validation.cvvMinLength || data.cvv.length > validation.cvvMaxLength) {
            throw new Error(`Invalid CVV. Must be ${validation.cvvMinLength}-${validation.cvvMaxLength} digits`);
        }
    }
    
    // Expiry validation
    if (validation.requireExpiryDate && riskControls.enableExpiryValidation) {
        if (!data.expiryDate || data.expiryDate.length !== 4) {
            throw new Error('Invalid expiry date. Must be MMYY format');
        }
        
        const month = parseInt(data.expiryDate.substring(0, 2));
        const year = parseInt(data.expiryDate.substring(2, 4));
        const currentYear = new Date().getFullYear() % 100;
        const currentMonth = new Date().getMonth() + 1;
        
        if (month < 1 || month > 12) {
            throw new Error('Invalid expiry month');
        }
        
        if (year < currentYear || (year === currentYear && month < currentMonth)) {
            throw new Error('Card has expired');
        }
    }
    
    // Merchant reference validation
    if (validation.requireMerchantReference && !data.merchantReference) {
        throw new Error('Merchant reference is required for CNP transactions');
    }
};

// CNP transaction status mapping
export const CNP_STATUS_MAPPING = {
    'Approved': {
        code: '00',
        message: 'Transaction approved',
        success: true
    },
    'Declined': {
        code: '05',
        message: 'Transaction declined',
        success: false
    },
    'Insufficient Funds': {
        code: '51',
        message: 'Insufficient funds',
        success: false
    },
    'Invalid Card': {
        code: '14',
        message: 'Invalid card number',
        success: false
    },
    'Expired Card': {
        code: '54',
        message: 'Card has expired',
        success: false
    },
    'Invalid CVV': {
        code: '82',
        message: 'Invalid CVV',
        success: false
    }
};

// CNP receipt enhancement
export const enhanceCNPReceipt = (receipt: any, _transactionData?: any) => {
    return {
        ...receipt,
        transactionType: 'Card Not Present',
        paymentMethod: 'Online Payment',
        cardPresent: false,
        ecommerceIndicator: CNP_CONFIG.ecommerceIndicators.ecommerce,
        securityFeatures: {
            cvvVerified: true,
            expiryVerified: true,
            httpsSecured: true
        },
        riskAssessment: {
            riskLevel: 'Standard CNP',
            validationsPassed: [
                'Card Number Format',
                'Expiry Date',
                'CVV Code',
                'Amount Limits'
            ]
        }
    };
};

// CNP test scenarios
export const CNP_TEST_SCENARIOS = {
    approvedVisa: {
        pan: '4000000000000002',
        expiryDate: '1225',
        cvv: '123',
        expectedResult: 'Approved'
    },
    declinedVisa: {
        pan: '4000000000000010',
        expiryDate: '1225',
        cvv: '123',
        expectedResult: 'Declined'
    },
    approvedMastercard: {
        pan: '5200000000000007',
        expiryDate: '1225',
        cvv: '123',
        expectedResult: 'Approved'
    },
    declinedMastercard: {
        pan: '5200000000000015',
        expiryDate: '1225',
        cvv: '123',
        expectedResult: 'Declined'
    }
};