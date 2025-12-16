import React, { useState, useEffect } from 'react';
import {
    User,
    Lock,
    Settings,
    Save,
    Eye,
    EyeOff,
    AlertCircle,
    CheckCircle,
    Shield,
    UserPlus,
    Trash2
} from 'lucide-react';
import { userManager, User as UserType } from '../services/userManager';
import { transactionLogger } from '../services/transactionLogger';

interface UserSettingsProps {
    currentUser: UserType;
    onUserUpdate: (user: UserType) => void;
}

export const UserSettings: React.FC<UserSettingsProps> = ({ currentUser, onUserUpdate }) => {
    const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'preferences' | 'users'>('profile');
    const [showCurrentPin, setShowCurrentPin] = useState(false);
    const [showNewPin, setShowNewPin] = useState(false);
    const [showConfirmPin, setShowConfirmPin] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // PIN Change Form
    const [pinForm, setPinForm] = useState({
        currentPin: '',
        newPin: '',
        confirmPin: ''
    });

    // New User Form
    const [newUserForm, setNewUserForm] = useState({
        username: '',
        pin: '',
        confirmPin: '',
        role: 'operator' as 'admin' | 'operator'
    });

    // User preferences
    const [preferences, setPreferences] = useState(currentUser.preferences);
    const [allUsers, setAllUsers] = useState<UserType[]>([]);

    useEffect(() => {
        if (currentUser.role === 'admin') {
            setAllUsers(userManager.getAllUsers());
        }
    }, [currentUser.role]);

    const clearMessage = () => {
        setTimeout(() => setMessage(null), 5000);
    };

    const handlePinChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);

        try {
            // Validate new PIN
            if (pinForm.newPin !== pinForm.confirmPin) {
                throw new Error('New PIN and confirmation do not match');
            }

            if (!/^\d{5}$/.test(pinForm.newPin)) {
                throw new Error('PIN must be exactly 5 digits');
            }

            // Change PIN
            userManager.changePin(currentUser.id, pinForm.currentPin, pinForm.newPin);

            // Log activity
            transactionLogger.logActivity(
                currentUser.id,
                currentUser.username,
                'PIN_CHANGED',
                'User changed their PIN',
                'auth',
                'info'
            );

            setMessage({ type: 'success', text: 'PIN changed successfully' });
            setPinForm({ currentPin: '', newPin: '', confirmPin: '' });
            clearMessage();
        } catch (error) {
            setMessage({ 
                type: 'error', 
                text: error instanceof Error ? error.message : 'Failed to change PIN' 
            });
            clearMessage();
        } finally {
            setIsLoading(false);
        }
    };

    const handlePreferencesUpdate = async () => {
        setIsLoading(true);
        setMessage(null);

        try {
            userManager.updatePreferences(currentUser.id, preferences);
            
            // Update current user object
            const updatedUser = { ...currentUser, preferences };
            onUserUpdate(updatedUser);

            // Log activity
            // transactionLogger.logActivity(
            //     currentUser.id,
            //     currentUser.username,
            //     'PREFERENCES_UPDATED',
            //     'User updated their preferences',
            //     'config',
            //     'info',
            //     preferences
            // );

            setMessage({ type: 'success', text: 'Preferences updated successfully' });
            clearMessage();
        } catch (error) {
            setMessage({ 
                type: 'error', 
                text: error instanceof Error ? error.message : 'Failed to update preferences' 
            });
            clearMessage();
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage(null);

        try {
            // Validate form
            if (newUserForm.pin !== newUserForm.confirmPin) {
                throw new Error('PIN and confirmation do not match');
            }

            if (!/^\d{5}$/.test(newUserForm.pin)) {
                throw new Error('PIN must be exactly 5 digits');
            }

            if (!newUserForm.username.trim()) {
                throw new Error('Username is required');
            }

            // Create user
            const newUser = userManager.createUser(
                newUserForm.username.trim(),
                newUserForm.pin,
                newUserForm.role
            );

            // Log activity
            // transactionLogger.logActivity(
            //     currentUser.id,
            //     currentUser.username,
            //     'USER_CREATED',
            //     `Created new user: ${newUser.username} (${newUser.role})`,
            //     'auth',
            //     'info',
            //     { newUserId: newUser.id, newUserRole: newUser.role }
            // );

            setMessage({ type: 'success', text: `User ${newUser.username} created successfully` });
            setNewUserForm({ username: '', pin: '', confirmPin: '', role: 'operator' });
            setAllUsers(userManager.getAllUsers());
            clearMessage();
        } catch (error) {
            setMessage({ 
                type: 'error', 
                text: error instanceof Error ? error.message : 'Failed to create user' 
            });
            clearMessage();
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeactivateUser = async (userId: string, username: string) => {
        if (userId === currentUser.id) {
            setMessage({ type: 'error', text: 'Cannot deactivate your own account' });
            clearMessage();
            return;
        }

        if (confirm(`Are you sure you want to deactivate user "${username}"?`)) {
            try {
                userManager.deactivateUser(userId);
                
                // Log activity
                transactionLogger.logActivity(
                    currentUser.id,
                    currentUser.username,
                    'USER_DEACTIVATED',
                    `Deactivated user: ${username}`,
                    'auth',
                    'warning',
                    { deactivatedUserId: userId }
                );

                setMessage({ type: 'success', text: `User ${username} deactivated successfully` });
                setAllUsers(userManager.getAllUsers());
                clearMessage();
            } catch (error) {
                setMessage({ 
                    type: 'error', 
                    text: error instanceof Error ? error.message : 'Failed to deactivate user' 
                });
                clearMessage();
            }
        }
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> },
        { id: 'security', label: 'Security', icon: <Lock className="w-4 h-4" /> },
        { id: 'preferences', label: 'Preferences', icon: <Settings className="w-4 h-4" /> },
        ...(currentUser.role === 'admin' ? [{ id: 'users', label: 'User Management', icon: <Shield className="w-4 h-4" /> }] : [])
    ];

    return (
        <div className="max-w-4xl mx-auto p-4 space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h1 className="text-2xl font-bold text-gray-800 mb-2">User Settings</h1>
                <p className="text-gray-600">Manage your account settings and preferences</p>
            </div>

            {/* Message */}
            {message && (
                <div className={`p-4 rounded-lg border ${
                    message.type === 'success' 
                        ? 'bg-green-50 border-green-200 text-green-800' 
                        : 'bg-red-50 border-red-200 text-red-800'
                }`}>
                    <div className="flex items-center space-x-2">
                        {message.type === 'success' ? (
                            <CheckCircle className="w-5 h-5" />
                        ) : (
                            <AlertCircle className="w-5 h-5" />
                        )}
                        <span>{message.text}</span>
                    </div>
                </div>
            )}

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
                    {/* Profile Tab */}
                    {activeTab === 'profile' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800">Profile Information</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Username
                                    </label>
                                    <input
                                        type="text"
                                        value={currentUser.username}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Username cannot be changed</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Role
                                    </label>
                                    <input
                                        type="text"
                                        value={currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Account Created
                                    </label>
                                    <input
                                        type="text"
                                        value={currentUser.createdAt.toLocaleDateString()}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Last Login
                                    </label>
                                    <input
                                        type="text"
                                        value={currentUser.lastLogin?.toLocaleString() || 'Never'}
                                        disabled
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Security Tab */}
                    {activeTab === 'security' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800">Security Settings</h3>
                            
                            <form onSubmit={handlePinChange} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Current PIN
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showCurrentPin ? 'text' : 'password'}
                                            value={pinForm.currentPin}
                                            onChange={(e) => setPinForm({ ...pinForm, currentPin: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            maxLength={5}
                                            pattern="\d{5}"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrentPin(!showCurrentPin)}
                                            className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                                        >
                                            {showCurrentPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        New PIN
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showNewPin ? 'text' : 'password'}
                                            value={pinForm.newPin}
                                            onChange={(e) => setPinForm({ ...pinForm, newPin: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            maxLength={5}
                                            pattern="\d{5}"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPin(!showNewPin)}
                                            className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                                        >
                                            {showNewPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">Must be exactly 5 digits</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Confirm New PIN
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showConfirmPin ? 'text' : 'password'}
                                            value={pinForm.confirmPin}
                                            onChange={(e) => setPinForm({ ...pinForm, confirmPin: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            maxLength={5}
                                            pattern="\d{5}"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPin(!showConfirmPin)}
                                            className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                                        >
                                            {showConfirmPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                                >
                                    <Save className="w-4 h-4" />
                                    <span>{isLoading ? 'Changing...' : 'Change PIN'}</span>
                                </button>
                            </form>
                        </div>
                    )}

                    {/* Preferences Tab */}
                    {activeTab === 'preferences' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800">User Preferences</h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Default Environment
                                    </label>
                                    <select
                                        value={preferences.defaultEnvironment}
                                        onChange={(e) => setPreferences({ 
                                            ...preferences, 
                                            defaultEnvironment: e.target.value as 'Test' | 'Live' 
                                        })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="Test">Test Environment</option>
                                        <option value="Live">Live Environment</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Default Currency
                                    </label>
                                    <select
                                        value={preferences.defaultCurrency}
                                        onChange={(e) => setPreferences({ 
                                            ...preferences, 
                                            defaultCurrency: e.target.value 
                                        })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="USD">USD - US Dollar</option>
                                        <option value="ZAR">ZAR - South African Rand</option>
                                        <option value="EUR">EUR - Euro</option>
                                        <option value="GBP">GBP - British Pound</option>
                                        <option value="JPY">JPY - Japanese Yen</option>
                                        <option value="CAD">CAD - Canadian Dollar</option>
                                        <option value="AUD">AUD - Australian Dollar</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Theme
                                    </label>
                                    <select
                                        value={preferences.theme}
                                        onChange={(e) => setPreferences({ 
                                            ...preferences, 
                                            theme: e.target.value as 'light' | 'dark' 
                                        })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="light">Light Theme</option>
                                        <option value="dark">Dark Theme</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                onClick={handlePreferencesUpdate}
                                disabled={isLoading}
                                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                            >
                                <Save className="w-4 h-4" />
                                <span>{isLoading ? 'Saving...' : 'Save Preferences'}</span>
                            </button>
                        </div>
                    )}

                    {/* User Management Tab (Admin Only) */}
                    {activeTab === 'users' && currentUser.role === 'admin' && (
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800">User Management</h3>
                            
                            {/* Create New User */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="font-medium text-gray-800 mb-4 flex items-center">
                                    <UserPlus className="w-4 h-4 mr-2" />
                                    Create New User
                                </h4>
                                
                                <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Username
                                        </label>
                                        <input
                                            type="text"
                                            value={newUserForm.username}
                                            onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Role
                                        </label>
                                        <select
                                            value={newUserForm.role}
                                            onChange={(e) => setNewUserForm({ 
                                                ...newUserForm, 
                                                role: e.target.value as 'admin' | 'operator' 
                                            })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="operator">Operator</option>
                                            <option value="admin">Administrator</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            PIN
                                        </label>
                                        <input
                                            type="password"
                                            value={newUserForm.pin}
                                            onChange={(e) => setNewUserForm({ ...newUserForm, pin: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            maxLength={5}
                                            pattern="\d{5}"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Confirm PIN
                                        </label>
                                        <input
                                            type="password"
                                            value={newUserForm.confirmPin}
                                            onChange={(e) => setNewUserForm({ ...newUserForm, confirmPin: e.target.value })}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            maxLength={5}
                                            pattern="\d{5}"
                                            required
                                        />
                                    </div>

                                    <div className="md:col-span-2">
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
                                        >
                                            <UserPlus className="w-4 h-4" />
                                            <span>{isLoading ? 'Creating...' : 'Create User'}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Existing Users */}
                            <div>
                                <h4 className="font-medium text-gray-800 mb-4">Existing Users</h4>
                                <div className="space-y-3">
                                    {allUsers.map((user) => (
                                        <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                            <div>
                                                <div className="font-medium text-gray-800">{user.username}</div>
                                                <div className="text-sm text-gray-500">
                                                    {user.role.charAt(0).toUpperCase() + user.role.slice(1)} • 
                                                    Created {user.createdAt.toLocaleDateString()} • 
                                                    Last login: {user.lastLogin?.toLocaleDateString() || 'Never'}
                                                </div>
                                            </div>
                                            
                                            {user.id !== currentUser.id && (
                                                <button
                                                    onClick={() => handleDeactivateUser(user.id, user.username)}
                                                    className="flex items-center space-x-1 px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                    <span>Deactivate</span>
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};