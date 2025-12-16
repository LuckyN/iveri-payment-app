import React, { useState, useRef, useEffect } from 'react';
import { Lock, Shield, Eye, EyeOff, AlertCircle, CheckCircle, Settings, TestTube, Globe, AlertTriangle, User } from 'lucide-react';
// import { PIN_CONFIG, SecurityManager } from '../config/security';

interface PinLoginProps {
    onAuthenticated: (environment: 'Test' | 'Live', username?: string, pin?: string) => void;
}

export const PinLogin: React.FC<PinLoginProps> = ({ onAuthenticated }) => {
    const [loginMode, setLoginMode] = useState<'pin' | 'username'>('username');
    const [username, setUsername] = useState('');
    const [pin, setPin] = useState(['', '', '', '', '']);
    const [showPin, setShowPin] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const [selectedEnvironment, setSelectedEnvironment] = useState<'Test' | 'Live'>('Test');
    const [showEnvironmentWarning, setShowEnvironmentWarning] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const MAX_ATTEMPTS = 5;

    useEffect(() => {
        // Focus first input on mount
        inputRefs.current[0]?.focus();
    }, []);

    const handlePinChange = (index: number, value: string) => {
        // Only allow digits
        if (value && !/^\d$/.test(value)) return;

        const newPin = [...pin];
        newPin[index] = value;
        setPin(newPin);
        setError(null);

        // Auto-focus next input
        if (value && index < 4) {
            inputRefs.current[index + 1]?.focus();
        }

        // Auto-submit when all digits entered
        if (newPin.every(digit => digit !== '') && newPin.join('') !== pin.join('')) {
            setTimeout(() => handleSubmit(newPin.join('')), 100);
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !pin[index] && index > 0) {
            // Move to previous input on backspace
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === 'Enter') {
            handleSubmit(pin.join(''));
        }
    };

    const handleSubmit = async (pinValue?: string) => {
        const currentPin = pinValue || pin.join('');
        
        if (loginMode === 'username' && !username.trim()) {
            setError('Please enter a username');
            return;
        }
        
        if (currentPin.length !== 5) {
            setError('Please enter a 5-digit PIN');
            return;
        }

        setIsLoading(true);
        setError(null);

        // Simulate authentication delay
        await new Promise(resolve => setTimeout(resolve, 800));

        try {
            if (loginMode === 'username') {
                // Authenticate with username and PIN
                if (selectedEnvironment === 'Live') {
                    setShowEnvironmentWarning(true);
                    setIsLoading(false);
                    return;
                }
                onAuthenticated(selectedEnvironment, username.trim(), currentPin);
            } else {
                // Legacy PIN-only authentication (for backward compatibility)
                if (currentPin === '99999') {
                    if (selectedEnvironment === 'Live') {
                        setShowEnvironmentWarning(true);
                        setIsLoading(false);
                        return;
                    }
                    onAuthenticated(selectedEnvironment);
                } else {
                    throw new Error('Invalid PIN');
                }
            }
        } catch (err) {
            // Failed attempt
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            
            if (newAttempts >= MAX_ATTEMPTS) {
                setError(`Maximum attempts exceeded. Please contact administrator.`);
            } else {
                const errorMessage = err instanceof Error ? err.message : 'Authentication failed';
                setError(`${errorMessage}. ${MAX_ATTEMPTS - newAttempts} attempts remaining.`);
            }
            
            // Clear form
            setPin(['', '', '', '', '']);
            setUsername('');
            inputRefs.current[0]?.focus();
        }

        setIsLoading(false);
    };

    const clearPin = () => {
        setPin(['', '', '', '', '']);
        setError(null);
        inputRefs.current[0]?.focus();
    };

    const handleEnvironmentConfirm = () => {
        setShowEnvironmentWarning(false);
        if (loginMode === 'username') {
            onAuthenticated(selectedEnvironment, username.trim(), pin.join(''));
        } else {
            onAuthenticated(selectedEnvironment);
        }
    };

    const handleEnvironmentCancel = () => {
        setShowEnvironmentWarning(false);
        setSelectedEnvironment('Test');
    };

    const isBlocked = attempts >= MAX_ATTEMPTS;

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                        <Shield className="w-8 h-8 text-blue-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Secure Access</h1>
                    <p className="text-gray-600">Enter your PIN to access the payment portal</p>
                </div>

                {/* Environment Selection */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                        <Settings className="inline w-4 h-4 mr-1" />
                        Select Environment
                    </label>
                    
                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <button
                            type="button"
                            onClick={() => setSelectedEnvironment('Test')}
                            className={`p-3 rounded-lg border-2 transition ${
                                selectedEnvironment === 'Test'
                                    ? 'border-green-500 bg-green-50 text-green-800'
                                    : 'border-gray-200 hover:border-green-300 text-gray-700'
                            }`}
                            disabled={isLoading || isBlocked}
                        >
                            <div className="flex items-center justify-center mb-1">
                                <TestTube className="w-5 h-5 mr-2" />
                                <span className="font-medium">Test</span>
                            </div>
                            <div className="text-xs">Safe testing environment</div>
                        </button>
                        
                        <button
                            type="button"
                            onClick={() => setSelectedEnvironment('Live')}
                            className={`p-3 rounded-lg border-2 transition ${
                                selectedEnvironment === 'Live'
                                    ? 'border-red-500 bg-red-50 text-red-800'
                                    : 'border-gray-200 hover:border-red-300 text-gray-700'
                            }`}
                            disabled={isLoading || isBlocked}
                        >
                            <div className="flex items-center justify-center mb-1">
                                <Globe className="w-5 h-5 mr-2" />
                                <span className="font-medium">Live</span>
                            </div>
                            <div className="text-xs">Production environment</div>
                        </button>
                    </div>
                    
                    {selectedEnvironment === 'Live' && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                            <div className="flex items-start">
                                <AlertTriangle className="w-4 h-4 text-red-600 mr-2 mt-0.5" />
                                <div className="text-sm text-red-800">
                                    <div className="font-medium">Live Environment Selected</div>
                                    <div>Real money transactions will be processed</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Login Mode Toggle */}
                <div className="mb-6">
                    <div className="flex bg-gray-100 rounded-lg p-1">
                        <button
                            type="button"
                            onClick={() => setLoginMode('username')}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                                loginMode === 'username'
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Username + PIN
                        </button>
                        <button
                            type="button"
                            onClick={() => setLoginMode('pin')}
                            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                                loginMode === 'pin'
                                    ? 'bg-white text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            PIN Only
                        </button>
                    </div>
                </div>

                {/* Username Input (if username mode) */}
                {loginMode === 'username' && (
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2 text-center">
                            <User className="inline w-4 h-4 mr-1" />
                            Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter your username"
                            disabled={isLoading || isBlocked}
                            autoComplete="username"
                        />
                    </div>
                )}

                {/* PIN Input */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
                        <Lock className="inline w-4 h-4 mr-1" />
                        5-Digit PIN Code
                    </label>
                    
                    <div className="flex justify-center space-x-3 mb-4">
                        {pin.map((digit, index) => (
                            <input
                                key={index}
                                ref={el => inputRefs.current[index] = el}
                                type={showPin ? 'text' : 'password'}
                                value={digit}
                                onChange={(e) => handlePinChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                className={`w-12 h-12 text-center text-xl font-bold border-2 rounded-lg outline-none transition-all ${
                                    error 
                                        ? 'border-red-300 bg-red-50' 
                                        : digit 
                                        ? 'border-blue-500 bg-blue-50' 
                                        : 'border-gray-300 hover:border-gray-400 focus:border-blue-500'
                                }`}
                                maxLength={1}
                                disabled={isLoading || isBlocked}
                                autoComplete="off"
                            />
                        ))}
                    </div>

                    {/* Show/Hide PIN Toggle */}
                    <div className="flex justify-center mb-4">
                        <button
                            type="button"
                            onClick={() => setShowPin(!showPin)}
                            className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition"
                            disabled={isLoading || isBlocked}
                        >
                            {showPin ? (
                                <>
                                    <EyeOff className="w-4 h-4 mr-1" />
                                    Hide PIN
                                </>
                            ) : (
                                <>
                                    <Eye className="w-4 h-4 mr-1" />
                                    Show PIN
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className={`mb-4 p-3 rounded-lg flex items-start ${
                        isBlocked 
                            ? 'bg-red-100 border border-red-200' 
                            : 'bg-yellow-100 border border-yellow-200'
                    }`}>
                        <AlertCircle className={`w-5 h-5 mr-2 mt-0.5 ${
                            isBlocked ? 'text-red-600' : 'text-yellow-600'
                        }`} />
                        <div className={`text-sm ${
                            isBlocked ? 'text-red-800' : 'text-yellow-800'
                        }`}>
                            {error}
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                    <button
                        onClick={() => handleSubmit()}
                        disabled={pin.some(digit => digit === '') || isLoading || isBlocked}
                        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                    >
                        {isLoading ? (
                            <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                Authenticating...
                            </>
                        ) : (
                            <>
                                <Lock className="w-4 h-4 mr-2" />
                                Access Portal
                            </>
                        )}
                    </button>

                    <button
                        onClick={clearPin}
                        disabled={isLoading || isBlocked}
                        className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition disabled:bg-gray-50 disabled:cursor-not-allowed"
                    >
                        Clear PIN
                    </button>
                </div>

                {/* Attempts Counter */}
                <div className="mt-6 text-center">
                    <div className="flex items-center justify-center text-sm text-gray-500">
                        <div className="flex space-x-1 mr-2">
                            {Array.from({ length: MAX_ATTEMPTS }).map((_, index) => (
                                <div
                                    key={index}
                                    className={`w-2 h-2 rounded-full ${
                                        index < attempts ? 'bg-red-400' : 'bg-gray-300'
                                    }`}
                                />
                            ))}
                        </div>
                        <span>
                            {attempts > 0 ? `${attempts}/${MAX_ATTEMPTS} attempts used` : 'Enter PIN to continue'}
                        </span>
                    </div>
                </div>

                {/* Security Notice */}
                <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-3">
                    <div className="flex items-start">
                        <CheckCircle className="w-4 h-4 text-green-600 mr-2 mt-0.5" />
                        <div className="text-xs text-gray-600">
                            <div className="font-medium mb-1">Security Features:</div>
                            <ul className="space-y-1">
                                <li>• PIN required for access</li>
                                <li>• Maximum 5 attempts allowed</li>
                                <li>• Secure payment processing</li>
                                <li>• SSL encrypted connection</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Development Note */}
                {process.env.NODE_ENV === 'development' && (
                    <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="flex items-start">
                            <AlertCircle className="w-4 h-4 text-blue-600 mr-2 mt-0.5" />
                            <div className="text-xs text-blue-800">
                                <div className="font-medium mb-1">Development Mode:</div>
                                <div>Default PIN: <span className="font-mono bg-blue-100 px-1 rounded">99999</span></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Live Environment Confirmation Modal */}
            {showEnvironmentWarning && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <div className="flex items-center space-x-3 mb-4">
                            <AlertTriangle className="w-8 h-8 text-red-500" />
                            <h3 className="text-lg font-semibold text-gray-800">
                                Confirm Live Environment Access
                            </h3>
                        </div>

                        <div className="mb-6">
                            <p className="text-gray-600 mb-3">
                                You are about to access the <strong>Live Environment</strong>. 
                                This means:
                            </p>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                                <li>All transactions will process <strong>real money</strong></li>
                                <li>Test cards will not work</li>
                                <li>Only use real, authorized payment cards</li>
                                <li>All charges will be actual charges</li>
                            </ul>
                        </div>

                        <div className="bg-red-50 border border-red-200 rounded p-3 mb-6">
                            <div className="flex items-start space-x-2">
                                <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
                                <div className="text-sm text-red-800">
                                    <div className="font-medium">Warning:</div>
                                    <div>Make sure you are authorized to process live transactions.</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex space-x-3">
                            <button
                                onClick={handleEnvironmentCancel}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition"
                            >
                                Use Test Instead
                            </button>
                            <button
                                onClick={handleEnvironmentConfirm}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                            >
                                Proceed to Live
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};