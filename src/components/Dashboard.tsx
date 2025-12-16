import React, { useState, useEffect } from 'react';
import {
    CreditCard,
    TrendingUp,
    Activity,
    Users,
    DollarSign,
    CheckCircle,
    XCircle,
    Clock,
    TestTube,
    Globe,
    BarChart3,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';
import { transactionLogger, TransactionLogEntry } from '../services/transactionLogger';
import { User as UserType } from '../services/userManager';

interface DashboardProps {
    currentUser: UserType;
    onNavigate: (view: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ currentUser, onNavigate }) => {
    const [stats, setStats] = useState<any>(null);
    const [recentTransactions, setRecentTransactions] = useState<TransactionLogEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, [currentUser]);

    const loadDashboardData = () => {
        setIsLoading(true);
        
        // Load statistics
        const statsData = transactionLogger.getTransactionStats(
            currentUser.role === 'admin' ? undefined : currentUser.id
        );
        setStats(statsData);
        setStats(statsData);

        // Load recent transactions
        const recentTxns: TransactionLogEntry[] = transactionLogger.getTransactionLogs({
            limit: 10,
            ...(currentUser.role !== 'admin' && { userId: currentUser.id })
        });
        setRecentTransactions(recentTxns);

        setIsLoading(false);
    };

    const formatCurrency = (amount: number, currency: string = 'USD') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    };

    const getSuccessRate = () => {
        if (!stats || stats.total === 0) return 0;
        return Math.round((stats.successful / stats.total) * 100);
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
                return <Activity className="w-4 h-4 text-gray-500" />;
        }
    };

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto p-4">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-4 space-y-6">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold mb-2">
                            Welcome back, {currentUser.username}!
                        </h1>
                        <p className="text-blue-100">
                            Here's your payment processing overview for today
                        </p>
                    </div>
                    
                    <div className="mt-4 sm:mt-0 flex items-center space-x-2">
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                            currentUser.preferences.defaultEnvironment === 'Test'
                                ? 'bg-green-500 bg-opacity-20 text-green-100'
                                : 'bg-red-500 bg-opacity-20 text-red-100'
                        }`}>
                            {currentUser.preferences.defaultEnvironment} Mode
                        </div>
                        <div className="text-sm text-blue-100">
                            {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-2xl font-bold text-gray-800">
                                {stats?.total || 0}
                            </div>
                            <div className="text-sm text-gray-600">Total Transactions</div>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-full">
                            <CreditCard className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
                        <span className="text-green-600">+12% from last week</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-2xl font-bold text-gray-800">
                                {formatCurrency(stats?.totalAmount || 0)}
                            </div>
                            <div className="text-sm text-gray-600">Total Volume</div>
                        </div>
                        <div className="p-3 bg-green-100 rounded-full">
                            <DollarSign className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
                        <span className="text-green-600">+8% from last week</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-2xl font-bold text-gray-800">
                                {getSuccessRate()}%
                            </div>
                            <div className="text-sm text-gray-600">Success Rate</div>
                        </div>
                        <div className="p-3 bg-purple-100 rounded-full">
                            <TrendingUp className="w-6 h-6 text-purple-600" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
                        <span className="text-green-600">+2% from last week</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-2xl font-bold text-gray-800">
                                {formatCurrency(stats?.averageAmount || 0)}
                            </div>
                            <div className="text-sm text-gray-600">Average Transaction</div>
                        </div>
                        <div className="p-3 bg-orange-100 rounded-full">
                            <BarChart3 className="w-6 h-6 text-orange-600" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm">
                        <ArrowDownRight className="w-4 h-4 text-red-500 mr-1" />
                        <span className="text-red-600">-3% from last week</span>
                    </div>
                </div>
            </div>

            {/* Environment Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Environment Breakdown</h3>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                                <TestTube className="w-5 h-5 text-green-600" />
                                <div>
                                    <div className="font-medium text-green-800">Test Environment</div>
                                    <div className="text-sm text-green-600">Safe testing transactions</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold text-green-800">
                                    {stats?.byEnvironment?.Test || 0}
                                </div>
                                <div className="text-sm text-green-600">transactions</div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                            <div className="flex items-center space-x-3">
                                <Globe className="w-5 h-5 text-red-600" />
                                <div>
                                    <div className="font-medium text-red-800">Live Environment</div>
                                    <div className="text-sm text-red-600">Real money transactions</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold text-red-800">
                                    {stats?.byEnvironment?.Live || 0}
                                </div>
                                <div className="text-sm text-red-600">transactions</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Transaction Status</h3>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <CheckCircle className="w-5 h-5 text-green-500" />
                                <span className="text-gray-700">Successful</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="font-medium text-gray-800">{stats?.successful || 0}</span>
                                <div className="w-20 bg-gray-200 rounded-full h-2">
                                    <div 
                                        className="bg-green-500 h-2 rounded-full" 
                                        style={{ width: `${stats?.total ? (stats.successful / stats.total) * 100 : 0}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <XCircle className="w-5 h-5 text-red-500" />
                                <span className="text-gray-700">Failed</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="font-medium text-gray-800">{stats?.failed || 0}</span>
                                <div className="w-20 bg-gray-200 rounded-full h-2">
                                    <div 
                                        className="bg-red-500 h-2 rounded-full" 
                                        style={{ width: `${stats?.total ? (stats.failed / stats.total) * 100 : 0}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <Clock className="w-5 h-5 text-yellow-500" />
                                <span className="text-gray-700">Pending</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="font-medium text-gray-800">{stats?.pending || 0}</span>
                                <div className="w-20 bg-gray-200 rounded-full h-2">
                                    <div 
                                        className="bg-yellow-500 h-2 rounded-full" 
                                        style={{ width: `${stats?.total ? (stats.pending / stats.total) * 100 : 0}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button
                        onClick={() => onNavigate('payment')}
                        className="flex items-center space-x-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                        <CreditCard className="w-6 h-6 text-blue-600" />
                        <div className="text-left">
                            <div className="font-medium text-blue-800">Process Payment</div>
                            <div className="text-sm text-blue-600">Accept card payments</div>
                        </div>
                    </button>

                    <button
                        onClick={() => onNavigate('testing')}
                        className="flex items-center space-x-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                    >
                        <TestTube className="w-6 h-6 text-purple-600" />
                        <div className="text-left">
                            <div className="font-medium text-purple-800">Test Gateway</div>
                            <div className="text-sm text-purple-600">Run test transactions</div>
                        </div>
                    </button>

                    <button
                        onClick={() => onNavigate('logs')}
                        className="flex items-center space-x-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                    >
                        <Activity className="w-6 h-6 text-green-600" />
                        <div className="text-left">
                            <div className="font-medium text-green-800">View Logs</div>
                            <div className="text-sm text-green-600">Transaction history</div>
                        </div>
                    </button>

                    <button
                        onClick={() => onNavigate('settings')}
                        className="flex items-center space-x-3 p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
                    >
                        <Users className="w-6 h-6 text-orange-600" />
                        <div className="text-left">
                            <div className="font-medium text-orange-800">Settings</div>
                            <div className="text-sm text-orange-600">Account & preferences</div>
                        </div>
                    </button>
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Recent Transactions</h3>
                    <button
                        onClick={() => onNavigate('logs')}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                        View All
                    </button>
                </div>

                {recentTransactions.length === 0 ? (
                    <div className="text-center py-8">
                        <Activity className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-gray-500">No recent transactions</p>
                        <button
                            onClick={() => onNavigate('payment')}
                            className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
                        >
                            Process your first payment
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {recentTransactions.slice(0, 5).map((transaction) => (
                            <div key={transaction.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
                                <div className="flex items-center space-x-3">
                                    {getStatusIcon(transaction.status)}
                                    <div>
                                        <div className="font-medium text-gray-800">
                                            {formatCurrency(transaction.amount, transaction.currency)}
                                        </div>
                                        <div className="text-sm text-gray-500">
                                            {transaction.merchantReference || transaction.transactionId || 'No reference'}
                                        </div>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <div className="text-sm text-gray-800">
                                        {transaction.timestamp.toLocaleTimeString()}
                                    </div>
                                    <div className={`text-xs px-2 py-0.5 rounded-full ${
                                        transaction.environment === 'Test' 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {transaction.environment}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};