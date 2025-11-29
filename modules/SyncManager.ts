import AsyncStorage from '@react-native-async-storage/async-storage';
import { Memory, PendingAction, Reminder, Task } from '../types/data';
import * as LocalCache from './LocalCache';
import { isOnline } from './NetworkStatus';
import * as NotificationManager from './NotificationManager';

// Storage key for pending actions
const PENDING_ACTIONS_KEY = 'syno_pending_actions';

// Backend endpoints
const ASSISTANT_API_URL = 'https://kvddd.app.n8n.cloud/webhook/assistant';

// Helper to call Assistant API
async function callAssistantApi(payload: any): Promise<any> {
    try {
        // Get user ID from storage
        const userJson = await AsyncStorage.getItem('syno_user');
        let userId = 'anonymous';

        if (userJson) {
            const user = JSON.parse(userJson);
            userId = user.id;
        }

        const response = await fetch(ASSISTANT_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId,
                timestamp: new Date().toISOString(),
                ...payload
            }),
        });

        if (!response.ok) {
            throw new Error(`Backend error: ${response.statusText}`);
        }

        return await response.json();
    } catch (error) {
        console.error('[SyncManager] API call error:', error);
        throw error;
    }
}

// ==================== PENDING ACTIONS ====================

export async function queuePendingAction(action: Omit<PendingAction, 'id' | 'timestamp'>): Promise<void> {
    try {
        const pendingAction: PendingAction = {
            ...action,
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            timestamp: Date.now(),
        };

        const existing = await loadPendingActions();
        existing.push(pendingAction);

        await AsyncStorage.setItem(PENDING_ACTIONS_KEY, JSON.stringify(existing));
        console.log(`[SyncManager] Queued pending action: ${action.type}`);
    } catch (error) {
        console.error('[SyncManager] Failed to queue pending action:', error);
    }
}

async function loadPendingActions(): Promise<PendingAction[]> {
    try {
        const json = await AsyncStorage.getItem(PENDING_ACTIONS_KEY);
        if (!json) return [];

        const actions = JSON.parse(json);
        return Array.isArray(actions) ? actions : [];
    } catch (error) {
        console.error('[SyncManager] Failed to load pending actions:', error);
        return [];
    }
}

async function clearPendingActions(): Promise<void> {
    await AsyncStorage.removeItem(PENDING_ACTIONS_KEY);
}

export async function processPendingActions(): Promise<void> {
    if (!isOnline()) {
        console.log('[SyncManager] Offline, skipping pending actions');
        return;
    }

    const actions = await loadPendingActions();
    if (actions.length === 0) {
        console.log('[SyncManager] No pending actions to process');
        return;
    }

    console.log(`[SyncManager] Processing ${actions.length} pending actions`);

    const failedActions: PendingAction[] = [];

    for (const action of actions) {
        try {
            await processSingleAction(action);
        } catch (error) {
            console.error(`[SyncManager] Failed to process action ${action.id}:`, error);
            failedActions.push(action);
        }
    }

    // Keep failed actions for retry
    if (failedActions.length > 0) {
        await AsyncStorage.setItem(PENDING_ACTIONS_KEY, JSON.stringify(failedActions));
        console.log(`[SyncManager] ${failedActions.length} actions failed, will retry later`);
    } else {
        await clearPendingActions();
        console.log('[SyncManager] All pending actions processed successfully');
    }
}

async function processSingleAction(action: PendingAction): Promise<void> {
    switch (action.type) {
        case 'create-task':
            await callAssistantApi({
                intent: 'create_task',
                ...action.payload
            });
            break;

        case 'update-task':
            await callAssistantApi({
                intent: 'update_task',
                ...action.payload
            });
            break;

        case 'delete-task':
            await callAssistantApi({
                intent: 'delete_task',
                id: action.payload.id
            });
            break;

        case 'create-reminder':
            await callAssistantApi({
                intent: 'create_reminder',
                ...action.payload
            });
            break;

        case 'delete-reminder':
            await callAssistantApi({
                intent: 'delete_reminder',
                id: action.payload.id
            });
            break;

        case 'save-memory':
            await callAssistantApi({
                intent: 'save_memory',
                ...action.payload
            });
            break;
    }
}

// ==================== SYNC LOGIC ====================

function mergeWithConflictResolution<T extends { id: string; updatedAt: number }>(
    local: T[],
    remote: T[]
): T[] {
    const merged = new Map<string, T>();

    // Add all remote items
    remote.forEach(item => merged.set(item.id, item));

    // Merge local items, resolving conflicts by updatedAt
    local.forEach(localItem => {
        const remoteItem = merged.get(localItem.id);

        if (!remoteItem) {
            // Local-only item (created offline)
            merged.set(localItem.id, localItem);
        } else if (localItem.updatedAt > remoteItem.updatedAt) {
            // Local is newer, keep local
            merged.set(localItem.id, localItem);
            console.log(`[SyncManager] Conflict resolved: local wins for ${localItem.id}`);
        }
        // Otherwise keep remote (already in map)
    });

    return Array.from(merged.values());
}

export async function syncTasks(): Promise<void> {
    if (!isOnline()) {
        console.log('[SyncManager] Offline, skipping task sync');
        return;
    }

    try {
        console.log('[SyncManager] Syncing tasks...');

        // Load local tasks
        const localTasks = await LocalCache.loadTasksLocal();

        // Fetch remote tasks
        const data = await callAssistantApi({ intent: 'list_tasks' });
        const remoteTasks: Task[] = data.tasks || [];

        // Merge with conflict resolution
        const mergedTasks = mergeWithConflictResolution(localTasks, remoteTasks);

        // Save merged result
        await LocalCache.saveTasksLocal(mergedTasks);

        console.log(`[SyncManager] Tasks synced: ${mergedTasks.length} total`);
    } catch (error) {
        console.error('[SyncManager] Failed to sync tasks:', error);
        throw error;
    }
}

export async function syncReminders(): Promise<void> {
    if (!isOnline()) {
        console.log('[SyncManager] Offline, skipping reminder sync');
        return;
    }

    try {
        console.log('[SyncManager] Syncing reminders...');

        // Load local reminders
        const localReminders = await LocalCache.loadRemindersLocal();

        // Fetch remote reminders
        const data = await callAssistantApi({ intent: 'list_reminders' });
        const remoteReminders: Reminder[] = data.reminders || [];

        // Merge with conflict resolution
        const mergedReminders = mergeWithConflictResolution(localReminders, remoteReminders);

        // Save merged result
        await LocalCache.saveRemindersLocal(mergedReminders);

        // Update notification schedule
        await syncReminderNotifications(mergedReminders);

        console.log(`[SyncManager] Reminders synced: ${mergedReminders.length} total`);
    } catch (error) {
        console.error('[SyncManager] Failed to sync reminders:', error);
        throw error;
    }
}

async function syncReminderNotifications(reminders: Reminder[]): Promise<void> {
    try {
        // Cancel all existing notifications
        // (NotificationManager should have a method for this, or we track them)

        // Schedule active reminders
        for (const reminder of reminders) {
            if (!reminder.completed && reminder.timestamp > Date.now()) {
                await NotificationManager.scheduleReminderLocal(
                    reminder.id,
                    reminder.message,
                    reminder.timestamp
                );
            }
        }

        console.log('[SyncManager] Reminder notifications updated');
    } catch (error) {
        console.error('[SyncManager] Failed to sync reminder notifications:', error);
    }
}

export async function syncMemories(): Promise<void> {
    if (!isOnline()) {
        console.log('[SyncManager] Offline, skipping memory sync');
        return;
    }

    try {
        console.log('[SyncManager] Syncing memories...');

        // Load local memories
        const localMemories = await LocalCache.loadMemoriesLocal();

        // Fetch remote memories
        // Note: 'list_memories' intent might need to be supported by backend
        // If not, we might only be able to push local memories or query specific ones
        // For now assuming list_memories exists or we skip full sync
        const data = await callAssistantApi({ intent: 'list_memories' });
        const remoteMemories: Memory[] = data.memories || [];

        // Merge with conflict resolution
        const mergedMemories = mergeWithConflictResolution(localMemories, remoteMemories);

        // Save merged result
        await LocalCache.saveMemoriesLocal(mergedMemories);

        console.log(`[SyncManager] Memories synced: ${mergedMemories.length} total`);
    } catch (error) {
        console.error('[SyncManager] Failed to sync memories:', error);
        // Don't throw here to allow other syncs to proceed
    }
}

export async function syncAllData(): Promise<void> {
    if (!isOnline()) {
        console.log('[SyncManager] Offline, skipping sync');
        return;
    }

    console.log('[SyncManager] Starting full sync...');

    try {
        // Process pending actions first
        await processPendingActions();

        // Sync all data types
        await Promise.all([
            syncTasks(),
            syncReminders(),
            syncMemories(),
        ]);

        console.log('[SyncManager] Full sync completed');
    } catch (error) {
        console.error('[SyncManager] Full sync failed:', error);
        throw error;
    }
}
