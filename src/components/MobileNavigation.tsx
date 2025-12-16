import React, { useState } from 'react';
import {
    Menu,
    X,
    CreditCard,
    TestTube,
    Settings,
    LogOut,
    User,
    Activity,
    Globe,
    BarChart3,
    Home
} from 'lucide-react';

interface NavigationItem {
    id: string;
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    badge?: string;
    disabled?: boolean;
}

interface MobileNavigationProps {
    currentView: string;
    onNavigate: (view: string) => void;
    onLogout: () => void;
    currentEnvironment: 'Test' | 'Live';
    username: string;
    unreadLogs?: number;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
    currentView,
    onNavigate,
    onLogout,
    currentEnvironment,
    username,
    unreadLogs = 0
}) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const navigationItems: NavigationItem[] = [
        {
            id: 'dashboard',
            label: 'Dashboard',
            icon: <Home className="w-5 h-5" />,
            onClick: () => {
                onNavigate('dashboard');
                setIsMenuOpen(false);
            }
        },
        {
            id: 'payment',
            label: 'Payment',
            icon: <CreditCard className="w-5 h-5" />,
            onClick: () => {
                onNavigate('payment');
                setIsMenuOpen(false);
            }
        },
        {
            id: 'testing',
            label: 'Gateway Testing',
            icon: <TestTube className="w-5 h-5" />,
            onClick: () => {
                onNavigate('testing');
                setIsMenuOpen(false);
            }
        },
        {
            id: 'logs',
            label: 'Transaction Logs',
            icon: <Activity className="w-5 h-5" />,
            badge: unreadLogs > 0 ? unreadLogs.toString() : undefined,
            onClick: () => {
                onNavigate('logs');
                setIsMenuOpen(false);
            }
        },
        {
            id: 'reports',
            label: 'Reports',
            icon: <BarChart3 className="w-5 h-5" />,
            onClick: () => {
                onNavigate('reports');
                setIsMenuOpen(false);
            }
        },
        {
            id: 'settings',
            label: 'Settings',
            icon: <Settings className="w-5 h-5" />,
            onClick: () => {
                onNavigate('settings');
                setIsMenuOpen(false);
            }
        }
    ];

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const handleLogout = () => {
        setIsMenuOpen(false);
        onLogout();
    };

    return (
        <>
            {/* Mobile Header */}
            <div className="lg:hidden bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <button
                        onClick={toggleMenu}
                        className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label="Toggle menu"
                    >
                        <Menu className="w-6 h-6 text-gray-600" />
                    </button>
                    
                    <div>
                        <h1 className="text-lg font-bold text-gray-800">Novaglow Agency</h1>
                        <div className="flex items-center space-x-2 text-xs">
                            <span className="text-gray-500">{username}</span>
                            <div className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                                currentEnvironment === 'Test' 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-red-100 text-red-800'
                            }`}>
                                {currentEnvironment}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <div className={`p-2 rounded-full ${
                        currentEnvironment === 'Test' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                        {currentEnvironment === 'Test' ? (
                            <TestTube className="w-4 h-4 text-green-600" />
                        ) : (
                            <Globe className="w-4 h-4 text-red-600" />
                        )}
                    </div>
                </div>
            </div>

            {/* Desktop Sidebar */}
            <div className="hidden lg:flex lg:flex-col lg:w-64 lg:bg-gray-50 lg:border-r lg:border-gray-200 lg:min-h-screen">
                {/* Desktop Header */}
                <div className="p-6 border-b border-gray-200">
                    <h1 className="text-xl font-bold text-gray-800">Novaglow Agency</h1>
                    <div className="mt-2 flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-600">{username}</span>
                    </div>
                    <div className={`mt-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        currentEnvironment === 'Test' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                    }`}>
                        {currentEnvironment === 'Test' ? (
                            <TestTube className="w-3 h-3 mr-1" />
                        ) : (
                            <Globe className="w-3 h-3 mr-1" />
                        )}
                        {currentEnvironment} Mode
                    </div>
                </div>

                {/* Desktop Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                    {navigationItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={item.onClick}
                            disabled={item.disabled}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors ${
                                currentView === item.id
                                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                                    : 'text-gray-700 hover:bg-gray-100'
                            } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <div className="flex items-center space-x-3">
                                {item.icon}
                                <span className="font-medium">{item.label}</span>
                            </div>
                            {item.badge && (
                                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                                    {item.badge}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>

                {/* Desktop Logout */}
                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50" onClick={toggleMenu}>
                    <div 
                        className="fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-white shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Mobile Menu Header */}
                        <div className="flex items-center justify-between p-4 border-b border-gray-200">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">Menu</h2>
                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <User className="w-4 h-4" />
                                    <span>{username}</span>
                                </div>
                            </div>
                            <button
                                onClick={toggleMenu}
                                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                                <X className="w-6 h-6 text-gray-600" />
                            </button>
                        </div>

                        {/* Environment Status */}
                        <div className={`mx-4 mt-4 p-3 rounded-lg ${
                            currentEnvironment === 'Test' 
                                ? 'bg-green-50 border border-green-200' 
                                : 'bg-red-50 border border-red-200'
                        }`}>
                            <div className="flex items-center space-x-2">
                                {currentEnvironment === 'Test' ? (
                                    <TestTube className="w-4 h-4 text-green-600" />
                                ) : (
                                    <Globe className="w-4 h-4 text-red-600" />
                                )}
                                <span className={`font-medium text-sm ${
                                    currentEnvironment === 'Test' ? 'text-green-800' : 'text-red-800'
                                }`}>
                                    {currentEnvironment} Environment
                                </span>
                            </div>
                            <p className={`text-xs mt-1 ${
                                currentEnvironment === 'Test' ? 'text-green-700' : 'text-red-700'
                            }`}>
                                {currentEnvironment === 'Test' 
                                    ? 'Safe testing environment - No real charges'
                                    : 'LIVE environment - Real money transactions'
                                }
                            </p>
                        </div>

                        {/* Mobile Navigation Items */}
                        <nav className="flex-1 p-4 space-y-2">
                            {navigationItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={item.onClick}
                                    disabled={item.disabled}
                                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors ${
                                        currentView === item.id
                                            ? 'bg-blue-100 text-blue-700 border border-blue-200'
                                            : 'text-gray-700 hover:bg-gray-100'
                                    } ${item.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <div className="flex items-center space-x-3">
                                        {item.icon}
                                        <span className="font-medium">{item.label}</span>
                                    </div>
                                    {item.badge && (
                                        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                                            {item.badge}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </nav>

                        {/* Mobile Logout */}
                        <div className="p-4 border-t border-gray-200">
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                                <LogOut className="w-5 h-5" />
                                <span className="font-medium">Logout</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile Bottom Navigation (Alternative) */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-1 z-30">
                <div className="flex items-center justify-around">
                    {navigationItems.slice(0, 4).map((item) => (
                        <button
                            key={item.id}
                            onClick={item.onClick}
                            className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                                currentView === item.id
                                    ? 'text-blue-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <div className="relative">
                                {item.icon}
                                {item.badge && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full min-w-[16px] h-4 flex items-center justify-center">
                                        {item.badge}
                                    </span>
                                )}
                            </div>
                            <span className="text-xs mt-1 font-medium">{item.label.split(' ')[0]}</span>
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
};