import { useState, useRef, useEffect } from 'react';
import { useReactToPrint } from 'react-to-print';
import { PaymentForm } from './components/PaymentForm';
import { Receipt } from './components/Receipt';
import { TestingPanel } from './components/TestingPanel';
import { PinLogin } from './components/PinLogin';
import { MobileNavigation } from './components/MobileNavigation';
import { UserSettings } from './components/UserSettings';
import { TransactionLogs } from './components/TransactionLogs';
import { Dashboard } from './components/Dashboard';
import { TransactionReceipt } from './types/iveri';
import { Printer, CheckCircle } from 'lucide-react';
import { setRuntimeEnvironment } from './config/dynamicConfig';
import { userManager, User } from './services/userManager';
import { transactionLogger } from './services/transactionLogger';

function App() {
  console.log('DEBUG: App component is rendering');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentEnvironment, setCurrentEnvironment] = useState<'Test' | 'Live'>('Test');
  const [receipt, setReceipt] = useState<TransactionReceipt | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'payment' | 'testing' | 'logs' | 'reports' | 'settings'>('dashboard');
  const [unreadLogs, setUnreadLogs] = useState(0);
  const receiptRef = useRef<HTMLDivElement>(null);
  
  const handlePrint = useReactToPrint({
    content: () => receiptRef.current,
    documentTitle: `Receipt-${receipt?.transactionId}`,
  });

  // Check for existing session on app load
  useEffect(() => {
    try {
      console.log('DEBUG: Checking for existing user...');
      const existingUser = userManager.getCurrentUser();
      console.log('DEBUG: Existing user:', existingUser);
      if (existingUser) {
        setCurrentUser(existingUser);
        setIsAuthenticated(true);
        setCurrentEnvironment(existingUser.preferences.defaultEnvironment);
        setRuntimeEnvironment(existingUser.preferences.defaultEnvironment);
        console.log('DEBUG: User authenticated automatically');
      } else {
        console.log('DEBUG: No existing user, showing login');
      }
    } catch (error) {
      console.error('DEBUG: Error in useEffect:', error);
    }
  }, []);

  // Update unread logs count
  useEffect(() => {
    try {
      if (currentUser) {
        console.log('DEBUG: Loading transaction logs...');
        const logs = transactionLogger.getTransactionLogs({ limit: 100 });
        // Simple logic: count logs from last 24 hours as "unread"
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const recentLogs = logs.filter(log => log.timestamp > yesterday);
        setUnreadLogs(recentLogs.length);
        console.log('DEBUG: Loaded logs, unread count:', recentLogs.length);
      }
    } catch (error) {
      console.error('DEBUG: Error loading logs:', error);
    }
  }, [currentUser, currentView]);

  const handleLogout = () => {
    userManager.logout();
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCurrentEnvironment('Test');
    setReceipt(null);
    setCurrentView('dashboard');
    
    // Log logout activity
    if (currentUser) {
      transactionLogger.logActivity(
        currentUser.id,
        currentUser.username,
        'LOGOUT',
        'User logged out',
        'auth',
        'info'
      );
    }
  };

  const handleAuthenticated = (environment: 'Test' | 'Live', username?: string, pin?: string) => {
    if (username && pin) {
      // Authenticate with username and PIN
      const user = userManager.authenticate(username, pin);
      if (user) {
        setCurrentUser(user);
        setIsAuthenticated(true);
        setCurrentEnvironment(environment);
        setRuntimeEnvironment(environment);
        
        // Log login activity
        transactionLogger.logActivity(
          user.id,
          user.username,
          'LOGIN',
          `User logged in with ${environment} environment`,
          'auth',
          'info',
          { environment }
        );
      } else {
        throw new Error('Invalid credentials');
      }
    } else {
      // Legacy authentication (for existing PIN-only flow)
      const defaultUser = userManager.getCurrentUser() || userManager.getAllUsers()[0];
      if (defaultUser) {
        setCurrentUser(defaultUser);
        setIsAuthenticated(true);
        setCurrentEnvironment(environment);
        setRuntimeEnvironment(environment);
      }
    }
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view as any);
    setReceipt(null); // Clear receipt when navigating
  };

  const handleUserUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
  };

  const handlePaymentSuccess = (receiptData: TransactionReceipt) => {
    setReceipt(receiptData);
    
    // Log successful payment
    if (currentUser) {
      transactionLogger.logTransaction(
        currentUser.id,
        currentUser.username,
        'payment',
        'success',
        currentEnvironment,
        {
          amount: receiptData.amount,
          currency: receiptData.currency,
          cardNumber: receiptData.maskedCard,
          merchantReference: receiptData.reference,
          endpoint: 'https://portal.iveri.co.za/api/transactions'
        },
        {
          transactionId: receiptData.transactionId,
          authCode: receiptData.authCode,
          responseCode: '00',
          responseMessage: 'Approved'
        }
      );
    }
  };
  
  // Show PIN login if not authenticated
  if (!isAuthenticated || !currentUser) {
    return (
      <div style={{ padding: '20px', backgroundColor: 'white', margin: '20px' }}>
        <h1 style={{ color: 'black', fontSize: '24px' }}>DEBUG: App is loading...</h1>
        <p style={{ color: 'black' }}>Authentication status: {isAuthenticated ? 'true' : 'false'}</p>
        <p style={{ color: 'black' }}>Current user: {currentUser ? 'exists' : 'null'}</p>
        <PinLogin onAuthenticated={handleAuthenticated} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Navigation */}
      <MobileNavigation
        currentView={currentView}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        currentEnvironment={currentEnvironment}
        username={currentUser.username}
        unreadLogs={unreadLogs}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-0 pb-16 lg:pb-0">
        <div className="p-4 lg:p-6">
          {/* Receipt Modal */}
          {receipt && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-md w-full">
                <div className="p-6">
                  <div className="flex items-center gap-2 text-green-600 font-bold text-xl mb-4">
                    <CheckCircle className="w-8 h-8" />
                    Payment Successful
                  </div>
                  
                  <div className="mb-6">
                    <Receipt ref={receiptRef} data={receipt} />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button 
                      onClick={() => handlePrint()} 
                      className="flex items-center justify-center gap-2 bg-gray-800 text-white px-4 py-3 rounded-lg hover:bg-gray-700 transition font-medium"
                    >
                      <Printer className="w-4 h-4" />
                      Print Receipt
                    </button>
                    <button 
                      onClick={() => setReceipt(null)} 
                      className="px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                    >
                      New Transaction
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Main Content Views */}
          {currentView === 'dashboard' && (
            <Dashboard currentUser={currentUser} onNavigate={handleNavigate} />
          )}
          
          {currentView === 'payment' && (
            <div className="max-w-md mx-auto">
              <PaymentForm onSuccess={handlePaymentSuccess} />
            </div>
          )}
          
          {currentView === 'testing' && (
            <TestingPanel />
          )}
          
          {currentView === 'logs' && (
            <TransactionLogs currentUser={currentUser} />
          )}
          
          {currentView === 'reports' && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Reports Coming Soon</h2>
                <p className="text-gray-600">Advanced reporting and analytics features will be available in the next update.</p>
              </div>
            </div>
          )}
          
          {currentView === 'settings' && (
            <UserSettings currentUser={currentUser} onUserUpdate={handleUserUpdate} />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;