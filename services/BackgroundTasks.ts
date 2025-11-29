import * as BackgroundFetch from 'expo-background-fetch';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { SynoStorage } from '../utils/SynoStorage';
import { registerForPushNotificationsAsync, sendLocalNotification } from './NotificationService';

const LOCATION_TASK_NAME = 'syno-location-task';
const REMINDER_TASK_NAME = 'syno-reminder-task';

// 1. Define Location Task
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }: any) => {
    if (error) {
        console.error('Location task error:', error);
        return;
    }

    if (data) {
        const { locations } = data;
        if (locations && locations.length > 0) {
            const location = locations[0];

            // Save to storage
            await SynoStorage.set('last_background_location', {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                timestamp: Date.now(),
            });

            console.log('[Background] Location updated:', location.coords.latitude, location.coords.longitude);
        }
    }
});

// 2. Define Reminder Task
TaskManager.defineTask(REMINDER_TASK_NAME, async () => {
    try {
        const now = Date.now();
        const reminders = (await SynoStorage.get('reminders')) || [];
        let hasUpdates = false;

        const updatedReminders = reminders.map((reminder: any) => {
            if (!reminder.completed && reminder.dueDate && reminder.dueDate <= now) {
                // Send notification with type - NotificationService will check settings
                sendLocalNotification(
                    'Reminder Due',
                    `Hey, quick reminder: ${reminder.title}`,
                    'reminder' // Notification type
                );

                hasUpdates = true;
                return { ...reminder, completed: true };
            }
            return reminder;
        });

        if (hasUpdates) {
            await SynoStorage.replaceList('reminders', updatedReminders);
            console.log('[Background] Reminders processed');
            return BackgroundFetch.BackgroundFetchResult.NewData;
        }

        return BackgroundFetch.BackgroundFetchResult.NoData;
    } catch (error) {
        console.error('Reminder task error:', error);
        return BackgroundFetch.BackgroundFetchResult.Failed;
    }
});

// 3. Register Tasks Function
export async function registerBackgroundTasks() {
    try {
        // Register Notifications
        await registerForPushNotificationsAsync();

        // Register Location Task
        try {
            const { status: locationStatus } = await Location.requestBackgroundPermissionsAsync();
            if (locationStatus === 'granted') {
                await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
                    accuracy: Location.Accuracy.Balanced,
                    timeInterval: 60000, // 60 seconds
                    distanceInterval: 100, // 100 meters
                    deferredUpdatesInterval: 60000,
                    deferredUpdatesDistance: 100,
                    foregroundService: {
                        notificationTitle: "Syno is active",
                        notificationBody: "Tracking location in background",
                    },
                });
                console.log('Location task registered');
            }
        } catch (locationError) {
            console.warn('[BackgroundTasks] Failed to register location task. Check Info.plist keys:', locationError);
        }

        // Register Reminder Task (Background Fetch)
        await BackgroundFetch.registerTaskAsync(REMINDER_TASK_NAME, {
            minimumInterval: 60 * 15, // 15 minutes (minimum allowed by iOS)
            stopOnTerminate: false,
            startOnBoot: true,
        });
        console.log('Reminder task registered');

    } catch (error) {
        console.error('Failed to register background tasks:', error);
    }
}
