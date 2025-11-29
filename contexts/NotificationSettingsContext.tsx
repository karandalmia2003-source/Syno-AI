import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import * as NotificationManager from '../modules/NotificationManager';

interface NotificationSettings {
    reminderNotifications: boolean;
    dailyBriefing: boolean;
    smartSuggestions: boolean;
    taskDueAlerts: boolean;
    notificationPreview: boolean;
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    doNotDisturbEnabled: boolean;
    doNotDisturbStart: string;
    doNotDisturbEnd: string;
}

interface NotificationSettingsContextType extends NotificationSettings {
    updateSetting: <K extends keyof NotificationSettings>(
        key: K,
        value: NotificationSettings[K]
    ) => Promise<void>;
    loadSettings: () => Promise<void>;
    saveSettings: () => Promise<void>;
    isInDoNotDisturb: () => boolean;
}

const defaultSettings: NotificationSettings = {
    reminderNotifications: true,
    dailyBriefing: true,
    smartSuggestions: true,
    taskDueAlerts: true,
    notificationPreview: true,
    soundEnabled: true,
    vibrationEnabled: true,
    doNotDisturbEnabled: false,
    doNotDisturbStart: '22:00',
    doNotDisturbEnd: '07:00',
};

const NotificationSettingsContext = createContext<NotificationSettingsContextType>({
    ...defaultSettings,
    updateSetting: async () => { },
    loadSettings: async () => { },
    saveSettings: async () => { },
    isInDoNotDisturb: () => false,
});

export const useNotificationSettings = () => useContext(NotificationSettingsContext);

export function NotificationSettingsProvider({ children }: { children: React.ReactNode }) {
    const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const stored = await AsyncStorage.getItem('syno_notification_settings');
            if (stored) {
                const parsed = JSON.parse(stored);
                setSettings({ ...defaultSettings, ...parsed });
            }
        } catch (error) {
            console.error('Failed to load notification settings', error);
        }
    };

    const saveSettings = async () => {
        try {
            await AsyncStorage.setItem('syno_notification_settings', JSON.stringify(settings));
        } catch (error) {
            console.error('Failed to save notification settings', error);
        }
    };



    const updateSetting = async <K extends keyof NotificationSettings>(
        key: K,
        value: NotificationSettings[K]
    ) => {
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        try {
            await AsyncStorage.setItem('syno_notification_settings', JSON.stringify(newSettings));

            // Handle side effects
            if (key === 'reminderNotifications') {
                if (value === false) {
                    await NotificationManager.cancelAllReminders();
                } else {
                    await NotificationManager.resyncAllRemindersFromBackend();
                }
            }
        } catch (error) {
            console.error('Failed to update notification setting', error);
        }
    };

    const isInDoNotDisturb = (): boolean => {
        if (!settings.doNotDisturbEnabled) return false;

        const now = new Date();
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

        const { doNotDisturbStart, doNotDisturbEnd } = settings;

        // Handle overnight DND (e.g., 22:00 to 07:00)
        if (doNotDisturbStart > doNotDisturbEnd) {
            return currentTime >= doNotDisturbStart || currentTime < doNotDisturbEnd;
        }

        // Handle same-day DND (e.g., 12:00 to 14:00)
        return currentTime >= doNotDisturbStart && currentTime < doNotDisturbEnd;
    };

    return (
        <NotificationSettingsContext.Provider
            value={{
                ...settings,
                updateSetting,
                loadSettings,
                saveSettings,
                isInDoNotDisturb,
            }}
        >
            {children}
        </NotificationSettingsContext.Provider>
    );
}
