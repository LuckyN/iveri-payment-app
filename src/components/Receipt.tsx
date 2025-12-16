import React from 'react';
import { TransactionReceipt } from '../types/iveri';
import { MERCHANT_DETAILS } from '../config/constants';
import { formatCurrency, getCurrencySymbol, SUPPORTED_CURRENCIES } from '../config/currencies';

interface Props {
    data: TransactionReceipt;
}

export const Receipt = React.forwardRef<HTMLDivElement, Props>(({ data }, ref) => {
    // Check if this is a multi-currency transaction
    const isMultiCurrency = (data as any).originalCurrency && (data as any).originalCurrency !== data.currency;
    const originalAmount = (data as any).originalAmount;
    const originalCurrency = (data as any).originalCurrency;
    const displayAmount = (data as any).displayAmount;
    
    return (
        <div ref={ref} className="p-8 bg-white max-w-md mx-auto text-sm font-mono border-2 border-gray-200 text-black">
            <div className="text-center mb-6">
                <h1 className="text-xl font-bold uppercase">{MERCHANT_DETAILS.name}</h1>
                <p>{MERCHANT_DETAILS.email}</p>
                <div className="my-2 border-b border-dashed border-gray-400"></div>
            </div>
            
            <div className="space-y-2 mb-6">
                <div className="flex justify-between">
                    <span>Date:</span>
                    <span>{new Date(data.date).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                    <span>Trans ID:</span>
                    <span>{data.transactionId}</span>
                </div>
                {data.reference && (
                    <div className="flex justify-between">
                        <span>Reference:</span>
                        <span>{data.reference}</span>
                    </div>
                )}
            </div>
            
            <div className="my-4 border-b border-dashed border-gray-400"></div>
            
            <div className="space-y-2 mb-6 font-bold">
                {/* Original Amount (if multi-currency) */}
                {isMultiCurrency && (
                    <div className="flex justify-between text-blue-600">
                        <span>Paid Amount:</span>
                        <span>
                            {SUPPORTED_CURRENCIES[originalCurrency]?.flag} {displayAmount || formatCurrency(originalAmount, originalCurrency)}
                        </span>
                    </div>
                )}
                
                {/* Processed Amount */}
                <div className="flex justify-between">
                    <span>{isMultiCurrency ? 'Processed:' : 'Amount:'}</span>
                    <span>
                        {SUPPORTED_CURRENCIES[data.currency]?.flag} {formatCurrency(data.amount, data.currency)}
                    </span>
                </div>
                
                <div className="flex justify-between">
                    <span>Card:</span>
                    <span>{data.maskedCard}</span>
                </div>
                <div className="flex justify-between">
                    <span>Status:</span>
                    <span className={data.status === 'Approved' ? 'text-green-600' : 'text-red-600'}>
                        {data.status.toUpperCase()}
                    </span>
                </div>
                
                {/* Additional Iveri fields */}
                {data.authCode && (
                    <div className="flex justify-between text-xs">
                        <span>Auth Code:</span>
                        <span>{data.authCode}</span>
                    </div>
                )}
                {data.acquirerReference && (
                    <div className="flex justify-between text-xs">
                        <span>Acquirer Ref:</span>
                        <span>{data.acquirerReference}</span>
                    </div>
                )}
            </div>
            
            {/* Multi-currency conversion info */}
            {isMultiCurrency && (
                <div className="mb-4 p-2 bg-blue-50 border border-blue-200 rounded text-xs">
                    <div className="text-center text-blue-800 font-semibold mb-1">Currency Conversion</div>
                    <div className="flex justify-between">
                        <span>Exchange Rate:</span>
                        <span>1 {getCurrencySymbol(originalCurrency)} = {(data.amount / originalAmount).toFixed(4)} {getCurrencySymbol(data.currency)}</span>
                    </div>
                    <div className="text-center text-blue-600 mt-1">
                        Converted at time of transaction
                    </div>
                </div>
            )}
            
            {/* Transaction Type Info */}
            <div className="mb-4 text-xs text-gray-600">
                <div className="flex justify-between">
                    <span>Payment Method:</span>
                    <span>{data.paymentMethod || 'Card Not Present'}</span>
                </div>
                <div className="flex justify-between">
                    <span>Transaction Type:</span>
                    <span>{data.transactionType || 'Online Payment'}</span>
                </div>
                {isMultiCurrency && (
                    <div className="flex justify-between">
                        <span>Currency:</span>
                        <span>Multi-Currency Transaction</span>
                    </div>
                )}
            </div>
            
            <div className="text-center mt-8 text-xs text-gray-500">
                <p>{data.transactionType || 'Card Not Present Transaction'}</p>
                <p>Powered by iVeri Gateway</p>
                {data.securityFeatures?.httpsSecured && (
                    <p>🔒 SSL Secured Transaction</p>
                )}
            </div>
        </div>
    );
});

Receipt.displayName = 'Receipt';