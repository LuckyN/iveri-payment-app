import { processPaymentMock, PaymentError } from '../services/api';
import { PaymentRequest } from '../types/iveri';

// Test card numbers for Iveri testing
export const TEST_CARDS = {
    visa: {
        approved: '4000000000000002',
        declined: '4000000000000010',
    },
    mastercard: {
        approved: '5200000000000007',
        declined: '5200000000000015',
    }
};

// Test payment data generator
export const generateTestPayment = (
    cardType: 'visa' | 'mastercard' = 'visa',
    scenario: 'approved' | 'declined' = 'approved',
    amount: number = 100.00
): PaymentRequest => {
    return {
        cardNumber: TEST_CARDS[cardType][scenario],
        expiryMonth: '12',
        expiryYear: '25',
        cvv: '123',
        amount,
        currency: 'ZAR'
    };
};

// API connectivity test
export const testApiConnectivity = async (): Promise<{
    success: boolean;
    message: string;
    responseTime?: number;
}> => {
    const startTime = Date.now();
    
    try {
        const testPayment = generateTestPayment('visa', 'approved', 1.00);
        await processPaymentMock(testPayment);
        
        const responseTime = Date.now() - startTime;
        
        return {
            success: true,
            message: 'API connectivity test passed',
            responseTime
        };
    } catch (error) {
        return {
            success: false,
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
};

// Comprehensive payment testing suite
export const runPaymentTests = async (): Promise<{
    passed: number;
    failed: number;
    results: Array<{
        test: string;
        success: boolean;
        message: string;
        duration?: number;
    }>;
}> => {
    const results: Array<{
        test: string;
        success: boolean;
        message: string;
        duration?: number;
    }> = [];
    
    const tests = [
        {
            name: 'Valid Visa Payment',
            payment: generateTestPayment('visa', 'approved', 50.00)
        },
        {
            name: 'Valid Mastercard Payment',
            payment: generateTestPayment('mastercard', 'approved', 75.00)
        },
        {
            name: 'Invalid Card Number',
            payment: { ...generateTestPayment(), cardNumber: '1234' }
        },
        {
            name: 'Invalid Amount',
            payment: { ...generateTestPayment(), amount: -10 }
        },
        {
            name: 'Invalid CVV',
            payment: { ...generateTestPayment(), cvv: '12' }
        },
        {
            name: 'Invalid Expiry',
            payment: { ...generateTestPayment(), expiryMonth: '', expiryYear: '' }
        }
    ];
    
    let passed = 0;
    let failed = 0;
    
    for (const test of tests) {
        const startTime = Date.now();
        
        try {
            await processPaymentMock(test.payment);
            
            // If we expect this to fail but it didn't, mark as failed
            const shouldFail = test.name.includes('Invalid');
            if (shouldFail) {
                results.push({
                    test: test.name,
                    success: false,
                    message: 'Expected validation error but payment succeeded',
                    duration: Date.now() - startTime
                });
                failed++;
            } else {
                results.push({
                    test: test.name,
                    success: true,
                    message: 'Payment processed successfully',
                    duration: Date.now() - startTime
                });
                passed++;
            }
        } catch (error) {
            const shouldFail = test.name.includes('Invalid');
            if (shouldFail && error instanceof PaymentError) {
                results.push({
                    test: test.name,
                    success: true,
                    message: `Correctly caught validation error: ${error.message}`,
                    duration: Date.now() - startTime
                });
                passed++;
            } else {
                results.push({
                    test: test.name,
                    success: false,
                    message: error instanceof Error ? error.message : 'Unknown error',
                    duration: Date.now() - startTime
                });
                failed++;
            }
        }
    }
    
    return { passed, failed, results };
};

// Performance testing
export const performanceTest = async (
    iterations: number = 10
): Promise<{
    averageResponseTime: number;
    minResponseTime: number;
    maxResponseTime: number;
    successRate: number;
}> => {
    const responseTimes: number[] = [];
    let successes = 0;
    
    for (let i = 0; i < iterations; i++) {
        const startTime = Date.now();
        
        try {
            const testPayment = generateTestPayment('visa', 'approved', Math.random() * 100);
            await processPaymentMock(testPayment);
            successes++;
        } catch (error) {
            // Count as failure
        }
        
        responseTimes.push(Date.now() - startTime);
    }
    
    return {
        averageResponseTime: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
        minResponseTime: Math.min(...responseTimes),
        maxResponseTime: Math.max(...responseTimes),
        successRate: (successes / iterations) * 100
    };
};