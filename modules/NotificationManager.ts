import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const REMINDER_MAPPING_KEY = 'syno_reminder_mapping';

// Configure notification handler
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    } as Notifications.NotificationBehavior),
});

export async function initNotifications(onForegroundNotification?: (body: string) => void) {
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    // Handle foreground notifications
    Notifications.addNotificationReceivedListener(notification => {
        const body = notification.request.content.body;
        if (body && onForegroundNotification) {
            onForegroundNotification(body);
        }
    });

    // Handle background notification taps
    Notifications.addNotificationResponseReceivedListener(response => {
        // Deep link handling is automatic via expo-linking if configured
        // or we can handle specific logic here.
        // For now, just bringing app to foreground is enough.
    });
}

export async function requestPermissions(): Promise<{ granted: boolean }> {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }

    return { granted: finalStatus === 'granted' };
}

export async function scheduleReminderLocal(reminderId: string, body: string, timestamp: number) {
    try {
        // 1. Schedule notification
        const trigger = new Date(timestamp);

        // Ensure trigger is in the future
        if (trigger.getTime() <= Date.now()) {
            console.log('[NotificationManager] Timestamp is in the past, skipping schedule');
            return;
        }

        const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
                title: "Syno Reminder",
                body: body,
                data: { reminderId },
                sound: true,
            },
            trigger: trigger as unknown as Notifications.NotificationTriggerInput, // Type assertion for compatibility
        });

        // 2. Store mapping
        await saveMapping(reminderId, notificationId);
        console.log(`[NotificationManager] Scheduled reminder ${reminderId} (local: ${notificationId}) at ${trigger.toISOString()}`);

    } catch (error) {
        console.error('[NotificationManager] Failed to schedule reminder:', error);
    }
}

export async function cancelReminderLocal(reminderId: string) {
    try {
        const mapping = await getMapping();
        const notificationId = mapping[reminderId];

        if (notificationId) {
            await Notifications.cancelScheduledNotificationAsync(notificationId);
            delete mapping[reminderId];
            await AsyncStorage.setItem(REMINDER_MAPPING_KEY, JSON.stringify(mapping));
            console.log(`[NotificationManager] Canceled reminder ${reminderId} (local: ${notificationId})`);
        }
    } catch (error) {
        console.error('[NotificationManager] Failed to cancel reminder:', error);
    }
}

export async function cancelAllReminders() {
    try {
        await Notifications.cancelAllScheduledNotificationsAsync();
        await AsyncStorage.removeItem(REMINDER_MAPPING_KEY);
        console.log('[NotificationManager] Canceled all reminders');
    } catch (error) {
        console.error('[NotificationManager] Failed to cancel all reminders:', error);
    }
}

export async function resyncAllRemindersFromBackend() {
    // Placeholder for backend sync logic
    // In a real app, this would fetch from an API and reconcile local notifications
    console.log('[NotificationManager] Syncing reminders from backend...');

    // Example:
    // const backendReminders = await fetchReminders();
    // const localReminders = await Notifications.getAllScheduledNotificationsAsync();
    // ... logic to cancel obsolete and schedule new ...
}

// Helper functions for mapping storage
async function getMapping(): Promise<Record<string, string>> {
    try {
        const json = await AsyncStorage.getItem(REMINDER_MAPPING_KEY);
        return json ? JSON.parse(json) : {};
    } catch {
        return {};
    }
}

async function saveMapping(reminderId: string, notificationId: string) {
    const mapping = await getMapping();
    mapping[reminderId] = notificationId;
    await AsyncStorage.setItem(REMINDER_MAPPING_KEY, JSON.stringify(mapping));
}
