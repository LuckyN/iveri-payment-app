import React, { useState, useEffect, useRef } from 'react';
import { 
    Terminal, 
    Wifi, 
    WifiOff, 
    CheckCircle, 
    XCircle, 
    Clock, 
    Loader2,
    ArrowRight,
    EyeOff
} from 'lucide-react';

export interface ProcessingStep {
    id: string;
    timestamp: Date;
    status: 'pending' | 'success' | 'error' | 'info';
    message: string;
    details?: any;
    duration?: number;
}

interface ProcessingConsoleProps {
    isVisible: boolean;
    onToggle: () => void;
    steps: ProcessingStep[];
    isProcessing: boolean;
    title?: string;
}

export const ProcessingConsole: React.FC<ProcessingConsoleProps> = ({
    isVisible,
    onToggle,
    steps,
    isProcessing,
    title = "Processing Console"
}) => {
    const [autoScroll, setAutoScroll] = useState(true);
    const consoleRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when new steps are added
    useEffect(() => {
        if (autoScroll && consoleRef.current) {
            consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
        }
    }, [steps, autoScroll]);

    const getStepIcon = (status: ProcessingStep['status']) => {
        switch (status) {
            case 'pending':
                return <Clock className="w-4 h-4 text-yellow-500 animate-pulse" />;
            case 'success':
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            case 'error':
                return <XCircle className="w-4 h-4 text-red-500" />;
            case 'info':
                return <ArrowRight className="w-4 h-4 text-blue-500" />;
            default:
                return <Clock className="w-4 h-4 text-gray-500" />;
        }
    };

    const getStepColor = (status: ProcessingStep['status']) => {
        switch (status) {
            case 'pending':
                return 'text-yellow-600';
            case 'success':
                return 'text-green-600';
            case 'error':
                return 'text-red-600';
            case 'info':
                return 'text-blue-600';
            default:
                return 'text-gray-600';
        }
    };

    const formatTimestamp = (timestamp: Date) => {
        return timestamp.toLocaleTimeString('en-US', { 
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            // fractionalSecondDigits: 3 // Not supported in all browsers
        });
    };

    if (!isVisible) {
        return (
            <button
                onClick={onToggle}
                className="fixed bottom-4 right-4 bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-gray-700 transition z-40"
                title="Show Processing Console"
            >
                <Terminal className="w-5 h-5" />
            </button>
        );
    }

    return (
        <div className="fixed bottom-4 right-4 w-96 max-w-[90vw] bg-gray-900 text-white rounded-lg shadow-2xl z-40 border border-gray-700">
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-gray-700">
                <div className="flex items-center space-x-2">
                    <Terminal className="w-4 h-4 text-green-400" />
                    <span className="font-medium text-sm">{title}</span>
                    {isProcessing && (
                        <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                    )}
                </div>
                
                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => setAutoScroll(!autoScroll)}
                        className={`p-1 rounded text-xs ${
                            autoScroll ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
                        }`}
                        title={autoScroll ? 'Disable auto-scroll' : 'Enable auto-scroll'}
                    >
                        {autoScroll ? 'Auto' : 'Manual'}
                    </button>
                    
                    <button
                        onClick={onToggle}
                        className="text-gray-400 hover:text-white transition"
                        title="Hide Console"
                    >
                        <EyeOff className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Console Content */}
            <div 
                ref={consoleRef}
                className="h-64 overflow-y-auto p-3 space-y-2 font-mono text-xs bg-gray-900"
                onScroll={(e) => {
                    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
                    const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10;
                    setAutoScroll(isAtBottom);
                }}
            >
                {steps.length === 0 ? (
                    <div className="text-gray-500 text-center py-8">
                        <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>Console ready. Waiting for activity...</p>
                    </div>
                ) : (
                    steps.map((step) => (
                        <div key={step.id} className="flex items-start space-x-2 group">
                            <div className="flex-shrink-0 mt-0.5">
                                {getStepIcon(step.status)}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2">
                                    <span className="text-gray-400 text-xs">
                                        {formatTimestamp(step.timestamp)}
                                    </span>
                                    {step.duration && (
                                        <span className="text-gray-500 text-xs">
                                            ({step.duration}ms)
                                        </span>
                                    )}
                                </div>
                                
                                <div className={`${getStepColor(step.status)} break-words`}>
                                    {step.message}
                                </div>
                                
                                {step.details && (
                                    <details className="mt-1 text-gray-400">
                                        <summary className="cursor-pointer text-xs hover:text-gray-300">
                                            Details
                                        </summary>
                                        <pre className="mt-1 text-xs bg-gray-800 p-2 rounded overflow-x-auto">
                                            {typeof step.details === 'string' 
                                                ? step.details 
                                                : JSON.stringify(step.details, null, 2)
                                            }
                                        </pre>
                                    </details>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Status Bar */}
            <div className="flex items-center justify-between p-2 border-t border-gray-700 bg-gray-800 text-xs">
                <div className="flex items-center space-x-2">
                    {isProcessing ? (
                        <>
                            <Wifi className="w-3 h-3 text-green-400" />
                            <span className="text-green-400">Processing...</span>
                        </>
                    ) : (
                        <>
                            <WifiOff className="w-3 h-3 text-gray-500" />
                            <span className="text-gray-500">Idle</span>
                        </>
                    )}
                </div>
                
                <div className="text-gray-500">
                    {steps.length} event{steps.length !== 1 ? 's' : ''}
                </div>
            </div>
        </div>
    );
};

// Hook for managing processing steps
export const useProcessingConsole = () => {
    const [steps, setSteps] = useState<ProcessingStep[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const addStep = (
        status: ProcessingStep['status'],
        message: string,
        details?: any,
        duration?: number
    ) => {
        const step: ProcessingStep = {
            id: `step_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            timestamp: new Date(),
            status,
            message,
            details,
            duration
        };

        setSteps(prev => [...prev, step]);
        return step.id;
    };

    const updateStep = (stepId: string, updates: Partial<ProcessingStep>) => {
        setSteps(prev => prev.map(step => 
            step.id === stepId ? { ...step, ...updates } : step
        ));
    };

    const clearSteps = () => {
        setSteps([]);
    };

    const startProcessing = (message: string = "Starting process...") => {
        setIsProcessing(true);
        return addStep('info', message);
    };

    const stopProcessing = (message: string = "Process completed", success: boolean = true) => {
        setIsProcessing(false);
        return addStep(success ? 'success' : 'error', message);
    };

    const addInfo = (message: string, details?: any) => addStep('info', message, details);
    const addSuccess = (message: string, details?: any, duration?: number) => 
        addStep('success', message, details, duration);
    const addError = (message: string, details?: any) => addStep('error', message, details);
    const addPending = (message: string, details?: any) => addStep('pending', message, details);

    return {
        steps,
        isProcessing,
        setIsProcessing,
        addStep,
        updateStep,
        clearSteps,
        startProcessing,
        stopProcessing,
        addInfo,
        addSuccess,
        addError,
        addPending
    };
};