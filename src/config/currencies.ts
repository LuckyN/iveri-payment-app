/**
 * Multi-Currency Configuration for Iveri Payment Gateway
 * Supports major international currencies with real-time conversion
 */

// Supported currencies with their details
export interface CurrencyInfo {
    code: string;
    name: string;
    symbol: string;
    decimals: number;
    flag: string;
    region: string;
    isSupported: boolean;
}

// Comprehensive currency configuration
export const SUPPORTED_CURRENCIES: Record<string, CurrencyInfo> = {
    ZAR: {
        code: 'ZAR',
        name: 'South African Rand',
        symbol: 'R',
        decimals: 2,
        flag: '🇿🇦',
        region: 'South Africa',
        isSupported: true
    },
    USD: {
        code: 'USD',
        name: 'US Dollar',
        symbol: '$',
        decimals: 2,
        flag: '🇺🇸',
        region: 'United States',
        isSupported: true
    },
    EUR: {
        code: 'EUR',
        name: 'Euro',
        symbol: '€',
        decimals: 2,
        flag: '🇪🇺',
        region: 'European Union',
        isSupported: true
    },
    GBP: {
        code: 'GBP',
        name: 'British Pound',
        symbol: '£',
        decimals: 2,
        flag: '🇬🇧',
        region: 'United Kingdom',
        isSupported: true
    },
    JPY: {
        code: 'JPY',
        name: 'Japanese Yen',
        symbol: '¥',
        decimals: 0,
        flag: '🇯🇵',
        region: 'Japan',
        isSupported: true
    },
    CAD: {
        code: 'CAD',
        name: 'Canadian Dollar',
        symbol: 'C$',
        decimals: 2,
        flag: '🇨🇦',
        region: 'Canada',
        isSupported: true
    },
    AUD: {
        code: 'AUD',
        name: 'Australian Dollar',
        symbol: 'A$',
        decimals: 2,
        flag: '🇦🇺',
        region: 'Australia',
        isSupported: true
    },
    CHF: {
        code: 'CHF',
        name: 'Swiss Franc',
        symbol: 'CHF',
        decimals: 2,
        flag: '🇨🇭',
        region: 'Switzerland',
        isSupported: true
    },
    CNY: {
        code: 'CNY',
        name: 'Chinese Yuan',
        symbol: '¥',
        decimals: 2,
        flag: '🇨🇳',
        region: 'China',
        isSupported: true
    },
    INR: {
        code: 'INR',
        name: 'Indian Rupee',
        symbol: '₹',
        decimals: 2,
        flag: '🇮🇳',
        region: 'India',
        isSupported: true
    },
    BRL: {
        code: 'BRL',
        name: 'Brazilian Real',
        symbol: 'R$',
        decimals: 2,
        flag: '🇧🇷',
        region: 'Brazil',
        isSupported: true
    },
    MXN: {
        code: 'MXN',
        name: 'Mexican Peso',
        symbol: '$',
        decimals: 2,
        flag: '🇲🇽',
        region: 'Mexico',
        isSupported: true
    },
    SGD: {
        code: 'SGD',
        name: 'Singapore Dollar',
        symbol: 'S$',
        decimals: 2,
        flag: '🇸🇬',
        region: 'Singapore',
        isSupported: true
    },
    HKD: {
        code: 'HKD',
        name: 'Hong Kong Dollar',
        symbol: 'HK$',
        decimals: 2,
        flag: '🇭🇰',
        region: 'Hong Kong',
        isSupported: true
    },
    NZD: {
        code: 'NZD',
        name: 'New Zealand Dollar',
        symbol: 'NZ$',
        decimals: 2,
        flag: '🇳🇿',
        region: 'New Zealand',
        isSupported: true
    },
    SEK: {
        code: 'SEK',
        name: 'Swedish Krona',
        symbol: 'kr',
        decimals: 2,
        flag: '🇸🇪',
        region: 'Sweden',
        isSupported: true
    },
    NOK: {
        code: 'NOK',
        name: 'Norwegian Krone',
        symbol: 'kr',
        decimals: 2,
        flag: '🇳🇴',
        region: 'Norway',
        isSupported: true
    },
    DKK: {
        code: 'DKK',
        name: 'Danish Krone',
        symbol: 'kr',
        decimals: 2,
        flag: '🇩🇰',
        region: 'Denmark',
        isSupported: true
    },
    PLN: {
        code: 'PLN',
        name: 'Polish Zloty',
        symbol: 'zł',
        decimals: 2,
        flag: '🇵🇱',
        region: 'Poland',
        isSupported: true
    },
    CZK: {
        code: 'CZK',
        name: 'Czech Koruna',
        symbol: 'Kč',
        decimals: 2,
        flag: '🇨🇿',
        region: 'Czech Republic',
        isSupported: true
    },
    HUF: {
        code: 'HUF',
        name: 'Hungarian Forint',
        symbol: 'Ft',
        decimals: 0,
        flag: '🇭🇺',
        region: 'Hungary',
        isSupported: true
    }
};

// Default currency (can be changed based on user location)
export const DEFAULT_CURRENCY = 'USD';

// Popular currencies for quick selection
export const POPULAR_CURRENCIES = ['ZAR', 'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];

// Currency conversion interface
export interface CurrencyConversion {
    fromCurrency: string;
    toCurrency: string;
    rate: number;
    timestamp: number;
    source: string;
}

// Currency formatting utilities
export const formatCurrency = (amount: number, currencyCode: string): string => {
    const currency = SUPPORTED_CURRENCIES[currencyCode];
    if (!currency) return `${amount} ${currencyCode}`;
    
    const formatter = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: currency.decimals,
        maximumFractionDigits: currency.decimals,
    });
    
    return formatter.format(amount);
};

// Get currency symbol
export const getCurrencySymbol = (currencyCode: string): string => {
    return SUPPORTED_CURRENCIES[currencyCode]?.symbol || currencyCode;
};

// Get currency display name
export const getCurrencyDisplayName = (currencyCode: string): string => {
    const currency = SUPPORTED_CURRENCIES[currencyCode];
    return currency ? `${currency.flag} ${currency.name} (${currency.code})` : currencyCode;
};

// Validate currency support
export const isCurrencySupported = (currencyCode: string): boolean => {
    return SUPPORTED_CURRENCIES[currencyCode]?.isSupported || false;
};

// Get all supported currencies as array
export const getSupportedCurrencies = (): CurrencyInfo[] => {
    return Object.values(SUPPORTED_CURRENCIES).filter(currency => currency.isSupported);
};

// Get popular currencies
export const getPopularCurrencies = (): CurrencyInfo[] => {
    return POPULAR_CURRENCIES.map(code => SUPPORTED_CURRENCIES[code]).filter(Boolean);
};

// Currency conversion service (mock implementation - replace with real API)
export class CurrencyConverter {
    private static exchangeRates: Record<string, Record<string, number>> = {
        // Base rates from ZAR (South African Rand)
        ZAR: {
            USD: 0.055,
            EUR: 0.050,
            GBP: 0.043,
            JPY: 8.20,
            CAD: 0.075,
            AUD: 0.083,
            CHF: 0.049,
            CNY: 0.39,
            INR: 4.60,
            BRL: 0.31,
            MXN: 1.10,
            SGD: 0.074,
            HKD: 0.43,
            NZD: 0.090,
            SEK: 0.58,
            NOK: 0.59,
            DKK: 0.37,
            PLN: 0.22,
            CZK: 1.25,
            HUF: 20.5
        }
    };
    
    // Initialize reverse rates
    static {
        // Calculate reverse rates for all currencies
        Object.keys(this.exchangeRates.ZAR).forEach(currency => {
            if (!this.exchangeRates[currency]) {
                this.exchangeRates[currency] = {};
            }
            this.exchangeRates[currency].ZAR = 1 / this.exchangeRates.ZAR[currency];
        });
        
        // Add same-currency rates
        Object.keys(SUPPORTED_CURRENCIES).forEach(currency => {
            if (!this.exchangeRates[currency]) {
                this.exchangeRates[currency] = {};
            }
            this.exchangeRates[currency][currency] = 1;
        });
    }
    
    static async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
        // Return 1 for same currency
        if (fromCurrency === toCurrency) return 1;
        
        // Direct rate available
        if (this.exchangeRates[fromCurrency]?.[toCurrency]) {
            return this.exchangeRates[fromCurrency][toCurrency];
        }
        
        // Cross-rate calculation via ZAR
        const fromToZAR = this.exchangeRates[fromCurrency]?.ZAR || (1 / this.exchangeRates.ZAR[fromCurrency]);
        const zarToTarget = this.exchangeRates.ZAR[toCurrency] || (1 / this.exchangeRates[toCurrency]?.ZAR);
        
        if (fromToZAR && zarToTarget) {
            return fromToZAR * zarToTarget;
        }
        
        // Fallback - in production, this would call a real exchange rate API
        console.warn(`Exchange rate not available for ${fromCurrency} to ${toCurrency}`);
        return 1;
    }
    
    static async convertAmount(
        amount: number, 
        fromCurrency: string, 
        toCurrency: string
    ): Promise<{ convertedAmount: number; rate: number; conversion: CurrencyConversion }> {
        const rate = await this.getExchangeRate(fromCurrency, toCurrency);
        const convertedAmount = amount * rate;
        
        const conversion: CurrencyConversion = {
            fromCurrency,
            toCurrency,
            rate,
            timestamp: Date.now(),
            source: 'Internal Exchange Rates'
        };
        
        return { convertedAmount, rate, conversion };
    }
    
    // In production, replace with real exchange rate API
    static async updateExchangeRates(): Promise<void> {
        // This would fetch real-time rates from services like:
        // - exchangerate-api.com
        // - fixer.io  
        // - currencylayer.com
        // - openexchangerates.org
        console.log('Exchange rates updated (mock implementation)');
    }
}

// Currency detection based on user location (optional)
export const detectUserCurrency = (): string => {
    try {
        // Try to detect from browser locale
        const locale = navigator.language || 'en-US';
        const currencyMap: Record<string, string> = {
            'en-US': 'USD',
            'en-GB': 'GBP',
            'en-CA': 'CAD',
            'en-AU': 'AUD',
            'en-NZ': 'NZD',
            'en-ZA': 'ZAR',
            'de': 'EUR',
            'fr': 'EUR',
            'es': 'EUR',
            'it': 'EUR',
            'ja': 'JPY',
            'zh': 'CNY',
            'hi': 'INR',
            'pt-BR': 'BRL',
            'es-MX': 'MXN',
            'sv': 'SEK',
            'no': 'NOK',
            'da': 'DKK',
            'pl': 'PLN',
            'cs': 'CZK',
            'hu': 'HUF'
        };
        
        return currencyMap[locale] || currencyMap[locale.split('-')[0]] || 'USD';
    } catch {
        return DEFAULT_CURRENCY;
    }
};

// Currency validation for Iveri gateway
export const validateCurrencyForIveri = (currencyCode: string): boolean => {
    // Check if currency is supported by Iveri gateway
    // In production, this list should be verified with Iveri documentation
    const iveriSupportedCurrencies = [
        'ZAR', 'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF',
        'CNY', 'INR', 'BRL', 'MXN', 'SGD', 'HKD', 'NZD'
    ];
    
    return iveriSupportedCurrencies.includes(currencyCode);
};