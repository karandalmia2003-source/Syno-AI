import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Memory, Reminder, Task } from '../types/data';

// Storage keys
const TASKS_KEY = 'syno_tasks';
const REMINDERS_KEY = 'syno_reminders';
const MEMORIES_KEY = 'syno_memories';
const SENSITIVE_MEMORY_PREFIX = 'memory_';

// Sensitive keywords for memory encryption
const SENSITIVE_KEYWORDS = [
    'password', 'login', 'account', 'secret', 'bank',
    'wifi', 'otp', 'pin', 'credit', 'ssn', 'passport'
];

// Helper: Check if memory content is sensitive
function isSensitiveMemory(content: string): boolean {
    const lowerContent = content.toLowerCase();
    return SENSITIVE_KEYWORDS.some(keyword => lowerContent.includes(keyword));
}

// ==================== TASKS ====================

export async function saveTasksLocal(tasks: Task[]): Promise<void> {
    try {
        const json = JSON.stringify(tasks);
        await AsyncStorage.setItem(TASKS_KEY, json);
        console.log(`[LocalCache] Saved ${tasks.length} tasks`);
    } catch (error) {
        console.error('[LocalCache] Failed to save tasks:', error);
        throw error;
    }
}

export async function loadTasksLocal(): Promise<Task[]> {
    try {
        const json = await AsyncStorage.getItem(TASKS_KEY);
        if (!json) return [];

        const tasks = JSON.parse(json);
        if (!Array.isArray(tasks)) {
            console.warn('[LocalCache] Invalid tasks data, returning empty array');
            return [];
        }

        console.log(`[LocalCache] Loaded ${tasks.length} tasks`);
        return tasks;
    } catch (error) {
        console.error('[LocalCache] Failed to load tasks:', error);
        // Return empty array on corrupted data
        return [];
    }
}

// ==================== REMINDERS ====================

export async function saveRemindersLocal(reminders: Reminder[]): Promise<void> {
    try {
        const json = JSON.stringify(reminders);
        await AsyncStorage.setItem(REMINDERS_KEY, json);
        console.log(`[LocalCache] Saved ${reminders.length} reminders`);
    } catch (error) {
        console.error('[LocalCache] Failed to save reminders:', error);
        throw error;
    }
}

export async function loadRemindersLocal(): Promise<Reminder[]> {
    try {
        const json = await AsyncStorage.getItem(REMINDERS_KEY);
        if (!json) return [];

        const reminders = JSON.parse(json);
        if (!Array.isArray(reminders)) {
            console.warn('[LocalCache] Invalid reminders data, returning empty array');
            return [];
        }

        console.log(`[LocalCache] Loaded ${reminders.length} reminders`);
        return reminders;
    } catch (error) {
        console.error('[LocalCache] Failed to load reminders:', error);
        return [];
    }
}

// ==================== MEMORIES ====================

export async function saveMemoriesLocal(memories: Memory[]): Promise<void> {
    try {
        const publicMemories: Memory[] = [];

        // Separate sensitive and public memories
        for (const memory of memories) {
            if (memory.isSensitive || isSensitiveMemory(memory.content)) {
                // Store sensitive memory in SecureStore
                const key = `${SENSITIVE_MEMORY_PREFIX}${memory.id}`;
                await SecureStore.setItemAsync(key, JSON.stringify(memory));

                // Add reference to public list
                publicMemories.push({
                    ...memory,
                    content: '[ENCRYPTED]',
                    isSensitive: true,
                });
            } else {
                publicMemories.push(memory);
            }
        }

        // Store public/reference list in AsyncStorage
        const json = JSON.stringify(publicMemories);
        await AsyncStorage.setItem(MEMORIES_KEY, json);
        console.log(`[LocalCache] Saved ${memories.length} memories (${memories.length - publicMemories.length} encrypted)`);
    } catch (error) {
        console.error('[LocalCache] Failed to save memories:', error);
        throw error;
    }
}

export async function loadMemoriesLocal(): Promise<Memory[]> {
    try {
        const json = await AsyncStorage.getItem(MEMORIES_KEY);
        if (!json) return [];

        const memories = JSON.parse(json);
        if (!Array.isArray(memories)) {
            console.warn('[LocalCache] Invalid memories data, returning empty array');
            return [];
        }

        // Decrypt sensitive memories
        const decryptedMemories: Memory[] = [];
        for (const memory of memories) {
            if (memory.isSensitive && memory.content === '[ENCRYPTED]') {
                try {
                    const key = `${SENSITIVE_MEMORY_PREFIX}${memory.id}`;
                    const encryptedJson = await SecureStore.getItemAsync(key);
                    if (encryptedJson) {
                        const decrypted = JSON.parse(encryptedJson);
                        decryptedMemories.push(decrypted);
                    } else {
                        // Encrypted data missing, keep reference
                        decryptedMemories.push(memory);
                    }
                } catch (error) {
                    console.error(`[LocalCache] Failed to decrypt memory ${memory.id}:`, error);
                    decryptedMemories.push(memory);
                }
            } else {
                decryptedMemories.push(memory);
            }
        }

        console.log(`[LocalCache] Loaded ${decryptedMemories.length} memories`);
        return decryptedMemories;
    } catch (error) {
        console.error('[LocalCache] Failed to load memories:', error);
        return [];
    }
}

// ==================== CLEAR ALL ====================

export async function clearAllLocal(): Promise<void> {
    try {
        await AsyncStorage.multiRemove([TASKS_KEY, REMINDERS_KEY, MEMORIES_KEY]);

        // Clear sensitive memories from SecureStore
        // Note: SecureStore doesn't have a "list all keys" method,
        // so we rely on the memories list to know which ones to delete
        const memories = await loadMemoriesLocal();
        for (const memory of memories) {
            if (memory.isSensitive) {
                const key = `${SENSITIVE_MEMORY_PREFIX}${memory.id}`;
                await SecureStore.deleteItemAsync(key);
            }
        }

        console.log('[LocalCache] Cleared all local data');
    } catch (error) {
        console.error('[LocalCache] Failed to clear local data:', error);
        throw error;
    }
}
