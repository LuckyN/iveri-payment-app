import React, { useState, useEffect } from 'react';
import { ChevronDown, Search, Globe } from 'lucide-react';
import { 
    SUPPORTED_CURRENCIES, 
    POPULAR_CURRENCIES, 
    getCurrencySymbol,
    detectUserCurrency,
    CurrencyInfo 
} from '../config/currencies';

interface CurrencySelectorProps {
    selectedCurrency: string;
    onCurrencyChange: (currency: string) => void;
    disabled?: boolean;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({
    selectedCurrency,
    onCurrencyChange,
    disabled = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredCurrencies, setFilteredCurrencies] = useState<CurrencyInfo[]>([]);

    useEffect(() => {
        // Filter currencies based on search term
        const allCurrencies = Object.values(SUPPORTED_CURRENCIES).filter(c => c.isSupported);
        
        if (!searchTerm) {
            setFilteredCurrencies(allCurrencies);
        } else {
            const filtered = allCurrencies.filter(currency =>
                currency.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                currency.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                currency.region.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredCurrencies(filtered);
        }
    }, [searchTerm]);

    const handleCurrencySelect = (currencyCode: string) => {
        onCurrencyChange(currencyCode);
        setIsOpen(false);
        setSearchTerm('');
    };

    const selectedCurrencyInfo = SUPPORTED_CURRENCIES[selectedCurrency];
    const popularCurrencies = POPULAR_CURRENCIES.map(code => SUPPORTED_CURRENCIES[code]);

    return (
        <div className="relative">
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1">
                <Globe className="inline w-3 h-3 mr-1" />
                Currency
            </label>
            
            <button
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`w-full border border-gray-300 rounded p-2 text-left flex items-center justify-between outline-none focus:ring-2 focus:ring-blue-500 ${
                    disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white hover:bg-gray-50'
                }`}
            >
                <div className="flex items-center">
                    <span className="text-lg mr-2">{selectedCurrencyInfo?.flag}</span>
                    <div>
                        <div className="font-medium">
                            {getCurrencySymbol(selectedCurrency)} {selectedCurrency}
                        </div>
                        <div className="text-xs text-gray-500">
                            {selectedCurrencyInfo?.name}
                        </div>
                    </div>
                </div>
                <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-hidden">
                    {/* Search */}
                    <div className="p-3 border-b">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search currencies..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-3 py-2 border border-gray-200 rounded text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div className="overflow-y-auto max-h-64">
                        {/* Popular Currencies */}
                        {!searchTerm && (
                            <div>
                                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50">
                                    Popular Currencies
                                </div>
                                {popularCurrencies.map((currency) => (
                                    <button
                                        key={currency.code}
                                        onClick={() => handleCurrencySelect(currency.code)}
                                        className={`w-full px-3 py-2 text-left hover:bg-blue-50 flex items-center justify-between ${
                                            selectedCurrency === currency.code ? 'bg-blue-100' : ''
                                        }`}
                                    >
                                        <div className="flex items-center">
                                            <span className="text-lg mr-3">{currency.flag}</span>
                                            <div>
                                                <div className="font-medium text-sm">
                                                    {currency.symbol} {currency.code}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {currency.name}
                                                </div>
                                            </div>
                                        </div>
                                        {selectedCurrency === currency.code && (
                                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                        )}
                                    </button>
                                ))}
                                <div className="border-t border-gray-200 my-1"></div>
                            </div>
                        )}

                        {/* All Currencies */}
                        <div>
                            {!searchTerm && (
                                <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50">
                                    All Currencies
                                </div>
                            )}
                            {filteredCurrencies.length === 0 ? (
                                <div className="px-3 py-4 text-center text-gray-500 text-sm">
                                    No currencies found
                                </div>
                            ) : (
                                filteredCurrencies.map((currency) => (
                                    <button
                                        key={currency.code}
                                        onClick={() => handleCurrencySelect(currency.code)}
                                        className={`w-full px-3 py-2 text-left hover:bg-blue-50 flex items-center justify-between ${
                                            selectedCurrency === currency.code ? 'bg-blue-100' : ''
                                        }`}
                                    >
                                        <div className="flex items-center">
                                            <span className="text-lg mr-3">{currency.flag}</span>
                                            <div>
                                                <div className="font-medium text-sm">
                                                    {currency.symbol} {currency.code}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {currency.name} • {currency.region}
                                                </div>
                                            </div>
                                        </div>
                                        {selectedCurrency === currency.code && (
                                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                        )}
                                    </button>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Auto-detect option */}
                    <div className="border-t border-gray-200 p-2">
                        <button
                            onClick={() => {
                                const detectedCurrency = detectUserCurrency();
                                handleCurrencySelect(detectedCurrency);
                            }}
                            className="w-full px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded flex items-center justify-center"
                        >
                            <Globe className="w-3 h-3 mr-1" />
                            Auto-detect from location
                        </button>
                    </div>
                </div>
            )}

            {/* Click outside to close */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}
        </div>
    );
};