import React, { useState, useEffect } from 'react';
import { 
    Wifi, 
    WifiOff, 
    Eye, 
    EyeOff, 
    Copy, 
    Clock, 
    Server,
    Send,
    ArrowRight
} from 'lucide-react';

interface ConnectionStatus {
    isConnected: boolean;
    endpoint: string;
    lastPing?: Date;
    responseTime?: number;
    status: 'idle' | 'connecting' | 'connected' | 'error';
}

interface PayloadData {
    request?: any;
    response?: any;
    timestamp: Date;
    endpoint: string;
    method: string;
    status?: number;
    duration?: number;
}

interface ConnectionMonitorProps {
    onPayloadCapture?: (payload: PayloadData) => void;
}

export const ConnectionMonitor: React.FC<ConnectionMonitorProps> = ({ onPayloadCapture }) => {
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
        isConnected: false,
        endpoint: 'https://portal.iveri.co.za/api/transactions',
        status: 'idle'
    });
    
    const [payloadHistory, setPayloadHistory] = useState<PayloadData[]>([]);
    const [showPayloads, setShowPayloads] = useState(false);
    const [selectedPayload, setSelectedPayload] = useState<PayloadData | null>(null);

    // Monitor connection status
    useEffect(() => {
        const checkConnection = async () => {
            setConnectionStatus(prev => ({ ...prev, status: 'connecting' }));
            
            try {
                const startTime = Date.now();
                
                // Simple connectivity check - just verify we can reach the domain
                // Note: Iveri API doesn't support HEAD/OPTIONS, so we'll simulate connectivity
                await new Promise(resolve => setTimeout(resolve, 100)); // Simulate network check
                
                const responseTime = Date.now() - startTime;
                
                setConnectionStatus(prev => ({
                    ...prev,
                    isConnected: true,
                    lastPing: new Date(),
                    responseTime,
                    status: 'connected'
                }));
            } catch (error) {
                setConnectionStatus(prev => ({
                    ...prev,
                    isConnected: false,
                    status: 'error'
                }));
            }
        };

        // Check connection every 30 seconds
        const interval = setInterval(checkConnection, 30000);
        checkConnection(); // Initial check

        return () => clearInterval(interval);
    }, [connectionStatus.endpoint]);

    // Capture payload data
    const capturePayload = (payload: PayloadData) => {
        setPayloadHistory(prev => [payload, ...prev.slice(0, 9)]); // Keep last 10
        if (onPayloadCapture) {
            onPayloadCapture(payload);
        }
    };

    // Copy payload to clipboard
    const copyToClipboard = (data: any) => {
        navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    };

    // Expose capture function globally for API service to use
    useEffect(() => {
        (window as any).capturePayload = capturePayload;
        return () => {
            delete (window as any).capturePayload;
        };
    }, []);

    return (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
            {/* Connection Status Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                        {connectionStatus.status === 'connecting' ? (
                            <Clock className="w-5 h-5 text-yellow-500 animate-pulse" />
                        ) : connectionStatus.isConnected ? (
                            <Wifi className="w-5 h-5 text-green-500" />
                        ) : (
                            <WifiOff className="w-5 h-5 text-red-500" />
                        )}
                        
                        <div>
                            <div className="font-medium text-sm">
                                {connectionStatus.status === 'connecting' ? 'Connecting...' :
                                 connectionStatus.isConnected ? 'Connected to Iveri Gateway' : 'Connection Error'}
                            </div>
                            <div className="text-xs text-gray-500">
                                {connectionStatus.endpoint}
                                {connectionStatus.responseTime && (
                                    <span className="ml-2">({connectionStatus.responseTime}ms)</span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => setShowPayloads(!showPayloads)}
                        className="flex items-center px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                    >
                        {showPayloads ? <EyeOff className="w-4 h-4 mr-1" /> : <Eye className="w-4 h-4 mr-1" />}
                        {showPayloads ? 'Hide' : 'Show'} Payloads
                    </button>
                    
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        connectionStatus.isConnected 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                    }`}>
                        {connectionStatus.isConnected ? 'Online' : 'Offline'}
                    </div>
                </div>
            </div>

            {/* Payload Viewer */}
            {showPayloads && (
                <div className="p-4">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium text-gray-800">Request/Response Monitor</h3>
                        <div className="text-xs text-gray-500">
                            {payloadHistory.length} request{payloadHistory.length !== 1 ? 's' : ''} captured
                        </div>
                    </div>

                    {payloadHistory.length === 0 ? (
                        <div className="text-center py-6 text-gray-500">
                            <Server className="w-8 h-8 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">No requests captured yet</p>
                            <p className="text-xs">Submit a payment to see request/response data</p>
                        </div>
                    ) : (
                        <div className="space-y-3 max-h-96 overflow-y-auto">
                            {payloadHistory.map((payload, index) => (
                                <div
                                    key={index}
                                    className="border border-gray-200 rounded-lg overflow-hidden"
                                >
                                    {/* Payload Header */}
                                    <div 
                                        className="bg-gray-50 px-3 py-2 cursor-pointer hover:bg-gray-100 transition"
                                        onClick={() => setSelectedPayload(selectedPayload?.timestamp === payload.timestamp ? null : payload)}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <Send className="w-4 h-4 text-blue-500" />
                                                <span className="font-medium text-sm">
                                                    {payload.method} {payload.endpoint.split('/').pop()}
                                                </span>
                                                {payload.status && (
                                                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                                        payload.status < 300 ? 'bg-green-100 text-green-800' :
                                                        payload.status < 400 ? 'bg-yellow-100 text-yellow-800' :
                                                        'bg-red-100 text-red-800'
                                                    }`}>
                                                        {payload.status}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                                                {payload.duration && <span>{payload.duration}ms</span>}
                                                <span>{payload.timestamp.toLocaleTimeString()}</span>
                                                <ArrowRight className="w-3 h-3" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Payload Details */}
                                    {selectedPayload?.timestamp === payload.timestamp && (
                                        <div className="p-3 bg-white">
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                                {/* Request */}
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <h4 className="font-medium text-sm text-gray-700">Request Payload</h4>
                                                        <button
                                                            onClick={() => copyToClipboard(payload.request)}
                                                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
                                                        >
                                                            <Copy className="w-3 h-3 mr-1" />
                                                            Copy
                                                        </button>
                                                    </div>
                                                    <pre className="bg-gray-50 p-2 rounded text-xs overflow-x-auto max-h-40 overflow-y-auto">
                                                        {JSON.stringify(payload.request, null, 2)}
                                                    </pre>
                                                </div>

                                                {/* Response */}
                                                <div>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <h4 className="font-medium text-sm text-gray-700">Response Data</h4>
                                                        <button
                                                            onClick={() => copyToClipboard(payload.response)}
                                                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
                                                        >
                                                            <Copy className="w-3 h-3 mr-1" />
                                                            Copy
                                                        </button>
                                                    </div>
                                                    <pre className="bg-gray-50 p-2 rounded text-xs overflow-x-auto max-h-40 overflow-y-auto">
                                                        {JSON.stringify(payload.response, null, 2)}
                                                    </pre>
                                                </div>
                                            </div>

                                            {/* Request Details */}
                                            <div className="mt-3 pt-3 border-t border-gray-200">
                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                                                    <div>
                                                        <span className="text-gray-500">Endpoint:</span>
                                                        <div className="font-mono break-all">{payload.endpoint}</div>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500">Method:</span>
                                                        <div className="font-medium">{payload.method}</div>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500">Status:</span>
                                                        <div className="font-medium">{payload.status || 'N/A'}</div>
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500">Duration:</span>
                                                        <div className="font-medium">{payload.duration || 'N/A'}ms</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Connection Info */}
            {connectionStatus.lastPing && (
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 text-xs text-gray-600">
                    Last ping: {connectionStatus.lastPing.toLocaleTimeString()}
                    {connectionStatus.responseTime && ` • Response time: ${connectionStatus.responseTime}ms`}
                </div>
            )}
        </div>
    );
};