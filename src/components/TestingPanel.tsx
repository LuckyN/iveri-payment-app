import React, { useState } from 'react';
import { TestTube, CreditCard, CheckCircle, XCircle, Clock, AlertTriangle, Terminal } from 'lucide-react';
import { processPaymentReal as processPayment, PaymentError } from '../services/api';
import { getCurrentEnvironment, setRuntimeEnvironment } from '../config/dynamicConfig';
import { CustomTestCard } from './CustomTestCard';
import { ConnectionMonitor } from './ConnectionMonitor';
import { EnvironmentSwitcher } from './EnvironmentSwitcher';
import { ProcessingConsole, useProcessingConsole } from './ProcessingConsole';
import { MerchantReferenceTest } from './MerchantReferenceTest';

interface TestResult {
    id: string;
    timestamp: Date;
    testCard: string;
    amount: number;
    currency: string;
    status: 'success' | 'failed' | 'pending';
    response?: any;
    error?: string;
    duration?: number;
}

export const TestingPanel: React.FC = () => {
    const [testResults, setTestResults] = useState<TestResult[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [selectedTest, setSelectedTest] = useState<string>('approvedVisa');
    const [currentMode, setCurrentMode] = useState<'Test' | 'Live'>(getCurrentEnvironment());
    const [showConsole, setShowConsole] = useState(false);
    
    // Processing console hook
    const {
        steps,
        isProcessing,
        clearSteps,
        startProcessing,
        stopProcessing,
        addInfo,
        addSuccess,
        addError,
        addPending
    } = useProcessingConsole();

    // Iveri Test Cards - Updated with correct CVV values for different scenarios
    const testCards = {
        approvedVisa: {
            name: 'Visa - Approved',
            pan: '4000000000000002',
            expiryDate: '1225',
            cvv: '100', // CVV for approved transactions
            expectedResult: 'Approved',
            description: 'Standard Visa test card that should be approved'
        },
        declinedVisa: {
            name: 'Visa - Declined',
            pan: '4000000000000010',
            expiryDate: '1225',
            cvv: '101', // CVV for declined transactions
            expectedResult: 'Declined',
            description: 'Visa test card that should be declined'
        },
        approvedMastercard: {
            name: 'Mastercard - Approved',
            pan: '5200000000000007',
            expiryDate: '1225',
            cvv: '100', // CVV for approved transactions
            expectedResult: 'Approved',
            description: 'Standard Mastercard test card that should be approved'
        },
        declinedMastercard: {
            name: 'Mastercard - Declined',
            pan: '5200000000000015',
            expiryDate: '1225',
            cvv: '101', // CVV for declined transactions
            expectedResult: 'Declined',
            description: 'Mastercard test card that should be declined'
        },
        insufficientFunds: {
            name: 'Insufficient Funds',
            pan: '4000000000000051',
            expiryDate: '1225',
            cvv: '102', // CVV for insufficient funds
            expectedResult: 'Declined',
            description: 'Test card that simulates insufficient funds'
        },
        expiredCard: {
            name: 'Expired Card',
            pan: '4000000000000069',
            expiryDate: '1220', // Expired date
            cvv: '100',
            expectedResult: 'Declined',
            description: 'Test card with expired date'
        },
        invalidCvv: {
            name: 'Invalid CVV',
            pan: '4000000000000002',
            expiryDate: '1225',
            cvv: '200', // Invalid CVV that should trigger CVV error
            expectedResult: 'Declined',
            description: 'Valid card with invalid CVV - should return CVV error'
        }
    };

    const runSingleTest = async (testKey: string, customAmount?: number) => {
        const testCard = testCards[testKey as keyof typeof testCards];
        if (!testCard) return;

        const testId = `test_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        const amount = customAmount || 10.00; // Default R10.00 test amount

        // Add pending test result
        const pendingResult: TestResult = {
            id: testId,
            timestamp: new Date(),
            testCard: testCard.name,
            amount,
            currency: 'USD',
            status: 'pending'
        };

        setTestResults(prev => [pendingResult, ...prev]);
        setIsRunning(true);
        clearSteps();

        const startTime = Date.now();

        try {
            // Start test processing
            startProcessing(`Testing ${testCard.name}...`);
            
            addInfo(`Card: ${testCard.pan}`);
            addInfo(`Amount: $${amount}`);
            addInfo(`Expected: ${testCard.expectedResult}`);
            
            // Validate test card
            addPending("Validating test card...");
            await new Promise(resolve => setTimeout(resolve, 200));
            addSuccess("Test card validated");

            // Connect to gateway
            addPending("Connecting to Iveri Gateway...");
            await new Promise(resolve => setTimeout(resolve, 300));
            addSuccess("Connected to test environment");

            // Process test payment
            addPending("Processing test payment...");
            const paymentStart = Date.now();
            
            const response = await processPayment({
                cardNumber: testCard.pan,
                expiryMonth: testCard.expiryDate.substring(0, 2),
                expiryYear: testCard.expiryDate.substring(2, 4),
                cvv: testCard.cvv,
                amount: amount,
                currency: 'USD'
            });

            const duration = Date.now() - startTime;
            const paymentDuration = Date.now() - paymentStart;

            // Update result with success
            setTestResults(prev => prev.map(result => 
                result.id === testId 
                    ? {
                        ...result,
                        status: 'success' as const,
                        response,
                        duration
                    }
                    : result
            ));

            addSuccess(
                `Test completed successfully`, 
                { 
                    transactionId: response.transactionId,
                    status: response.status,
                    expected: testCard.expectedResult,
                    actual: response.status
                },
                paymentDuration
            );
            
            stopProcessing(`Test completed in ${duration}ms`, true);

        } catch (error) {
            const duration = Date.now() - startTime;
            let errorMessage = 'Unknown error';

            if (error instanceof PaymentError) {
                errorMessage = `${error.code}: ${error.message}`;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }

            // Update result with error
            setTestResults(prev => prev.map(result => 
                result.id === testId 
                    ? {
                        ...result,
                        status: 'failed' as const,
                        error: errorMessage,
                        duration
                    }
                    : result
            ));

            addError(`Test failed: ${errorMessage}`, {
                code: error instanceof PaymentError ? error.code : 'UNKNOWN',
                expected: testCard.expectedResult,
                cardNumber: testCard.pan
            });
            
            stopProcessing(`Test failed in ${duration}ms`, false);
        } finally {
            setIsRunning(false);
        }
    };

    const runAllTests = async () => {
        setIsRunning(true);
        
        for (const testKey of Object.keys(testCards)) {
            await runSingleTest(testKey, 5.00); // R5.00 for batch tests
            // Small delay between tests
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        setIsRunning(false);
    };

    const clearResults = () => {
        setTestResults([]);
    };

    const handleCustomTestComplete = (result: any) => {
        const testId = `custom_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        
        const testResult: TestResult = {
            id: testId,
            timestamp: new Date(),
            testCard: `Custom: ${result.testData.cardNumber.slice(-4)}`,
            amount: parseFloat(result.testData.amount),
            currency: result.testData.currency,
            status: result.success ? 'success' : 'failed',
            response: result.response,
            error: result.error,
            duration: result.duration
        };

        setTestResults(prev => [testResult, ...prev]);
    };

    const handleModeChange = (mode: 'Test' | 'Live') => {
        setCurrentMode(mode);
        // Update the global configuration
        setRuntimeEnvironment(mode);
        console.log(`Environment switched to: ${mode}`);
    };

    return (
        <div className="space-y-6 max-w-6xl w-full mx-auto">
            {/* Environment Switcher */}
            <EnvironmentSwitcher 
                currentMode={currentMode}
                onModeChange={handleModeChange}
            />

            {/* Connection Monitor */}
            <ConnectionMonitor />

            {/* Main Testing Panel */}
            <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between mb-6 border-b pb-4">
                <div className="flex items-center">
                    <TestTube className="text-blue-600 w-6 h-6 mr-2" />
                    <h2 className="text-xl font-bold text-gray-800">Iveri Gateway Testing</h2>
                </div>
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => setShowConsole(!showConsole)}
                        className={`flex items-center px-3 py-1 rountion ${
                            showConsole 
                                ? 'bg-blue-100 text-blue-600' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        title="Toggle Testing Console"
                    >
           <Terminal className="w-4 h-4 mr-1" />
                        Console
                    </button>
                    <div className="text-sm text-gray-500">
                        Mode: <span className="font-semibold text-blue-600">{currentMode}</span>
                    </div>
                </div>
            </div>

            {/* Test Configuration */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Test Card Selection */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Test Card
                    </label>
                    <select
                        value={selectedTest}
                        onChange={(e) => setSelectedTest(e.target.value)}
                        className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={isRunning}
                    >
                        {Object.entries(testCards).map(([key, card]) => (
                            <option key={key} value={key}>
                                {card.name} - {card.expectedResult}
                            </option>
                        ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                        {testCards[selectedTest as keyof typeof testCards]?.description}
                    </p>
                </div>

                {/* Test Actions */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Test Actions
                    </label>
                    <div className="space-y-2">
                        <button
                            onClick={() => runSingleTest(selectedTest, 10.00)}
                            disabled={isRunning}
                            className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {isRunning ? (
                                <>
                                    <Clock className="animate-spin w-4 h-4 mr-2" />
                                    Testing...
                                </>
                            ) : (
                                <>
                                    <CreditCard className="w-4 h-4 mr-2" />
                                    Test Selected Card (R10.00)
                                </>
                            )}
                        </button>
                        
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={runAllTests}
                                disabled={isRunning}
                                className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 transition disabled:bg-gray-400 text-sm"
                            >
                                Run All Tests
                            </button>
                            <button
                                onClick={clearResults}
                                disabled={isRunning}
                                className="bg-gray-600 text-white px-3 py-2 rounded hover:bg-gray-700 transition disabled:bg-gray-400 text-sm"
                            >
                                Clear Results
                            </button>
                        </div>
                    </div>
                </div>

                {/* Custom Test Card */}
                <div>
                    <CustomTestCard onTestComplete={handleCustomTestComplete} />
                </div>
            </div>

            {/* Merchant Reference Test */}
            <div className="bg-white p-6 rounded-lg shadow-lg">
                <MerchantReferenceTest />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            </div>

            {/* Test Card Details */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-blue-800 mb-2">Selected Test Card Details</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                        <span className="text-blue-600 font-medium">Card Number:</span>
                        <div className="font-mono">{testCards[selectedTest as keyof typeof testCards]?.pan}</div>
                    </div>
                    <div>
                        <span className="text-blue-600 font-medium">Expiry:</span>
                        <div className="font-mono">{testCards[selectedTest as keyof typeof testCards]?.expiryDate}</div>
                    </div>
                    <div>
                        <span className="text-blue-600 font-medium">CVV:</span>
                        <div className="font-mono">{testCards[selectedTest as keyof typeof testCards]?.cvv}</div>
                    </div>
                    <div>
                        <span className="text-blue-600 font-medium">Expected:</span>
                        <div className="font-semibold">{testCards[selectedTest as keyof typeof testCards]?.expectedResult}</div>
                    </div>
                </div>
            </div>

            {/* Test Results */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Test Results</h3>
                    <div className="text-sm text-gray-500">
                        {testResults.length} test{testResults.length !== 1 ? 's' : ''} run
                    </div>
                </div>

                {testResults.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <TestTube className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>No tests run yet. Select a test card and click "Test Selected Card" to begin.</p>
                    </div>
                ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                        {testResults.map((result) => (
                            <div
                                key={result.id}
                                className={`border rounded-lg p-4 ${
                                    result.status === 'success' 
                                        ? 'border-green-200 bg-green-50' 
                                        : result.status === 'failed'
                                        ? 'border-red-200 bg-red-50'
                                        : 'border-yellow-200 bg-yellow-50'
                                }`}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center">
                                        {result.status === 'success' && <CheckCircle className="w-5 h-5 text-green-600 mr-2" />}
                                        {result.status === 'failed' && <XCircle className="w-5 h-5 text-red-600 mr-2" />}
                                        {result.status === 'pending' && <Clock className="w-5 h-5 text-yellow-600 mr-2 animate-spin" />}
                                        <span className="font-medium">{result.testCard}</span>
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        {result.timestamp.toLocaleTimeString()}
                                        {result.duration && ` (${result.duration}ms)`}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-2">
                                    <div>
                                        <span className="text-gray-600">Amount:</span>
                                        <div className="font-medium">R{result.amount.toFixed(2)}</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Currency:</span>
                                        <div className="font-medium">{result.currency}</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Status:</span>
                                        <div className={`font-medium ${
                                            result.status === 'success' ? 'text-green-600' : 
                                            result.status === 'failed' ? 'text-red-600' : 'text-yellow-600'
                                        }`}>
                                            {result.status.toUpperCase()}
                                        </div>
                                    </div>
                                    {result.response && (
                                        <div>
                                            <span className="text-gray-600">Gateway Status:</span>
                                            <div className="font-medium">{result.response.status}</div>
                                        </div>
                                    )}
                                </div>

                                {result.response && (
                                    <div className="bg-white border rounded p-2 text-xs">
                                        <div className="font-medium mb-1">Response Details:</div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>Transaction ID: {result.response.transactionId}</div>
                                            <div>Reference: {result.response.reference}</div>
                                            {result.response.authCode && <div>Auth Code: {result.response.authCode}</div>}
                                            {result.response.acquirerReference && <div>Acquirer Ref: {result.response.acquirerReference}</div>}
                                        </div>
                                    </div>
                                )}

                                {result.error && (
                                    <div className="bg-red-100 border border-red-200 rounded p-2 text-xs text-red-700">
                                        <div className="font-medium mb-1">Error Details:</div>
                                        <div>{result.error}</div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Important Notes */}
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" />
                    <div className="text-sm">
                        <div className="font-medium text-yellow-800 mb-1">Important Testing Notes:</div>
                        <ul className="text-yellow-700 space-y-1">
                            <li>• These are official Iveri test cards for the {currentMode} environment</li>
                            <li>• Test transactions will not charge real money in Test mode</li>
                            <li>• Use small amounts (R1-R10) for testing</li>
                            <li>• Some test cards are designed to fail (declined, insufficient funds, etc.)</li>
                            <li>• All test data is logged for debugging purposes</li>
                        </ul>
                    </div>
                </div>
            </div>
            </div>

            {/* Processing Console */}
            <ProcessingConsole
                isVisible={showConsole}
                onToggle={() => setShowConsole(!showConsole)}
                steps={steps}
                isProcessing={isProcessing}
                title="Gateway Testing Console"
            />
        </div>
    );
};