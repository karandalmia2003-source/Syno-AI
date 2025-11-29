import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Dynamic notification handler that respects user settings
Notifications.setNotificationHandler({
    handleNotification: async () => {
        const settings = await getNotificationSettings();

        return {
            shouldShowAlert: true,
            shouldPlaySound: settings.soundEnabled,
            shouldSetBadge: false,
            shouldShowBanner: true,
            shouldShowList: true,
        };
    },
});

async function getNotificationSettings() {
    try {
        const stored = await AsyncStorage.getItem('syno_notification_settings');
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (error) {
        console.error('Failed to load notification settings', error);
    }

    // Default settings
    return {
        soundEnabled: true,
        vibrationEnabled: true,
        notificationPreview: true,
        doNotDisturbEnabled: false,
        doNotDisturbStart: '22:00',
        doNotDisturbEnd: '07:00',
    };
}

function isInDoNotDisturb(settings: any): boolean {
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
}

export async function registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === 'android') {
        const settings = await getNotificationSettings();

        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: settings.vibrationEnabled ? [0, 250, 250, 250] : [0],
            lightColor: '#FF231F7C',
        });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    if (finalStatus !== 'granted') {
        console.log('Failed to get push token for push notification!');
        return;
    }

    // token = (await Notifications.getExpoPushTokenAsync()).data;
    // return token;
}

export async function sendLocalNotification(
    title: string,
    body: string,
    notificationType?: 'reminder' | 'briefing' | 'suggestion' | 'taskDue'
) {
    const settings = await getNotificationSettings();

    // Check if this notification type is enabled
    if (notificationType) {
        const typeMap: Record<string, string> = {
            reminder: 'reminderNotifications',
            briefing: 'dailyBriefing',
            suggestion: 'smartSuggestions',
            taskDue: 'taskDueAlerts',
        };

        const settingKey = typeMap[notificationType];
        if (settingKey && settings[settingKey] === false) {
            console.log(`Notification type ${notificationType} is disabled`);
            return;
        }
    }

    // Check Do Not Disturb
    if (isInDoNotDisturb(settings)) {
        console.log('Do Not Disturb is active, suppressing notification');
        return;
    }

    // Apply notification preview setting
    const notificationBody = settings.notificationPreview
        ? body
        : 'Syno notification — preview hidden.';

    await Notifications.scheduleNotificationAsync({
        content: {
            title,
            body: notificationBody,
            sound: settings.soundEnabled ? true : false,
            vibrate: settings.vibrationEnabled ? [0, 250, 250, 250] : undefined,
        },
        trigger: null, // Send immediately
    });
}

