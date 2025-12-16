import React, { useState } from 'react';
import { processPaymentSafe } from '../services/api';

export const MerchantReferenceTest: React.FC = () => {
    const [testResult, setTestResult] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const testMerchantReference = async () => {
        setLoading(true);
        setTestResult('Testing merchant reference...');

        try {
            // Test with custom merchant reference
            const customRef = `TEST-${Date.now()}`;
            
            const testPayment = {
                cardNumber: '4000000000000002',
                expiryMonth: '12',
                expiryYear: '25',
                cvv: '123',
                amount: 1.00,
                currency: 'USD',
                merchantReference: customRef, // Custom reference
                cardholderName: 'Test User',
                cardholderEmail: 'test@example.com'
            };

            console.log('Testing with merchant reference:', customRef);
            
            const receipt = await processPaymentSafe(testPayment);
            
            setTestResult(`
✅ TEST SUCCESSFUL!
Custom Reference: ${customRef}
Receipt Reference: ${receipt.reference}
Match: ${receipt.reference === customRef ? '✅ YES' : '❌ NO'}

Transaction ID: ${receipt.transactionId}
Status: ${receipt.status}
Amount: ${receipt.amount} ${receipt.currency}
            `);

        } catch (error) {
            setTestResult(`❌ TEST FAILED: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    const testWithoutMerchantReference = async () => {
        setLoading(true);
        setTestResult('Testing without merchant reference...');

        try {
            const testPayment = {
                cardNumber: '4000000000000002',
                expiryMonth: '12',
                expiryYear: '25',
                cvv: '123',
                amount: 1.00,
                currency: 'USD',
                // No merchantReference provided
                cardholderName: 'Test User',
                cardholderEmail: 'test@example.com'
            };

            console.log('Testing without merchant reference');
            
            const receipt = await processPaymentSafe(testPayment);
            
            setTestResult(`
✅ TEST SUCCESSFUL!
No Custom Reference Provided
Auto-Generated Reference: ${receipt.reference}
Starts with INV-: ${receipt.reference.startsWith('INV-') ? '✅ YES' : '❌ NO'}

Transaction ID: ${receipt.transactionId}
Status: ${receipt.status}
Amount: ${receipt.amount} ${receipt.currency}
            `);

        } catch (error) {
            setTestResult(`❌ TEST FAILED: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-auto">
            <h3 className="text-lg font-bold mb-4">🧪 Merchant Reference Test</h3>
            
            <div className="space-y-4">
                <button
                    onClick={testMerchantReference}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {loading ? 'Testing...' : 'Test WITH Custom Reference'}
                </button>

                <button
                    onClick={testWithoutMerchantReference}
                    disabled={loading}
                    className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 disabled:bg-gray-400"
                >
                    {loading ? 'Testing...' : 'Test WITHOUT Custom Reference'}
                </button>

                {testResult && (
                    <div className="bg-gray-100 p-4 rounded text-sm font-mono whitespace-pre-line">
                        {testResult}
                    </div>
                )}
            </div>

            <div className="mt-6 text-xs text-gray-600">
                <p><strong>Purpose:</strong> Verify merchant reference field functionality</p>
                <p><strong>Test 1:</strong> Custom reference should appear in receipt</p>
                <p><strong>Test 2:</strong> Auto-generated reference when field is empty</p>
            </div>
        </div>
    );
};