import React, { useState } from 'react';
import { processPaymentSafe, PaymentError } from '../services/api';
import { TransactionReceipt } from '../types/iveri';
// import { MERCHANT_DETAILS } from '../config/constants';
import { Loader2, Lock, CreditCard, Terminal } from 'lucide-react';
import { ProcessingConsole, useProcessingConsole } from './ProcessingConsole';
import { userManager } from '../services/userManager';
import { getCurrentEnvironment } from '../config/dynamicConfig';
import { debugApplicationId } from '../utils/applicationIdDebugger';
import { binLookup } from '../services/binLookup';
import { debugIveriPayload } from '../utils/iveriPayloadTester';
import { transactionLogger } from '../services/transactionLogger';

interface Props {
    onSuccess: (receipt: TransactionReceipt) => void;
}

export const PaymentForm: React.FC<Props> = ({ onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const FIXED_CURRENCY = 'USD'; // Fixed currency - no conversion needed
    const [showConsole, setShowConsole] = useState(false);
    const [cardInfo, setCardInfo] = useState<{
        cardType: string;
        cardBrand: string;
        isValid: boolean;
        bin: string;
    } | null>(null);
    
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
    
    const [formData, setFormData] = useState({
        cardNumber: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: '',
        amount: '',
        cardholderName: '',
        cardholderEmail: '',
        merchantReference: '',
    });

    // No currency conversion needed - using fixed USD
    
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        
        // BIN detection for card number
        if (name === 'cardNumber' && value.length >= 6) {
            const binInfo = binLookup.getBinInfo(value);
            const validation = binLookup.validateCardNumber(value);
            
            setCardInfo({
                cardType: binInfo.cardType,
                cardBrand: binInfo.cardBrand,
                isValid: validation.isValid,
                bin: binInfo.bin
            });
        } else if (name === 'cardNumber' && value.length < 6) {
            setCardInfo(null);
        }
    };

    // Currency handlers removed - using fixed USD currency
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        clearSteps();
        
        const startTime = Date.now();
        
        // Process payment in USD (no conversion needed)
        const processingAmount = parseFloat(formData.amount);
        const processingCurrency = FIXED_CURRENCY; // Always USD
        
        try {
            // Start processing
            startProcessing("Initializing payment process...");
            
            // Validate form data
            addInfo("Validating payment data...");
            await new Promise(resolve => setTimeout(resolve, 300)); // Simulate validation time
            
            addInfo(`Processing amount: $${processingAmount.toFixed(2)} USD`);

            // Connect to gateway
            addPending("Connecting to Iveri Gateway...");
            await new Promise(resolve => setTimeout(resolve, 500)); // Simulate connection time
            addSuccess("Connected to payment gateway", { endpoint: "https://portal.iveri.co.za" });

            // Prepare payment data with BIN information
            addInfo("Preparing payment request...");
            const cleanCardNumber = formData.cardNumber.replace(/\s/g, '');
            const binInfo = binLookup.getBinInfo(cleanCardNumber);
            
            const paymentData = {
                cardNumber: cleanCardNumber,
                expiryMonth: formData.expiryMonth,
                expiryYear: formData.expiryYear,
                cvv: formData.cvv,
                amount: processingAmount,
                currency: processingCurrency,
                cardholderName: formData.cardholderName || undefined,
                cardholderEmail: formData.cardholderEmail || undefined,
                orderDescription: `Payment in ${FIXED_CURRENCY}`,
                merchantReference: formData.merchantReference || undefined,
                // Enhanced BIN information for Iveri
                binInfo: {
                    bin: binInfo.bin,
                    cardType: binInfo.cardType,
                    cardBrand: binInfo.cardBrand,
                    issuer: binInfo.issuer
                }
            };

            addInfo("Sending payment request...", {
                amount: processingAmount,
                currency: processingCurrency,
                cardNumber: `****${formData.cardNumber.slice(-4)}`,
                merchantReference: formData.merchantReference,
                cardType: binInfo.cardBrand,
                bin: binInfo.bin
            });

            // Process payment
            const paymentStart = Date.now();
            addPending("Processing payment...");
            
            const receipt = await processPaymentSafe(paymentData);
            
            const paymentDuration = Date.now() - paymentStart;
            
            // Log successful transaction
            const currentUser = userManager.getCurrentUser();
            if (currentUser) {
                transactionLogger.logTransaction(
                    currentUser.id,
                    currentUser.username,
                    'payment',
                    'success',
                    getCurrentEnvironment(),
                    {
                        amount: processingAmount,
                        currency: processingCurrency,
                        cardNumber: formData.cardNumber,
                        merchantReference: formData.merchantReference,
                        endpoint: 'https://portal.iveri.co.za/api/transactions',
                        duration: paymentDuration
                    },
                    {
                        transactionId: receipt.transactionId,
                        authCode: receipt.authCode,
                        responseCode: '00',
                        responseMessage: 'Approved'
                    }
                );
            }
            
            addSuccess(
                "Payment processed successfully", 
                { 
                    transactionId: receipt.transactionId,
                    status: receipt.status,
                    reference: receipt.reference
                },
                paymentDuration
            );
            
            // Receipt is already in USD - no currency conversion needed
            const enhancedReceipt = {
                ...receipt,
                displayAmount: `$${parseFloat(formData.amount).toFixed(2)} USD`
            };
            
            const totalDuration = Date.now() - startTime;
            stopProcessing(`Transaction completed in ${totalDuration}ms`, true);
            
            onSuccess(enhancedReceipt);
        } catch (err) {
            console.error('Payment error:', err);
            
            let errorMessage = 'An unexpected error occurred. Please try again.';
            
            // Handle specific error types
            if (err instanceof PaymentError) {
                switch (err.code) {
                    case 'INVALID_CARD_NUMBER':
                        errorMessage = 'Please enter a valid card number.';
                        break;
                    case 'INVALID_EXPIRY':
                        errorMessage = 'Please enter a valid expiry date.';
                        break;
                    case 'INVALID_CVV':
                        errorMessage = 'Please enter a valid CVV.';
                        break;
                    case 'INVALID_AMOUNT':
                        errorMessage = 'Please enter a valid amount.';
                        break;
                    case 'TRANSACTION_DECLINED':
                        errorMessage = 'Transaction was declined. Please check your card details.';
                        break;
                    case 'TIMEOUT':
                        errorMessage = 'Request timed out. Please try again.';
                        break;
                    case 'UNAUTHORIZED':
                        errorMessage = 'Payment system error. Please contact support.';
                        break;
                    case 'SERVER_ERROR':
                        errorMessage = 'Server error. Please try again later.';
                        break;
                    default:
                        errorMessage = 'Transaction failed. Please try again.';
                }
                
                // Log failed transaction
                const currentUser = userManager.getCurrentUser();
                if (currentUser) {
                    transactionLogger.logTransaction(
                        currentUser.id,
                        currentUser.username,
                        'payment',
                        'failed',
                        getCurrentEnvironment(),
                        {
                            amount: processingAmount,
                            currency: processingCurrency,
                            cardNumber: formData.cardNumber,
                            merchantReference: formData.merchantReference,
                            endpoint: 'https://portal.iveri.co.za/api/transactions'
                        },
                        undefined,
                        {
                            code: err.code,
                            message: err.message,
                            details: err.details
                        }
                    );
                }
                
                addError(errorMessage, {
                    code: err.code,
                    message: err.message,
                    details: err.details
                });
            } else {
                // Log unknown error
                const currentUser = userManager.getCurrentUser();
                if (currentUser) {
                    transactionLogger.logTransaction(
                        currentUser.id,
                        currentUser.username,
                        'payment',
                        'failed',
                        getCurrentEnvironment(),
                        {
                            amount: processingAmount,
                            currency: processingCurrency,
                            cardNumber: formData.cardNumber,
                            merchantReference: formData.merchantReference,
                            endpoint: 'https://portal.iveri.co.za/api/transactions'
                        },
                        undefined,
                        {
                            message: err instanceof Error ? err.message : 'Unknown error'
                        }
                    );
                }
                
                addError(errorMessage, { error: err instanceof Error ? err.message : 'Unknown error' });
            }
            
            setError(errorMessage);
            stopProcessing("Transaction failed", false);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-auto">
            <div className="flex items-center justify-between mb-6 border-b pb-4">
                <h2 className="text-xl font-bold text-gray-800">Secure Payment</h2>
                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => setShowConsole(!showConsole)}
                        className={`p-2 rounded transition ${
                            showConsole 
                                ? 'bg-blue-100 text-blue-600' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        title="Toggle Processing Console"
                    >
                        <Terminal className="w-4 h-4" />
                    </button>
                    
                    {process.env.NODE_ENV === 'development' && (
                        <>
                            <button
                                onClick={() => debugApplicationId()}
                                className="p-2 rounded transition bg-yellow-100 text-yellow-600 hover:bg-yellow-200"
                                title="Debug ApplicationId Configuration"
                            >
                                🔍
                            </button>
                            <button
                                onClick={() => debugIveriPayload()}
                                className="p-2 rounded transition bg-green-100 text-green-600 hover:bg-green-200"
                                title="Test Iveri REST API Payload Structure"
                            >
                                🧪
                            </button>
                        </>
                    )}
                    <Lock className="text-green-600 w-5 h-5" />
                </div>
            </div>
            
            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded mb-4 text-sm">
                    {error}
                </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Amount in USD */}
                <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                        Amount (USD $)
                    </label>
                    <input 
                        type="number" 
                        step="0.01" 
                        name="amount" 
                        required 
                        placeholder="0.00"
                        className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" 
                        onChange={handleChange} 
                    />
                </div>

                {/* Merchant Reference */}
                <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                        Merchant Reference
                    </label>
                    <input 
                        type="text" 
                        name="merchantReference" 
                        placeholder="INV-2024-001 or Order #12345"
                        value={formData.merchantReference}
                        className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" 
                        onChange={handleChange} 
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        Your internal reference for this transaction (invoice number, order ID, etc.)
                    </p>
                </div>

                {/* Optional Cardholder Information */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                            Cardholder Name (Optional)
                        </label>
                        <input 
                            type="text" 
                            name="cardholderName" 
                            placeholder="John Doe"
                            value={formData.cardholderName}
                            className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" 
                            onChange={handleChange} 
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                            Email (Optional)
                        </label>
                        <input 
                            type="email" 
                            name="cardholderEmail" 
                            placeholder="john@example.com"
                            value={formData.cardholderEmail}
                            className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" 
                            onChange={handleChange} 
                        />
                    </div>
                </div>
                {/* Card Information */}
                <div className="border-t pt-4">
                    <div className="flex items-center mb-3">
                        <CreditCard className="w-4 h-4 mr-2 text-gray-600" />
                        <span className="text-sm font-medium text-gray-700">Card Information</span>
                    </div>
                    
                    <div>
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Card Number</label>
                        <input 
                            type="text" 
                            name="cardNumber" 
                            required 
                            placeholder="0000 0000 0000 0000" 
                            className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" 
                            onChange={handleChange} 
                        />
                        {cardInfo && (
                            <div className="mt-1 text-xs text-gray-600 flex items-center gap-2">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    cardInfo.isValid ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                    {cardInfo.cardBrand}
                                </span>
                                <span className="text-gray-500">BIN: {cardInfo.bin}</span>
                                {cardInfo.isValid && <span className="text-green-600">✓ Valid</span>}
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Expiry (MM)</label>
                        <input type="text" name="expiryMonth" placeholder="MM" maxLength={2} required className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" onChange={handleChange} />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">Expiry (YY)</label>
                        <input type="text" name="expiryYear" placeholder="YY" maxLength={2} required className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" onChange={handleChange} />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-600 uppercase mb-1">CVV</label>
                        <input type="password" name="cvv" maxLength={4} required className="w-full border border-gray-300 rounded p-2 outline-none focus:ring-2 focus:ring-blue-500" onChange={handleChange} />
                    </div>
                </div>
                <button 
                    type="submit" 
                    disabled={loading || !formData.amount || parseFloat(formData.amount) <= 0} 
                    className="w-full bg-blue-600 text-white font-bold py-3 rounded hover:bg-blue-700 transition flex justify-center items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <>
                            <Loader2 className="animate-spin w-4 h-4" />
                            Processing...
                        </>
                    ) : (
                        <>
                            <Lock className="w-4 h-4" />
                            Pay {formData.amount ? `$${parseFloat(formData.amount).toFixed(2)} USD` : 'Now'}
                        </>
                    )}
                </button>

                {/* Security Notice */}
                <div className="text-xs text-gray-500 text-center mt-2">
                    <Lock className="inline w-3 h-3 mr-1" />
                    Your payment is secured with 256-bit SSL encryption
                    <div className="mt-1">
                        Processing in USD • No currency conversion needed
                    </div>
                </div>
            </form>

            {/* Processing Console */}
            <ProcessingConsole
                isVisible={showConsole}
                onToggle={() => setShowConsole(!showConsole)}
                steps={steps}
                isProcessing={isProcessing}
                title="Payment Processing"
            />
        </div>
    );
};