import React, { useState, useEffect } from 'react';
import {
    Activity,
    Download,
    Search,
    CheckCircle,
    XCircle,
    Clock,
    AlertTriangle,
    Eye,
    RefreshCw,
    BarChart3,
    CreditCard,
    TestTube,
    Globe,
    User
} from 'lucide-react';
import { transactionLogger, TransactionLogEntry, ActivityLogEntry } from '../services/transactionLogger';
import { User as UserType } from '../services/userManager';

interface TransactionLogsProps {
    currentUser: UserType;
}

export const TransactionLogs: React.FC<TransactionLogsProps> = ({ currentUser }) => {
    const [activeTab, setActiveTab] = useState<'transactions' | 'activities' | 'stats'>('transactions');
    const [transactionLogs, setTransactionLogs] = useState<TransactionLogEntry[]>([]);
    const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);
    const [selectedLog, setSelectedLog] = useState<TransactionLogEntry | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Filters
    const [filters, setFilters] = useState({
        search: '',
        type: '',
        status: '',
        environment: '',
        dateFrom: '',
        dateTo: '',
        limit: 50
    });

    // Stats
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        // loadLogs(); // Commented out for now
        loadStats();
    }, [filters]);

    const loadLogs = () => {
        setIsLoading(true);
        
        // Build filter object
        const filterObj: any = {
            limit: filters.limit
        };

        if (filters.type) filterObj.type = filters.type;
        if (filters.status) filterObj.status = filters.status;
        if (filters.environment) filterObj.environment = filters.environment;
        if (filters.dateFrom) filterObj.dateFrom = new Date(filters.dateFrom);
        if (filters.dateTo) filterObj.dateTo = new Date(filters.dateTo);

        // Load transaction logs
        let txnLogs: TransactionLogEntry[] = transactionLogger.getTransactionLogs(filterObj);
        
        // Apply search filter
        if (filters.search) {
            const searchTerm = filters.search.toLowerCase();
            txnLogs = txnLogs.filter(log => 
                log.merchantReference?.toLowerCase().includes(searchTerm) ||
                log.transactionId?.toLowerCase().includes(searchTerm) ||
                log.cardNumber.toLowerCase().includes(searchTerm) ||
                log.username.toLowerCase().includes(searchTerm)
            );
        }

        setTransactionLogs(txnLogs);

        // Load activity logs
        const actLogs: ActivityLogEntry[] = transactionLogger.getActivityLogs({
            limit: filters.limit,
            dateFrom: filterObj.dateFrom,
            dateTo: filterObj.dateTo
        });
        setActivityLogs(actLogs);

        setIsLoading(false);
    };

    const loadStats = () => {
        const statsData = transactionLogger.getTransactionStats(
            currentUser.role === 'admin' ? undefined : currentUser.id
        );
        setStats(statsData);
    };

    const handleExport = () => {
        const exportData = transactionLogger.exportLogs();
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `iveri-logs-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'success':
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 'failed':
                return <XCircle className="w-4 h-4 text-red-500" />;
            case 'pending':
                return <Clock className="w-4 h-4 text-yellow-500" />;
            default:
                return <AlertTriangle className="w-4 h-4 text-gray-500" />;
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'payment':
                return <CreditCard className="w-4 h-4 text-blue-500" />;
            case 'test':
                return <TestTube className="w-4 h-4 text-purple-500" />;
            default:
                return <Activity className="w-4 h-4 text-gray-500" />;
        }
    };

    const formatCurrency = (amount: number, currency: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    };

    const tabs = [
        { id: 'transactions', label: 'Transactions', icon: <CreditCard className="w-4 h-4" /> },
        { id: 'activities', label: 'Activities', icon: <Activity className="w-4 h-4" /> },
        { id: 'stats', label: 'Statistics', icon: <BarChart3 className="w-4 h-4" /> }
    ];

    return (
        <div className="max-w-7xl mx-auto p-4 space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Transaction Logs</h1>
                        <p className="text-gray-600">Monitor and analyze payment transactions and system activities</p>
                    </div>
                    
                    <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                        <button
                            onClick={loadLogs}
                            disabled={isLoading}
                            className="flex items-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                        >
                            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                            <span>Refresh</span>
                        </button>
                        
                        <button
                            onClick={handleExport}
                            className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            <span>Export</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="border-b border-gray-200">
                    <nav className="flex space-x-8 px-6">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === tab.id
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                {tab.icon}
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-6">
                    {/* Transactions Tab */}
                    {activeTab === 'transactions' && (
                        <div className="space-y-6">
                            {/* Filters */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Search
                                        </label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                                            <input
                                                type="text"
                                                value={filters.search}
                                                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                                placeholder="Transaction ID, Reference..."
                                                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Type
                                        </label>
                                        <select
                                            value={filters.type}
                                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="">All Types</option>
                                            <option value="payment">Payment</option>
                                            <option value="test">Test</option>
                                            <option value="refund">Refund</option>
                                            <option value="void">Void</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Status
                                        </label>
                                        <select
                                            value={filters.status}
                                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="">All Status</option>
                                            <option value="success">Success</option>
                                            <option value="failed">Failed</option>
                                            <option value="pending">Pending</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Environment
                                        </label>
                                        <select
                                            value={filters.environment}
                                            onChange={(e) => setFilters({ ...filters, environment: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="">All Environments</option>
                                            <option value="Test">Test</option>
                                            <option value="Live">Live</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Date From
                                        </label>
                                        <input
                                            type="date"
                                            value={filters.dateFrom}
                                            onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Date To
                                        </label>
                                        <input
                                            type="date"
                                            value={filters.dateTo}
                                            onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Limit
                                        </label>
                                        <select
                                            value={filters.limit}
                                            onChange={(e) => setFilters({ ...filters, limit: parseInt(e.target.value) })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value={25}>25 records</option>
                                            <option value={50}>50 records</option>
                                            <option value={100}>100 records</option>
                                            <option value={200}>200 records</option>
                                        </select>
                                    </div>

                                    <div className="flex items-end">
                                        <button
                                            onClick={() => setFilters({
                                                search: '',
                                                type: '',
                                                status: '',
                                                environment: '',
                                                dateFrom: '',
                                                dateTo: '',
                                                limit: 50
                                            })}
                                            className="w-full px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                                        >
                                            Clear Filters
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Transaction List */}
                            <div className="space-y-3">
                                {isLoading ? (
                                    <div className="text-center py-8">
                                        <RefreshCw className="w-8 h-8 mx-auto mb-2 animate-spin text-blue-500" />
                                        <p className="text-gray-500">Loading transactions...</p>
                                    </div>
                                ) : transactionLogs.length === 0 ? (
                                    <div className="text-center py-8">
                                        <Activity className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                        <p className="text-gray-500">No transactions found</p>
                                    </div>
                                ) : (
                                    transactionLogs.map((log) => (
                                        <div
                                            key={log.id}
                                            className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                                            onClick={() => setSelectedLog(log)}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-3">
                                                    {getStatusIcon(log.status)}
                                                    {getTypeIcon(log.type)}
                                                    
                                                    <div>
                                                        <div className="font-medium text-gray-800">
                                                            {formatCurrency(log.amount, log.currency)}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {log.merchantReference || log.transactionId || 'No reference'}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="text-right">
                                                    <div className="text-sm text-gray-800">
                                                        {log.timestamp.toLocaleString()}
                                                    </div>
                                                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                                                        <span>{log.username}</span>
                                                        <span>•</span>
                                                        <span className={`px-2 py-0.5 rounded-full ${
                                                            log.environment === 'Test' 
                                                                ? 'bg-green-100 text-green-800' 
                                                                : 'bg-red-100 text-red-800'
                                                        }`}>
                                                            {log.environment}
                                                        </span>
                                                        <Eye className="w-3 h-3" />
                                                    </div>
                                                </div>
                                            </div>

                                            {log.cardNumber && (
                                                <div className="mt-2 text-sm text-gray-600">
                                                    Card: {log.cardNumber}
                                                </div>
                                            )}

                                            {log.errorMessage && (
                                                <div className="mt-2 text-sm text-red-600">
                                                    Error: {log.errorMessage}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* Activities Tab */}
                    {activeTab === 'activities' && (
                        <div className="space-y-4">
                            {activityLogs.length === 0 ? (
                                <div className="text-center py-8">
                                    <Activity className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                    <p className="text-gray-500">No activities found</p>
                                </div>
                            ) : (
                                activityLogs.map((log) => (
                                    <div key={log.id} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start space-x-3">
                                                <div className={`p-2 rounded-full ${
                                                    log.severity === 'error' ? 'bg-red-100' :
                                                    log.severity === 'warning' ? 'bg-yellow-100' :
                                                    'bg-blue-100'
                                                }`}>
                                                    <Activity className={`w-4 h-4 ${
                                                        log.severity === 'error' ? 'text-red-600' :
                                                        log.severity === 'warning' ? 'text-yellow-600' :
                                                        'text-blue-600'
                                                    }`} />
                                                </div>
                                                
                                                <div>
                                                    <div className="font-medium text-gray-800">{log.action}</div>
                                                    <div className="text-sm text-gray-600 mt-1">{log.details}</div>
                                                    <div className="flex items-center space-x-2 text-xs text-gray-500 mt-2">
                                                        <User className="w-3 h-3" />
                                                        <span>{log.username}</span>
                                                        <span>•</span>
                                                        <span>{log.category}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            <div className="text-sm text-gray-500">
                                                {log.timestamp.toLocaleString()}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* Statistics Tab */}
                    {activeTab === 'stats' && stats && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                                            <div className="text-sm text-blue-800">Total Transactions</div>
                                        </div>
                                        <CreditCard className="w-8 h-8 text-blue-500" />
                                    </div>
                                </div>

                                <div className="bg-green-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-green-600">{stats.successful}</div>
                                            <div className="text-sm text-green-800">Successful</div>
                                        </div>
                                        <CheckCircle className="w-8 h-8 text-green-500" />
                                    </div>
                                </div>

                                <div className="bg-red-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
                                            <div className="text-sm text-red-800">Failed</div>
                                        </div>
                                        <XCircle className="w-8 h-8 text-red-500" />
                                    </div>
                                </div>

                                <div className="bg-purple-50 rounded-lg p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-purple-600">
                                                {formatCurrency(stats.totalAmount, 'USD')}
                                            </div>
                                            <div className="text-sm text-purple-800">Total Volume</div>
                                        </div>
                                        <BarChart3 className="w-8 h-8 text-purple-500" />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-white border border-gray-200 rounded-lg p-4">
                                    <h3 className="font-medium text-gray-800 mb-4">By Environment</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <TestTube className="w-4 h-4 text-green-500" />
                                                <span>Test</span>
                                            </div>
                                            <span className="font-medium">{stats.byEnvironment.Test}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <Globe className="w-4 h-4 text-red-500" />
                                                <span>Live</span>
                                            </div>
                                            <span className="font-medium">{stats.byEnvironment.Live}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white border border-gray-200 rounded-lg p-4">
                                    <h3 className="font-medium text-gray-800 mb-4">By Type</h3>
                                    <div className="space-y-3">
                                        {Object.entries(stats.byType).map(([type, count]) => (
                                            <div key={type} className="flex items-center justify-between">
                                                <div className="flex items-center space-x-2">
                                                    {getTypeIcon(type)}
                                                    <span className="capitalize">{type}</span>
                                                </div>
                                                <span className="font-medium">{count as number}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Transaction Detail Modal */}
            {selectedLog && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-800">Transaction Details</h3>
                                <button
                                    onClick={() => setSelectedLog(null)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Transaction ID</label>
                                        <div className="font-mono text-sm">{selectedLog.transactionId || 'N/A'}</div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Status</label>
                                        <div className="flex items-center space-x-2">
                                            {getStatusIcon(selectedLog.status)}
                                            <span className="capitalize">{selectedLog.status}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Amount</label>
                                        <div className="font-medium">{formatCurrency(selectedLog.amount, selectedLog.currency)}</div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Environment</label>
                                        <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
                                            selectedLog.environment === 'Test' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {selectedLog.environment}
                                        </div>
                                    </div>
                                </div>

                                {selectedLog.errorMessage && (
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                        <div className="font-medium text-red-800">Error Details</div>
                                        <div className="text-sm text-red-700 mt-1">{selectedLog.errorMessage}</div>
                                        {selectedLog.errorCode && (
                                            <div className="text-xs text-red-600 mt-1">Code: {selectedLog.errorCode}</div>
                                        )}
                                    </div>
                                )}

                                {selectedLog.deviceInfo && (
                                    <div className="bg-gray-50 rounded-lg p-3">
                                        <div className="font-medium text-gray-800 mb-2">Device Information</div>
                                        <div className="text-sm text-gray-600 space-y-1">
                                            <div>Platform: {selectedLog.deviceInfo.platform}</div>
                                            <div>User Agent: {selectedLog.deviceInfo.userAgent}</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};