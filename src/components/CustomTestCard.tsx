import React, { useState } from 'react';
import { CreditCard, Play, AlertCircle } from 'lucide-react';
import { processPaymentReal, PaymentError } from '../services/api';
import { formatCurrency } from '../config/currencies';

interface CustomTestCardProps {
    onTestComplete: (result: any) => void;
}

export const CustomTestCard: React.FC<CustomTestCardProps> = ({ onTestComplete }) => {
    const [isRunning, setIsRunning] = useState(false);
    const [formData, setFormData] = useState({
        cardNumber: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: '',
        amount: '10.00',
        currency: 'ZAR'
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const runCustomTest = async () => {
        setIsRunning(true);
        const startTime = Date.now();

        try {
            console.log('🧪 Running custom test with card:', formData.cardNumber);
            
            const response = await processPaymentReal({
                cardNumber: formData.cardNumber,
                expiryMonth: formData.expiryMonth,
                expiryYear: formData.expiryYear,
                cvv: formData.cvv,
                amount: parseFloat(formData.amount),
                currency: formData.currency
            });

            const duration = Date.now() - startTime;

            onTestComplete({
                success: true,
                response,
                duration,
                testData: formData
            });

            console.log('✅ Custom test completed successfully');
            console.log('📄 Response:', response);

        } catch (error) {
            const duration = Date.now() - startTime;
            let errorMessage = 'Unknown error';

            if (error instanceof PaymentError) {
                errorMessage = `${error.code}: ${error.message}`;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }

            onTestComplete({
                success: false,
                error: errorMessage,
                duration,
                testData: formData
            });

            console.log('❌ Custom test failed');
            console.log('🚨 Error:', errorMessage);
        } finally {
            setIsRunning(false);
        }
    };

    const fillTestCard = (cardType: 'visa-approved' | 'visa-declined' | 'mastercard-approved' | 'mastercard-declined') => {
        const testCards = {
            'visa-approved': { cardNumber: '4000000000000002', expiryMonth: '12', expiryYear: '25', cvv: '123' },
            'visa-declined': { cardNumber: '4000000000000010', expiryMonth: '12', expiryYear: '25', cvv: '123' },
            'mastercard-approved': { cardNumber: '5200000000000007', expiryMonth: '12', expiryYear: '25', cvv: '123' },
            'mastercard-declined': { cardNumber: '5200000000000015', expiryMonth: '12', expiryYear: '25', cvv: '123' }
        };

        const card = testCards[cardType];
        setFormData(prev => ({ ...prev, ...card }));
    };

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center mb-4">
                <CreditCard className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-800">Custom Test Card</h3>
            </div>

            {/* Quick Fill Buttons */}
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quick Fill Test Cards
                </label>
                <div className="grid grid-cols-2 gap-2">
                    <button
                        onClick={() => fillTestCard('visa-approved')}
                        className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded hover:bg-green-200 transition"
                    >
                        Visa Approved
                    </button>
                    <button
                        onClick={() => fillTestCard('visa-declined')}
                        className="text-xs bg-red-100 text-red-800 px-3 py-1 rounded hover:bg-red-200 transition"
                    >
                        Visa Declined
                    </button>
                    <button
                        onClick={() => fillTestCard('mastercard-approved')}
                        className="text-xs bg-green-100 text-green-800 px-3 py-1 rounded hover:bg-green-200 transition"
                    >
                        MC Approved
                    </button>
                    <button
                        onClick={() => fillTestCard('mastercard-declined')}
                        className="text-xs bg-red-100 text-red-800 px-3 py-1 rounded hover:bg-red-200 transition"
                    >
                        MC Declined
                    </button>
                </div>
            </div>

            {/* Manual Input Form */}
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Amount
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            name="amount"
                            value={formData.amount}
                            onChange={handleChange}
                            className="w-full border border-gray-300 rounded p-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={isRunning}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Currency
                        </label>
                        <select
                            name="currency"
                            value={formData.currency}
                            onChange={handleChange}
                            className="w-full border border-gray-300 rounded p-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={isRunning}
                        >
                            <option value="ZAR">ZAR</option>
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Card Number
                    </label>
                    <input
                        type="text"
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleChange}
                        placeholder="4000000000000002"
                        className="w-full border border-gray-300 rounded p-2 text-sm font-mono outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={isRunning}
                    />
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Expiry Month
                        </label>
                        <input
                            type="text"
                            name="expiryMonth"
                            value={formData.expiryMonth}
                            onChange={handleChange}
                            placeholder="12"
                            maxLength={2}
                            className="w-full border border-gray-300 rounded p-2 text-sm font-mono outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={isRunning}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Expiry Year
                        </label>
                        <input
                            type="text"
                            name="expiryYear"
                            value={formData.expiryYear}
                            onChange={handleChange}
                            placeholder="25"
                            maxLength={2}
                            className="w-full border border-gray-300 rounded p-2 text-sm font-mono outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={isRunning}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            CVV
                        </label>
                        <input
                            type="text"
                            name="cvv"
                            value={formData.cvv}
                            onChange={handleChange}
                            placeholder="123"
                            maxLength={4}
                            className="w-full border border-gray-300 rounded p-2 text-sm font-mono outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={isRunning}
                        />
                    </div>
                </div>

                <button
                    onClick={runCustomTest}
                    disabled={isRunning || !formData.cardNumber || !formData.expiryMonth || !formData.expiryYear || !formData.cvv}
                    className="w-full bg-blue-600 text-white px-4 py-3 rounded hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center font-medium"
                >
                    {isRunning ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Testing {formatCurrency(parseFloat(formData.amount), formData.currency)}...
                        </>
                    ) : (
                        <>
                            <Play className="w-4 h-4 mr-2" />
                            Test {formatCurrency(parseFloat(formData.amount), formData.currency)}
                        </>
                    )}
                </button>
            </div>

            {/* Warning */}
            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded p-3">
                <div className="flex items-start">
                    <AlertCircle className="w-4 h-4 text-yellow-600 mr-2 mt-0.5" />
                    <div className="text-xs text-yellow-800">
                        <div className="font-medium mb-1">Real Gateway Testing</div>
                        <div>This will submit a real transaction to the Iveri test gateway. Use only official Iveri test card numbers.</div>
                    </div>
                </div>
            </div>
        </div>
    );
};