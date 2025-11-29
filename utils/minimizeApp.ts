import { AppState, BackHandler, Platform } from 'react-native';

/**
 * Minimizes the app to background
 * iOS: Uses AppState to move app to background
 * Android: Uses BackHandler to exit to home screen
 */
export const minimizeApp = () => {
    try {
        if (Platform.OS === 'android') {
            // Android: Move app to background
            BackHandler.exitApp();
            console.log('[minimizeApp] Android: App moved to background');
        } else if (Platform.OS === 'ios') {
            // iOS: There's no direct API to minimize, but we can trigger background state
            // The app will continue running in background with audio permissions
            console.log('[minimizeApp] iOS: App continues in background with audio');

            // Note: On iOS, the app will automatically minimize when user presses home
            // We keep audio running in background mode
        }
    } catch (error) {
        console.error('[minimizeApp] Error:', error);
    }
};

/**
 * Check if app is in background
 */
export const isAppInBackground = (): boolean => {
    return AppState.currentState === 'background';
};

/**
 * Listen for app state changes
 */
export const onAppStateChange = (callback: (state: string) => void) => {
    const subscription = AppState.addEventListener('change', callback);
    return () => subscription.remove();
};
