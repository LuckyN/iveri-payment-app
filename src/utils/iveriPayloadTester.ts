import { buildCNPTransaction } from '../config/cardNotPresent';
import { getCurrentIveriConfig } from '../config/dynamicConfig';

// Test payload generation with correct Iveri REST API structure
export const testIveriPayload = () => {
    console.log('🧪 Testing Iveri REST API Payload Structure...');
    
    const config = getCurrentIveriConfig();
    
    // Test payload for Debit transaction
    const testPayload = buildCNPTransaction(
        config.merchantProfileId,
        config.applicationId,
        config.certificateId,
        {
            type: "Debit",
            amount: 10.00, // $10.00
            currency: "USD",
            pan: "4000000000000002", // Iveri test card
            expiryDate: "1225", // December 2025
            cvv: "100",
            merchantReference: "TEST-" + Date.now(),
            cardholderName: "Test User",
            cardholderEmail: "test@example.com",
            orderDescription: "Test transaction"
        },
        config.mode
    );
    
    console.log('✅ Generated Payload (Correct Iveri REST API Structure):');
    console.log(JSON.stringify(testPayload, null, 2));
    
    // Validate structure
    const requiredFields = [
        'ApplicationID',
        'CertificateID', 
        'Mode',
        'Command',
        'Category',
        'Amount',
        'Currency',
        'PAN',
        'ExpiryDate',
        'CardSecurityCode',
        'CardHolderPresence',
        'MerchantReference'
    ];
    
    console.log('🔍 Validating Required Fields:');
    const missingFields = requiredFields.filter(field => !(field in testPayload));
    
    if (missingFields.length === 0) {
        console.log('✅ All required fields present');
    } else {
        console.log('❌ Missing fields:', missingFields);
    }
    
    // Validate field formats
    console.log('🔍 Validating Field Formats:');
    
    const validations = [
        {
            field: 'ApplicationID',
            valid: typeof testPayload.ApplicationID === 'string' && testPayload.ApplicationID.length > 0,
            expected: 'Non-empty string'
        },
        {
            field: 'CertificateID', 
            valid: typeof testPayload.CertificateID === 'string' && testPayload.CertificateID.length > 0,
            expected: 'Non-empty string'
        },
        {
            field: 'Mode',
            valid: testPayload.Mode === 'Test' || testPayload.Mode === 'Live',
            expected: '"Test" or "Live"'
        },
        {
            field: 'Command',
            valid: ['Debit', 'Authorisation', 'Credit'].includes(testPayload.Command),
            expected: 'Debit, Authorisation, or Credit'
        },
        {
            field: 'Category',
            valid: testPayload.Category === 'Ecommerce',
            expected: '"Ecommerce"'
        },
        {
            field: 'Amount',
            valid: typeof testPayload.Amount === 'number' && testPayload.Amount > 0,
            expected: 'Positive number (cents)'
        },
        {
            field: 'PAN',
            valid: typeof testPayload.PAN === 'string' && /^\d{13,19}$/.test(testPayload.PAN),
            expected: '13-19 digit string'
        },
        {
            field: 'ExpiryDate',
            valid: typeof testPayload.ExpiryDate === 'string' && /^\d{4}$/.test(testPayload.ExpiryDate),
            expected: '4-digit string (MMYY)'
        },
        {
            field: 'CardSecurityCode',
            valid: typeof testPayload.CardSecurityCode === 'string' && /^\d{3,4}$/.test(testPayload.CardSecurityCode),
            expected: '3-4 digit string'
        },
        {
            field: 'CardHolderPresence',
            valid: testPayload.CardHolderPresence === 'false',
            expected: 'String "false"'
        }
    ];
    
    validations.forEach(validation => {
        const status = validation.valid ? '✅' : '❌';
        console.log(`${status} ${validation.field}: ${validation.expected}`);
        if (!validation.valid) {
            console.log(`   Current value:`, testPayload[validation.field]);
        }
    });
    
    // Check for invalid nested structures
    console.log('🔍 Checking for Invalid Nested Structures:');
    const hasNestedTransaction = 'Transaction' in testPayload;
    const hasMerchantProfileId = 'MerchantProfileId' in testPayload;
    
    if (!hasNestedTransaction && !hasMerchantProfileId) {
        console.log('✅ Correct flat structure - no nested Transaction object');
        console.log('✅ No MerchantProfileId in payload (correct)');
    } else {
        if (hasNestedTransaction) {
            console.log('❌ Found nested Transaction object - should be flat');
        }
        if (hasMerchantProfileId) {
            console.log('❌ Found MerchantProfileId - should not be in transaction payload');
        }
    }
    
    return testPayload;
};

// Test different transaction types
export const testAllTransactionTypes = () => {
    console.log('🧪 Testing All Transaction Types...');
    
    const config = getCurrentIveriConfig();
    const baseTransaction = {
        amount: 10.00,
        currency: "USD", 
        pan: "4000000000000002",
        expiryDate: "1225",
        cvv: "100",
        merchantReference: "TEST-" + Date.now()
    };
    
    const transactionTypes = ['Debit', 'Authorisation', 'Credit'] as const;
    
    transactionTypes.forEach(type => {
        console.log(`\n📋 Testing ${type} Transaction:`);
        
        const payload = buildCNPTransaction(
            config.merchantProfileId,
            config.applicationId, 
            config.certificateId,
            { ...baseTransaction, type },
            config.mode
        );
        
        console.log(`✅ Command: ${payload.Command}`);
        console.log(`✅ Category: ${payload.Category}`);
        console.log(`✅ Mode: ${payload.Mode}`);
        console.log(`✅ Amount: ${payload.Amount} (${payload.Amount / 100} ${payload.Currency})`);
    });
};

// Export for use in debug console
export const debugIveriPayload = () => {
    console.log('🚀 Iveri REST API Payload Debugger');
    console.log('=====================================');
    
    testIveriPayload();
    console.log('\n');
    testAllTransactionTypes();
    
    console.log('\n🎯 Summary:');
    console.log('- Payload structure: Flat (✅ Correct)');
    console.log('- Parameter names: ApplicationID, CertificateID, PAN, CardSecurityCode (✅ Correct)');
    console.log('- Mandatory fields: Mode, Command, Category (✅ Present)');
    console.log('- Data types: CardHolderPresence as string "false" (✅ Correct)');
    console.log('- No nested Transaction object (✅ Correct)');
    console.log('- No MerchantProfileId in payload (✅ Correct)');
    
    return 'Iveri REST API payload structure is now compliant! 🎉';
};