import CryptoJS from 'crypto-js';

// User interface
export interface User {
    id: string;
    username: string;
    pinHash: string;
    createdAt: Date;
    lastLogin?: Date;
    isActive: boolean;
    role: 'admin' | 'operator';
    preferences: {
        defaultEnvironment: 'Test' | 'Live';
        defaultCurrency: string;
        theme: 'light' | 'dark';
    };
}

// Encrypted storage key
const STORAGE_KEY = 'iveri_users_encrypted';
const ENCRYPTION_KEY = 'IveriPaymentApp2024SecureKey!@#';

class UserManagerService {
    private users: User[] = [];
    private currentUser: User | null = null;

    constructor() {
        this.loadUsers();
    }

    // Encrypt data before storing
    private encrypt(data: string): string {
        return CryptoJS.AES.encrypt(data, ENCRYPTION_KEY).toString();
    }

    // Decrypt data after loading
    private decrypt(encryptedData: string): string {
        const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
        return bytes.toString(CryptoJS.enc.Utf8);
    }

    // Hash PIN for secure storage
    private hashPin(pin: string): string {
        return CryptoJS.SHA256(pin + ENCRYPTION_KEY).toString();
    }

    // Load users from encrypted localStorage
    private loadUsers(): void {
        try {
            const encryptedData = localStorage.getItem(STORAGE_KEY);
            if (encryptedData) {
                const decryptedData = this.decrypt(encryptedData);
                const userData = JSON.parse(decryptedData);
                this.users = userData.map((user: any) => ({
                    ...user,
                    createdAt: new Date(user.createdAt),
                    lastLogin: user.lastLogin ? new Date(user.lastLogin) : undefined
                }));
            }
        } catch (error) {
            console.error('Failed to load users:', error);
            this.users = [];
        }
    }

    // Save users to encrypted localStorage
    private saveUsers(): void {
        try {
            const userData = JSON.stringify(this.users);
            const encryptedData = this.encrypt(userData);
            localStorage.setItem(STORAGE_KEY, encryptedData);
        } catch (error) {
            console.error('Failed to save users:', error);
        }
    }

    // Create new user
    createUser(username: string, pin: string, role: 'admin' | 'operator' = 'operator'): User {
        // Check if username already exists
        if (this.users.find(user => user.username === username)) {
            throw new Error('Username already exists');
        }

        // Validate PIN (must be 5 digits)
        if (!/^\d{5}$/.test(pin)) {
            throw new Error('PIN must be exactly 5 digits');
        }

        const user: User = {
            id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            username,
            pinHash: this.hashPin(pin),
            createdAt: new Date(),
            isActive: true,
            role,
            preferences: {
                defaultEnvironment: 'Test',
                defaultCurrency: 'USD',
                theme: 'light'
            }
        };

        this.users.push(user);
        this.saveUsers();
        return user;
    }

    // Authenticate user
    authenticate(username: string, pin: string): User | null {
        const user = this.users.find(u => u.username === username && u.isActive);
        if (!user) {
            return null;
        }

        const pinHash = this.hashPin(pin);
        if (user.pinHash === pinHash) {
            user.lastLogin = new Date();
            this.currentUser = user;
            this.saveUsers();
            return user;
        }

        return null;
    }

    // Change user PIN
    changePin(userId: string, oldPin: string, newPin: string): boolean {
        const user = this.users.find(u => u.id === userId);
        if (!user) {
            throw new Error('User not found');
        }

        // Verify old PIN
        const oldPinHash = this.hashPin(oldPin);
        if (user.pinHash !== oldPinHash) {
            throw new Error('Current PIN is incorrect');
        }

        // Validate new PIN
        if (!/^\d{5}$/.test(newPin)) {
            throw new Error('New PIN must be exactly 5 digits');
        }

        // Update PIN
        user.pinHash = this.hashPin(newPin);
        this.saveUsers();
        return true;
    }

    // Update user preferences
    updatePreferences(userId: string, preferences: Partial<User['preferences']>): void {
        const user = this.users.find(u => u.id === userId);
        if (!user) {
            throw new Error('User not found');
        }

        user.preferences = { ...user.preferences, ...preferences };
        this.saveUsers();
    }

    // Get current user
    getCurrentUser(): User | null {
        return this.currentUser;
    }

    // Logout current user
    logout(): void {
        this.currentUser = null;
    }

    // Get all users (admin only)
    getAllUsers(): User[] {
        return this.users.filter(user => user.isActive);
    }

    // Deactivate user (admin only)
    deactivateUser(userId: string): void {
        const user = this.users.find(u => u.id === userId);
        if (user) {
            user.isActive = false;
            this.saveUsers();
        }
    }

    // Check if any users exist
    hasUsers(): boolean {
        return this.users.length > 0;
    }

    // Create default admin user if no users exist
    createDefaultAdmin(): User {
        if (this.hasUsers()) {
            throw new Error('Users already exist');
        }

        return this.createUser('admin', '99999', 'admin');
    }

    // Reset all data (development only)
    resetAllData(): void {
        if (process.env.NODE_ENV === 'production') {
            throw new Error('Cannot reset data in production');
        }
        
        localStorage.removeItem(STORAGE_KEY);
        this.users = [];
        this.currentUser = null;
    }
}

// Export singleton instance
export const userManager = new UserManagerService();

// Initialize default admin if no users exist
if (!userManager.hasUsers()) {
    try {
        userManager.createDefaultAdmin();
        console.log('Default admin user created: username=admin, pin=99999');
    } catch (error) {
        console.error('Failed to create default admin:', error);
    }
}