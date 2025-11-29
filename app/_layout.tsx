import { Stack, useRouter, useSegments } from 'expo-router';
import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { LocationProvider } from '../contexts/LocationContext';
import { NotificationSettingsProvider } from '../contexts/NotificationSettingsContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { TimeProvider } from '../contexts/TimeContext';
import { VoiceProvider } from '../contexts/VoiceContext';
import { registerBackgroundTasks } from '../services/BackgroundTasks';

function InitialLayout() {
    const { isAuthenticated, isLoading, hasPasscode, isUnlocked } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === 'auth';

        if (!isAuthenticated) {
            if (!inAuthGroup) {
                router.replace('/auth/login');
            }
        } else {
            // User is authenticated
            if (hasPasscode && !isUnlocked) {
                // Needs unlock - redirect to passcode screen if not already there
                // We check segments[1] because auth routes are like /auth/passcode
                if (segments[1] !== 'passcode') {
                    router.replace('/auth/passcode');
                }
            } else {
                // Unlocked or no passcode needed
                if (inAuthGroup) {
                    router.replace('/(tabs)');
                }
            }
        }
    }, [isAuthenticated, isLoading, hasPasscode, isUnlocked, segments]);

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="quickstart" options={{ headerShown: false, presentation: 'transparentModal', animation: 'fade' }} />
            <Stack.Screen name="auth/login" options={{ headerShown: false }} />
            <Stack.Screen name="auth/signup" options={{ headerShown: false }} />
            <Stack.Screen name="auth/passcode" options={{ headerShown: false }} />
            <Stack.Screen name="auth/set-passcode" options={{ headerShown: false }} />
            <Stack.Screen name="auth/biometric" options={{ headerShown: false }} />
            <Stack.Screen name="auth/forgot-password" options={{ headerShown: false }} />
            <Stack.Screen name="auth/verify-email" options={{ headerShown: false }} />
            <Stack.Screen name="security/set-passcode" options={{ headerShown: false }} />
            <Stack.Screen name="security/confirm-passcode" options={{ headerShown: false }} />
            <Stack.Screen name="security/unlock" options={{ headerShown: false, gestureEnabled: false }} />
            <Stack.Screen name="settings/notifications" options={{ headerShown: false }} />
        </Stack>
    );
}

import { DataProvider } from '../contexts/DataContext';

export default function RootLayout() {
    useEffect(() => {
        // Register background tasks on app launch
        registerBackgroundTasks().catch(console.error);
    }, []);

    return (
        <ThemeProvider>
            <AuthProvider>
                <DataProvider>
                    <VoiceProvider>
                        <TimeProvider>
                            <LocationProvider>
                                <NotificationSettingsProvider>
                                    <InitialLayout />
                                </NotificationSettingsProvider>
                            </LocationProvider>
                        </TimeProvider>
                    </VoiceProvider>
                </DataProvider>
            </AuthProvider>
        </ThemeProvider>
    );
}
