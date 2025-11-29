import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme, ThemeColors } from '../constants/themeColors';

type ThemeMode = 'auto' | 'light' | 'dark';

interface ThemeContextType {
    theme: 'light' | 'dark';
    mode: ThemeMode;
    colors: ThemeColors;
    setMode: (mode: ThemeMode) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: 'light',
    mode: 'auto',
    colors: lightTheme,
    setMode: async () => { },
});

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const systemColorScheme = useColorScheme();
    const [mode, setModeState] = useState<ThemeMode>('auto');

    useEffect(() => {
        const loadThemeMode = async () => {
            try {
                const savedMode = await AsyncStorage.getItem('syno_theme_mode');
                if (savedMode) {
                    setModeState(savedMode as ThemeMode);
                }
            } catch (e) {
                console.error('Failed to load theme mode', e);
            }
        };
        loadThemeMode();
    }, []);

    const setMode = async (newMode: ThemeMode) => {
        try {
            await AsyncStorage.setItem('syno_theme_mode', newMode);
            setModeState(newMode);
        } catch (e) {
            console.error('Failed to save theme mode', e);
        }
    };

    const theme = mode === 'auto' ? (systemColorScheme || 'light') : mode;
    const colors = theme === 'dark' ? darkTheme : lightTheme;

    return (
        <ThemeContext.Provider value={{ theme, mode, colors, setMode }}>
            {children}
        </ThemeContext.Provider>
    );
}
