import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect, useState } from 'react';

// Backend Endpoints
// Backend Endpoints
const SIGNUP_URL = 'https://kvddd.app.n8n.cloud/webhook/signup';
const LOGIN_URL = 'https://kvddd.app.n8n.cloud/webhook/login';

interface User {
    id: string;
    name: string;
    email: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    hasPasscode: boolean;
    isBiometricsEnabled: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => Promise<void>;
    loadSession: () => Promise<void>;
    enableBiometrics: () => Promise<boolean>;
    disableBiometrics: () => Promise<void>;
    verifyBiometrics: () => Promise<boolean>;
    setPasscode: (code: string) => Promise<void>;
    verifyPasscode: (code: string) => Promise<boolean>;
    checkPasscodeExists: () => Promise<boolean>;
    isUnlocked: boolean;
    unlock: () => void;
    lock: () => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    hasPasscode: false,
    isBiometricsEnabled: false,
    isUnlocked: false,
    login: async () => ({ success: false }),
    signup: async () => ({ success: false }),
    logout: async () => { },
    loadSession: async () => { },
    enableBiometrics: async () => false,
    disableBiometrics: async () => { },
    verifyBiometrics: async () => false,
    setPasscode: async () => { },
    verifyPasscode: async () => false,
    checkPasscodeExists: async () => false,
    unlock: () => { },
    lock: () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [hasPasscode, setHasPasscode] = useState(false);
    const [isBiometricsEnabled, setIsBiometricsEnabled] = useState(false);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        loadSession();
    }, []);

    const loadSession = async () => {
        try {
            setIsLoading(true);

            // Check for token
            const token = await SecureStore.getItemAsync('syno_token');
            const storedUser = await AsyncStorage.getItem('syno_user');

            // Check for passcode existence
            const passcode = await SecureStore.getItemAsync('syno_passcode');
            setHasPasscode(!!passcode);

            // Check biometrics setting
            const bioEnabled = await SecureStore.getItemAsync('syno_biometrics_enabled');
            setIsBiometricsEnabled(bioEnabled === 'true');

            if (token && storedUser) {
                setUser(JSON.parse(storedUser));
                setIsAuthenticated(true);
                // If no passcode, unlock immediately
                if (!passcode) setIsUnlocked(true);
            }
        } catch (error) {
            console.error('Failed to load session:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        try {
            const response = await fetch(LOGIN_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (data.success && data.token && data.user) {
                // Store token and user data
                await SecureStore.setItemAsync('syno_token', data.token);
                await AsyncStorage.setItem('syno_user', JSON.stringify(data.user));

                setUser(data.user);
                setIsAuthenticated(true);
                setIsUnlocked(true);
                return { success: true };
            } else {
                // Handle authentication failure
                const errorMessage = data.message || 'Invalid email or password';
                return { success: false, error: errorMessage };
            }
        } catch (error) {
            console.error('Login failed:', error);
            return { success: false, error: 'Network error. Please try again.' };
        }
    };

    const signup = async (name: string, email: string, password: string) => {
        try {
            const response = await fetch(SIGNUP_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await response.json();

            if (data.success && data.token && data.user) {
                // Store token and user data
                await SecureStore.setItemAsync('syno_token', data.token);
                await AsyncStorage.setItem('syno_user', JSON.stringify(data.user));

                setUser(data.user);
                setIsAuthenticated(true);
                setIsUnlocked(true);
                return { success: true };
            } else {
                // Handle signup failure (e.g., user already exists)
                const errorMessage = data.message || 'Signup failed. Please try again.';
                return { success: false, error: errorMessage };
            }
        } catch (error) {
            console.error('Signup failed:', error);
            return { success: false, error: 'Network error. Please try again.' };
        }
    };

    const logout = async () => {
        try {
            await SecureStore.deleteItemAsync('syno_token');
            await AsyncStorage.removeItem('syno_user');
            setUser(null);
            setIsAuthenticated(false);
            setIsUnlocked(false);
            router.replace('/auth/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const unlock = () => setIsUnlocked(true);
    const lock = () => setIsUnlocked(false);

    const enableBiometrics = async () => {
        try {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            const isEnrolled = await LocalAuthentication.isEnrolledAsync();

            if (hasHardware && isEnrolled) {
                const result = await LocalAuthentication.authenticateAsync({
                    promptMessage: 'Enable Biometrics for Syno',
                });

                if (result.success) {
                    await SecureStore.setItemAsync('syno_biometrics_enabled', 'true');
                    setIsBiometricsEnabled(true);
                    return true;
                }
            }
            return false;
        } catch (error) {
            console.error('Failed to enable biometrics:', error);
            return false;
        }
    };

    const disableBiometrics = async () => {
        try {
            await SecureStore.deleteItemAsync('syno_biometrics_enabled');
            setIsBiometricsEnabled(false);
        } catch (error) {
            console.error('Failed to disable biometrics:', error);
        }
    };

    const verifyBiometrics = async () => {
        try {
            const bioEnabled = await SecureStore.getItemAsync('syno_biometrics_enabled');
            if (bioEnabled !== 'true') return false;

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Unlock Syno',
                fallbackLabel: 'Use Passcode',
            });
            return result.success;
        } catch (error) {
            console.error('Biometric verification failed:', error);
            return false;
        }
    };

    const hashPasscode = async (code: string) => {
        const digest = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            code
        );
        return digest;
    };

    const setPasscode = async (code: string) => {
        try {
            const hash = await hashPasscode(code);
            await SecureStore.setItemAsync('syno_passcode', hash);
            setHasPasscode(true);
        } catch (error) {
            console.error('Failed to set passcode:', error);
        }
    };

    const verifyPasscode = async (code: string) => {
        try {
            const storedHash = await SecureStore.getItemAsync('syno_passcode');
            if (!storedHash) return false;

            const inputHash = await hashPasscode(code);
            return inputHash === storedHash;
        } catch (error) {
            console.error('Failed to verify passcode:', error);
            return false;
        }
    };

    const checkPasscodeExists = async () => {
        const passcode = await SecureStore.getItemAsync('syno_passcode');
        return !!passcode;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                isLoading,
                hasPasscode,
                isBiometricsEnabled,
                login,
                signup,
                logout,
                loadSession,
                enableBiometrics,
                disableBiometrics,
                verifyBiometrics,
                setPasscode,
                verifyPasscode,
                checkPasscodeExists,
                isUnlocked,
                unlock,
                lock,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
