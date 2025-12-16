import React, { useState } from 'react';
import { Settings, AlertTriangle, Shield, TestTube, Globe, Lock } from 'lucide-react';

interface EnvironmentConfig {
    mode: 'Test' | 'Live';
    applicationId: string;
    certificateId: string;
    description: string;
    warningLevel: 'safe' | 'caution' | 'danger';
}

interface EnvironmentSwitcherProps {
    currentMode: 'Test' | 'Live';
    onModeChange: (mode: 'Test' | 'Live') => void;
}

export const EnvironmentSwitcher: React.FC<EnvironmentSwitcherProps> = ({
    currentMode,
    onModeChange
}) => {
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [pendingMode, setPendingMode] = useState<'Test' | 'Live' | null>(null);

    const environments: Record<'Test' | 'Live', EnvironmentConfig> = {
        Test: {
            mode: 'Test',
            applicationId: '96bc06b2-3b2a-4e5e-9c9c-9d4aa777fc88',
            certificateId: 'a2120034-9ce1-467e-82e5-e42d349f61d5',
            description: 'Safe testing environment - No real charges',
            warningLevel: 'safe'
        },
        Live: {
            mode: 'Live',
            applicationId: 'f29bbd7d-6793-4e8c-bc11-009a03283237',
            certificateId: 'df09b961-8d62-4fde-a83c-855f9335f8cd',
            description: 'PRODUCTION environment - Real money transactions',
            warningLevel: 'danger'
        }
    };

    const handleModeSwitch = (newMode: 'Test' | 'Live') => {
        if (newMode === 'Live' && currentMode === 'Test') {
            // Show confirmation for switching to Live
            setPendingMode(newMode);
            setShowConfirmation(true);
        } else {
            // Direct switch for Test mode
            onModeChange(newMode);
        }
    };

    const confirmModeSwitch = () => {
        if (pendingMode) {
            onModeChange(pendingMode);
        }
        setShowConfirmation(false);
        setPendingMode(null);
    };

    const cancelModeSwitch = () => {
        setShowConfirmation(false);
        setPendingMode(null);
    };

    return (
        <>
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="p-4 border-b border-gray-200">
                    <div className="flex items-center space-x-2">
                        <Settings className="w-5 h-5 text-gray-600" />
                        <h3 className="font-medium text-gray-800">Environment Configuration</h3>
                    </div>
                </div>

                <div className="p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Test Environment */}
                        <div
                            className={`border-2 rounded-lg p-4 cursor-pointer transition ${
                                currentMode === 'Test'
                                    ? 'border-green-500 bg-green-50'
                                    : 'border-gray-200 hover:border-green-300'
                            }`}
                            onClick={() => handleModeSwitch('Test')}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center space-x-2">
                                    <TestTube className="w-5 h-5 text-green-600" />
                                    <span className="font-medium text-green-800">Test Environment</span>
                                </div>
                                {currentMode === 'Test' && (
                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                )}
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="text-green-700">
                                    {environments.Test.description}
                                </div>
                                <div className="space-y-1 text-xs text-gray-600">
                                    <div>App ID: {environments.Test.applicationId.substring(0, 8)}...</div>
                                    <div>Cert ID: {environments.Test.certificateId.substring(0, 8)}...</div>
                                </div>
                                <div className="flex items-center space-x-1 text-xs text-green-600">
                                    <Shield className="w-3 h-3" />
                                    <span>Safe for testing</span>
                                </div>
                            </div>
                        </div>

                        {/* Live Environment */}
                        <div
                            className={`border-2 rounded-lg p-4 cursor-pointer transition ${
                                currentMode === 'Live'
                                    ? 'border-red-500 bg-red-50'
                                    : 'border-gray-200 hover:border-red-300'
                            }`}
                            onClick={() => handleModeSwitch('Live')}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center space-x-2">
                                    <Globe className="w-5 h-5 text-red-600" />
                                    <span className="font-medium text-red-800">Live Environment</span>
                                </div>
                                {currentMode === 'Live' && (
                                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                )}
                            </div>

                            <div className="space-y-2 text-sm">
                                <div className="text-red-700">
                                    {environments.Live.description}
                                </div>
                                <div className="space-y-1 text-xs text-gray-600">
                                    <div>App ID: {environments.Live.applicationId.substring(0, 8)}...</div>
                                    <div>Cert ID: {environments.Live.certificateId.substring(0, 8)}...</div>
                                </div>
                                <div className="flex items-center space-x-1 text-xs text-red-600">
                                    <AlertTriangle className="w-3 h-3" />
                                    <span>Real money transactions</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Current Environment Status */}
                    <div className={`mt-4 p-3 rounded-lg ${
                        currentMode === 'Test' 
                            ? 'bg-green-100 border border-green-200' 
                            : 'bg-red-100 border border-red-200'
                    }`}>
                        <div className="flex items-center space-x-2">
                            {currentMode === 'Test' ? (
                                <TestTube className="w-4 h-4 text-green-600" />
                            ) : (
                                <Lock className="w-4 h-4 text-red-600" />
                            )}
                            <span className={`font-medium text-sm ${
                                currentMode === 'Test' ? 'text-green-800' : 'text-red-800'
                            }`}>
                                Currently in {currentMode} Mode
                            </span>
                        </div>
                        <div className={`text-xs mt-1 ${
                            currentMode === 'Test' ? 'text-green-700' : 'text-red-700'
                        }`}>
                            {environments[currentMode].description}
                        </div>
                    </div>

                    {/* Environment Details */}
                    <div className="mt-4 bg-gray-50 rounded-lg p-3">
                        <h4 className="font-medium text-sm text-gray-800 mb-2">Current Configuration</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div>
                                <span className="text-gray-500">Application ID:</span>
                                <div className="font-mono text-gray-800 break-all">
                                    {environments[currentMode].applicationId}
                                </div>
                            </div>
                            <div>
                                <span className="text-gray-500">Certificate ID:</span>
                                <div className="font-mono text-gray-800 break-all">
                                    {environments[currentMode].certificateId}
                                </div>
                            </div>
                            <div>
                                <span className="text-gray-500">Merchant Profile:</span>
                                <div className="font-mono text-gray-800">651621</div>
                            </div>
                            <div>
                                <span className="text-gray-500">Gateway URL:</span>
                                <div className="font-mono text-gray-800 break-all">
                                    https://portal.iveri.co.za/api/transactions
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            {showConfirmation && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <div className="flex items-center space-x-3 mb-4">
                            <AlertTriangle className="w-8 h-8 text-red-500" />
                            <h3 className="text-lg font-semibold text-gray-800">
                                Switch to Live Environment?
                            </h3>
                        </div>

                        <div className="mb-6">
                            <p className="text-gray-600 mb-3">
                                You are about to switch to the <strong>Live Environment</strong>. 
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
                                    <div>Make sure you are authorized to process live transactions and have completed all testing.</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex space-x-3">
                            <button
                                onClick={cancelModeSwitch}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmModeSwitch}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                            >
                                Switch to Live
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};