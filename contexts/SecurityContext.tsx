import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter, useSegments } from 'expo-router';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

interface SecurityContextType {
    isLocked: boolean;
    hasPasscode: boolean;
    isBiometricEnabled: boolean;
    lockApp: () => void;
    unlockApp: () => void;
    setPasscode: (passcodeHash: string) => Promise<void>;
    enableBiometrics: () => Promise<void>;
    disableBiometrics: () => Promise<void>;
    checkBiometrics: () => Promise<boolean>;
    resetSecurity: () => Promise<void>;
}

const SecurityContext = createContext<SecurityContextType>({
    isLocked: false,
    hasPasscode: false,
    isBiometricEnabled: false,
    lockApp: () => { },
    unlockApp: () => { },
    setPasscode: async () => { },
    enableBiometrics: async () => { },
    disableBiometrics: async () => { },
    checkBiometrics: async () => false,
    resetSecurity: async () => { },
});

export const useSecurity = () => useContext(SecurityContext);

export function SecurityProvider({ children }: { children: React.ReactNode }) {
    const [isLocked, setIsLocked] = useState(false);
    const [hasPasscode, setHasPasscode] = useState(false);
    const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
    const { userToken } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    // Load security settings on mount or when user logs in
    useEffect(() => {
        const loadSettings = async () => {
            if (!userToken) {
                setIsLocked(false);
                return;
            }

            const storedPasscode = await AsyncStorage.getItem('syno_passcode');
            const storedBiometric = await AsyncStorage.getItem('syno_biometric_enabled');

            if (storedPasscode) {
                setHasPasscode(true);
                setIsLocked(true); // Lock by default if passcode exists

                if (storedBiometric === 'true') {
                    setIsBiometricEnabled(true);
                    // Attempt immediate biometric unlock
                    authenticateWithBiometrics();
                }
            } else {
                setHasPasscode(false);
                setIsLocked(false);
            }
        };

        loadSettings();
    }, [userToken]);

    const authenticateWithBiometrics = async () => {
        try {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            const isEnrolled = await LocalAuthentication.isEnrolledAsync();

            if (hasHardware && isEnrolled) {
                const result = await LocalAuthentication.authenticateAsync({
                    promptMessage: 'Unlock Syno',
                    fallbackLabel: 'Use Passcode',
                });

                if (result.success) {
                    setIsLocked(false);
                }
            }
        } catch (error) {
            console.error('Biometric auth failed', error);
        }
    };

    const lockApp = () => {
        if (hasPasscode) {
            setIsLocked(true);
        }
    };

    const unlockApp = () => {
        setIsLocked(false);
    };

    const setPasscode = async (passcodeHash: string) => {
        await AsyncStorage.setItem('syno_passcode', passcodeHash);
        setHasPasscode(true);
        setIsLocked(false); // Setting up passcode implies we are currently authenticated
    };

    const enableBiometrics = async () => {
        await AsyncStorage.setItem('syno_biometric_enabled', 'true');
        setIsBiometricEnabled(true);
    };

    const disableBiometrics = async () => {
        await AsyncStorage.setItem('syno_biometric_enabled', 'false');
        setIsBiometricEnabled(false);
    };

    const checkBiometrics = async () => {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        return hasHardware && isEnrolled;
    };

    const resetSecurity = async () => {
        await AsyncStorage.removeItem('syno_passcode');
        await AsyncStorage.removeItem('syno_biometric_enabled');
        setHasPasscode(false);
        setIsBiometricEnabled(false);
        setIsLocked(false);
    };

    // Navigation Guard for Locked State
    useEffect(() => {
        if (isLocked && userToken) {
            // If locked, redirect to unlock screen
            // We check segments to avoid infinite loops if already there
            const inSecurityGroup = segments[0] === 'security';
            if (!inSecurityGroup) {
                router.replace('/security/unlock');
            }
        } else if (!isLocked && userToken && segments[0] === 'security' && segments[1] === 'unlock') {
            // If unlocked and on unlock screen, go home
            router.replace('/(tabs)');
        }
    }, [isLocked, userToken, segments]);

    return (
        <SecurityContext.Provider
            value={{
                isLocked,
                hasPasscode,
                isBiometricEnabled,
                lockApp,
                unlockApp,
                setPasscode,
                enableBiometrics,
                disableBiometrics,
                checkBiometrics,
                resetSecurity,
            }}
        >
            {children}
        </SecurityContext.Provider>
    );
}
