import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, TrendingUp, Clock } from 'lucide-react';
import { 
    CurrencyConverter as Converter, 
    formatCurrency, 
    getCurrencySymbol,
    SUPPORTED_CURRENCIES 
} from '../config/currencies';

interface CurrencyConverterProps {
    amount: number;
    fromCurrency: string;
    toCurrency: string;
    onConvertedAmountChange?: (convertedAmount: number) => void;
}

export const CurrencyConverterDisplay: React.FC<CurrencyConverterProps> = ({
    amount,
    fromCurrency,
    toCurrency,
    onConvertedAmountChange
}) => {
    const [convertedAmount, setConvertedAmount] = useState<number>(amount);
    const [exchangeRate, setExchangeRate] = useState<number>(1);
    const [isLoading, setIsLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

    useEffect(() => {
        const performConversion = async () => {
            if (fromCurrency === toCurrency) {
                setConvertedAmount(amount);
                setExchangeRate(1);
                return;
            }

            setIsLoading(true);
            try {
                const result = await Converter.convertAmount(amount, fromCurrency, toCurrency);
                setConvertedAmount(result.convertedAmount);
                setExchangeRate(result.rate);
                setLastUpdated(new Date());
                
                if (onConvertedAmountChange) {
                    onConvertedAmountChange(result.convertedAmount);
                }
            } catch (error) {
                console.error('Currency conversion failed:', error);
                setConvertedAmount(amount);
                setExchangeRate(1);
            } finally {
                setIsLoading(false);
            }
        };

        if (amount > 0) {
            performConversion();
        }
    }, [amount, fromCurrency, toCurrency, onConvertedAmountChange]);

    if (fromCurrency === toCurrency) {
        return null; // Don't show converter for same currency
    }

    const fromCurrencyInfo = SUPPORTED_CURRENCIES[fromCurrency];
    const toCurrencyInfo = SUPPORTED_CURRENCIES[toCurrency];

    return (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 mt-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center text-sm font-medium text-blue-800">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Currency Conversion
                </div>
                <div className="flex items-center text-xs text-blue-600">
                    <Clock className="w-3 h-3 mr-1" />
                    Updated {lastUpdated.toLocaleTimeString()}
                </div>
            </div>

            <div className="flex items-center justify-between">
                {/* From Currency */}
                <div className="text-center">
                    <div className="text-lg font-bold text-gray-800">
                        {formatCurrency(amount, fromCurrency)}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center justify-center">
                        <span className="mr-1">{fromCurrencyInfo?.flag}</span>
                        {fromCurrency}
                    </div>
                </div>

                {/* Conversion Arrow */}
                <div className="mx-4 flex flex-col items-center">
                    <ArrowRightLeft className={`w-5 h-5 text-blue-600 ${isLoading ? 'animate-pulse' : ''}`} />
                    <div className="text-xs text-blue-600 mt-1 font-medium">
                        1 {getCurrencySymbol(fromCurrency)} = {exchangeRate.toFixed(4)} {getCurrencySymbol(toCurrency)}
                    </div>
                </div>

                {/* To Currency */}
                <div className="text-center">
                    <div className={`text-lg font-bold ${isLoading ? 'text-gray-400' : 'text-green-600'}`}>
                        {isLoading ? 'Converting...' : formatCurrency(convertedAmount, toCurrency)}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center justify-center">
                        <span className="mr-1">{toCurrencyInfo?.flag}</span>
                        {toCurrency}
                    </div>
                </div>
            </div>

            {/* Exchange Rate Details */}
            <div className="mt-3 pt-3 border-t border-blue-200">
                <div className="text-xs text-blue-700 text-center">
                    Exchange rate: 1 {fromCurrency} = {exchangeRate.toFixed(6)} {toCurrency}
                    <br />
                    <span className="text-blue-500">
                        Rates are indicative and may vary at the time of processing
                    </span>
                </div>
            </div>
        </div>
    );
};