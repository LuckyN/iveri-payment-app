// import { IVERI_GATEWAY } from '../config/constants';

// BIN (Bank Identification Number) Information
export interface BinInfo {
    bin: string;
    cardType: 'visa' | 'mastercard' | 'amex' | 'diners' | 'discover' | 'unknown';
    cardBrand: string;
    issuer?: string;
    country?: string;
    isCommercial?: boolean;
    isDebit?: boolean;
    isCredit?: boolean;
}

// Card type detection based on BIN ranges
const CARD_TYPE_PATTERNS = {
    visa: /^4[0-9]{5,}$/,
    mastercard: /^5[1-5][0-9]{4,}|^2[2-7][0-9]{4,}$/,
    amex: /^3[47][0-9]{4,}$/,
    diners: /^3[0689][0-9]{4,}$/,
    discover: /^6(?:011|5[0-9]{2})[0-9]{3,}$/
};

// Enhanced BIN ranges for better detection
const BIN_RANGES = {
    visa: {
        ranges: ['4'],
        name: 'Visa',
        lengths: [13, 16, 19]
    },
    mastercard: {
        ranges: ['51', '52', '53', '54', '55', '22', '23', '24', '25', '26', '27'],
        name: 'Mastercard',
        lengths: [16]
    },
    amex: {
        ranges: ['34', '37'],
        name: 'American Express',
        lengths: [15]
    },
    diners: {
        ranges: ['30', '36', '38'],
        name: 'Diners Club',
        lengths: [14]
    },
    discover: {
        ranges: ['6011', '65'],
        name: 'Discover',
        lengths: [16]
    }
};

class BinLookupService {
    private binCache: Map<string, BinInfo> = new Map();
    
    /**
     * Extract BIN from card number (first 6 digits)
     */
    extractBin(cardNumber: string): string {
        const cleanNumber = cardNumber.replace(/\D/g, '');
        return cleanNumber.substring(0, 6);
    }
    
    /**
     * Detect card type from card number
     */
    detectCardType(cardNumber: string): BinInfo['cardType'] {
        const cleanNumber = cardNumber.replace(/\D/g, '');
        
        for (const [type, pattern] of Object.entries(CARD_TYPE_PATTERNS)) {
            if (pattern.test(cleanNumber)) {
                return type as BinInfo['cardType'];
            }
        }
        
        return 'unknown';
    }
    
    /**
     * Get detailed card information from BIN
     */
    getBinInfo(cardNumber: string): BinInfo {
        const bin = this.extractBin(cardNumber);
        
        // Check cache first
        if (this.binCache.has(bin)) {
            return this.binCache.get(bin)!;
        }
        
        const cardType = this.detectCardType(cardNumber);
        // const cleanNumber = cardNumber.replace(/\D/g, '');
        
        // Enhanced BIN analysis
        const binInfo: BinInfo = {
            bin,
            cardType,
            cardBrand: this.getCardBrand(cardType),
            issuer: this.getIssuerInfo(bin),
            country: this.getCountryInfo(bin),
            isCommercial: this.isCommercialCard(bin),
            isDebit: this.isDebitCard(bin),
            isCredit: this.isCreditCard(bin)
        };
        
        // Cache the result
        this.binCache.set(bin, binInfo);
        
        return binInfo;
    }
    
    /**
     * Validate card number format and length
     */
    validateCardNumber(cardNumber: string): {
        isValid: boolean;
        cardType: BinInfo['cardType'];
        expectedLength: number[];
        actualLength: number;
    } {
        const cleanNumber = cardNumber.replace(/\D/g, '');
        const cardType = this.detectCardType(cardNumber);
        
        let expectedLength: number[] = [16]; // Default
        
        if (cardType !== 'unknown' && BIN_RANGES[cardType]) {
            expectedLength = BIN_RANGES[cardType].lengths;
        }
        
        const isValid = expectedLength.includes(cleanNumber.length) && this.luhnCheck(cleanNumber);
        
        return {
            isValid,
            cardType,
            expectedLength,
            actualLength: cleanNumber.length
        };
    }
    
    /**
     * Luhn algorithm for card number validation
     */
    private luhnCheck(cardNumber: string): boolean {
        let sum = 0;
        let alternate = false;
        
        for (let i = cardNumber.length - 1; i >= 0; i--) {
            let n = parseInt(cardNumber.charAt(i), 10);
            
            if (alternate) {
                n *= 2;
                if (n > 9) {
                    n = (n % 10) + 1;
                }
            }
            
            sum += n;
            alternate = !alternate;
        }
        
        return (sum % 10) === 0;
    }
    
    /**
     * Get card brand name
     */
    private getCardBrand(cardType: BinInfo['cardType']): string {
        const brandMap = {
            visa: 'Visa',
            mastercard: 'Mastercard',
            amex: 'American Express',
            diners: 'Diners Club',
            discover: 'Discover',
            unknown: 'Unknown'
        };
        
        return brandMap[cardType] || 'Unknown';
    }
    
    /**
     * Get issuer information (simplified - in production, use BIN database)
     */
    private getIssuerInfo(bin: string): string {
        // This is a simplified implementation
        // In production, you would use a comprehensive BIN database
        const issuerMap: Record<string, string> = {
            '411111': 'Test Bank (Visa)',
            '424242': 'Test Bank (Visa)',
            '400000': 'Test Bank (Visa)',
            '555555': 'Test Bank (Mastercard)',
            '540000': 'Test Bank (Mastercard)',
            '378282': 'Test Bank (Amex)',
            '371449': 'Test Bank (Amex)'
        };
        
        return issuerMap[bin] || 'Unknown Issuer';
    }
    
    /**
     * Get country information (simplified)
     */
    private getCountryInfo(_bin: string): string {
        // Simplified country detection
        // In production, use comprehensive BIN database
        return 'Unknown';
    }
    
    /**
     * Check if card is commercial (simplified)
     */
    private isCommercialCard(_bin: string): boolean {
        // Simplified commercial card detection
        // In production, use BIN database
        return false;
    }
    
    /**
     * Check if card is debit (simplified)
     */
    private isDebitCard(_bin: string): boolean {
        // Simplified debit card detection
        return false;
    }
    
    /**
     * Check if card is credit (simplified)
     */
    private isCreditCard(_bin: string): boolean {
        // Simplified credit card detection
        return true;
    }
    
    /**
     * Format card number with proper spacing
     */
    formatCardNumber(cardNumber: string): string {
        const cleanNumber = cardNumber.replace(/\D/g, '');
        const cardType = this.detectCardType(cleanNumber);
        
        // Format based on card type
        switch (cardType) {
            case 'amex':
                return cleanNumber.replace(/(\d{4})(\d{6})(\d{5})/, '$1 $2 $3');
            case 'diners':
                return cleanNumber.replace(/(\d{4})(\d{6})(\d{4})/, '$1 $2 $3');
            default:
                return cleanNumber.replace(/(\d{4})(?=\d)/g, '$1 ');
        }
    }
    
    /**
     * Mask card number for display (PCI compliant)
     */
    maskCardNumber(cardNumber: string): string {
        const cleanNumber = cardNumber.replace(/\D/g, '');
        if (cleanNumber.length < 4) return '****';
        
        const lastFour = cleanNumber.slice(-4);
        const cardType = this.detectCardType(cleanNumber);
        
        switch (cardType) {
            case 'amex':
                return `****-******-*${lastFour}`;
            case 'diners':
                return `****-******-${lastFour}`;
            default:
                return `****-****-****-${lastFour}`;
        }
    }
    
    /**
     * Get merchant BIN information (for Iveri integration)
     */
    async getMerchantBins(): Promise<string[]> {
        try {
            // In production, this would call Iveri's merchant BIN endpoint
            // For now, return common test BINs
            return [
                '411111', // Visa Test
                '424242', // Visa Test
                '555555', // Mastercard Test
                '378282', // Amex Test
                '371449'  // Amex Test
            ];
        } catch (error) {
            console.error('Failed to fetch merchant BINs:', error);
            return [];
        }
    }
    
    /**
     * Clear BIN cache
     */
    clearCache(): void {
        this.binCache.clear();
    }
}

// Export singleton instance
export const binLookup = new BinLookupService();

// Export for testing
export default binLookup;