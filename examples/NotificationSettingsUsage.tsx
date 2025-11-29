/**
 * NOTIFICATION SETTINGS USAGE EXAMPLES
 * 
 * This file demonstrates how to use the NotificationSettingsContext
 * and integrate notification settings throughout the app.
 */

import { useNotificationSettings } from '../contexts/NotificationSettingsContext';
import { sendLocalNotification } from '../services/NotificationService';

// ============================================================
// EXAMPLE 1: Using notification settings in a component
// ============================================================

export function ExampleComponent() {
    const {
        reminderNotifications,
        dailyBriefing,
        smartSuggestions,
        taskDueAlerts,
        doNotDisturbEnabled,
        isInDoNotDisturb,
        updateSetting,
    } = useNotificationSettings();

    const handleSendReminder = async () => {
        // The NotificationService will automatically check if:
        // 1. Reminder notifications are enabled
        // 2. DND is not active
        // 3. Sound/vibration settings
        // 4. Preview settings
        await sendLocalNotification(
            'Task Reminder',
            'Don\'t forget to complete your task!',
            'reminder' // Type is checked against reminderNotifications setting
        );
    };

    const handleSendBriefing = async () => {
        await sendLocalNotification(
            'Good Morning',
            'Here\'s your daily briefing...',
            'briefing' // Type is checked against dailyBriefing setting
        );
    };

    const handleSendSuggestion = async () => {
        await sendLocalNotification(
            'Smart Suggestion',
            'Based on your activity, you might want to...',
            'suggestion' // Type is checked against smartSuggestions setting
        );
    };

    const handleSendTaskDue = async () => {
        await sendLocalNotification(
            'Task Due',
            'Your task "Project Review" is due now!',
            'taskDue' // Type is checked against taskDueAlerts setting
        );
    };

    // Check if we're in DND before showing UI elements
    const isDND = isInDoNotDisturb();

    return null; // Component implementation
}

// ============================================================
// EXAMPLE 2: Background task integration
// ============================================================

export async function exampleBackgroundTask() {
    // When sending notifications from background tasks,
    // simply pass the notification type as the third parameter.
    // The NotificationService will handle all the settings checks.

    // Example: Daily morning briefing
    await sendLocalNotification(
        'Good Morning!',
        'You have 3 tasks scheduled for today.',
        'briefing'
    );

    // Example: Smart suggestion
    await sendLocalNotification(
        'Productivity Tip',
        'You tend to be most productive in the morning. Consider scheduling important tasks then.',
        'suggestion'
    );

    // Example: Task due alert
    await sendLocalNotification(
        'Task Due Soon',
        'Your task "Team Meeting Prep" is due in 30 minutes.',
        'taskDue'
    );

    // Example: General reminder
    await sendLocalNotification(
        'Reminder',
        'Time to take a break and stretch!',
        'reminder'
    );
}

// ============================================================
// EXAMPLE 3: Checking settings before performing actions
// ============================================================

export async function exampleConditionalLogic() {
    // You can also manually check settings if needed
    const settings = await import('../contexts/NotificationSettingsContext').then(
        m => m.useNotificationSettings()
    );

    // Only schedule morning briefing if enabled
    if (settings.dailyBriefing) {
        // Schedule briefing...
    }

    // Only send suggestions if enabled
    if (settings.smartSuggestions) {
        // Generate and send suggestion...
    }

    // Check if in DND before showing notification UI
    if (settings.isInDoNotDisturb()) {
        console.log('In DND mode, suppressing notification UI');
        return;
    }
}

// ============================================================
// EXAMPLE 4: Updating settings programmatically
// ============================================================

export function ExampleSettingsUpdate() {
    const { updateSetting } = useNotificationSettings();

    const enableAllNotifications = async () => {
        await updateSetting('reminderNotifications', true);
        await updateSetting('dailyBriefing', true);
        await updateSetting('smartSuggestions', true);
        await updateSetting('taskDueAlerts', true);
    };

    const enableQuietHours = async () => {
        await updateSetting('doNotDisturbEnabled', true);
        await updateSetting('doNotDisturbStart', '22:00');
        await updateSetting('doNotDisturbEnd', '07:00');
    };

    const disableSound = async () => {
        await updateSetting('soundEnabled', false);
    };

    return null; // Component implementation
}

// ============================================================
// EXAMPLE 5: How NotificationService processes settings
// ============================================================

/*
When you call:
  sendLocalNotification('Title', 'Body', 'reminder')

The NotificationService automatically:

1. Loads settings from AsyncStorage
2. Checks if 'reminderNotifications' is enabled
   - If false, notification is suppressed
3. Checks if currently in DND time range
   - If yes, notification is suppressed
4. Applies notification preview setting
   - If false, body becomes "Syno notification — preview hidden."
5. Applies sound setting
   - If false, sound is disabled
6. Applies vibration setting
   - If false, vibration is disabled
7. Sends the notification with all settings applied

This means you don't need to manually check settings in most cases!
Just pass the notification type and let the service handle it.
*/

// ============================================================
// EXAMPLE 6: DND time range logic
// ============================================================

/*
DND handles overnight ranges correctly:

Example 1: Overnight DND (22:00 to 07:00)
- At 23:00: IN DND (after start)
- At 02:00: IN DND (before end)
- At 08:00: NOT in DND (after end)
- At 21:00: NOT in DND (before start)

Example 2: Same-day DND (12:00 to 14:00)
- At 11:00: NOT in DND
- At 12:30: IN DND
- At 15:00: NOT in DND

The isInDoNotDisturb() function handles both cases automatically.
*/
