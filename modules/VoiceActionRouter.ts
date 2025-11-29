/**
 * Voice Action Router
 * 
 * Classifies voice commands and routes them to appropriate backend actions
 * Now with offline-first support via DataContext
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { isOnline } from './NetworkStatus';

// Backend endpoints
const ASSISTANT_API_URL = 'https://kvddd.app.n8n.cloud/webhook/assistant';

export type VoiceActionResult = {
    action: string;
    success: boolean;
    message: string;
    data?: any;
    offline?: boolean;
};

// Callback type for data operations (injected from DataContext)
export type DataCallbacks = {
    addTask?: (task: any) => Promise<void>;
    addReminder?: (reminder: any) => Promise<void>;
    addMemory?: (memory: any) => Promise<void>;
    getTasks?: () => any[];
    getReminders?: () => any[];
    getMemories?: () => any[];
};

let dataCallbacks: DataCallbacks = {};

/**
 * Initialize VoiceActionRouter with DataContext callbacks
 */
export function initVoiceActionRouter(callbacks: DataCallbacks) {
    dataCallbacks = callbacks;
}

/**
 * Process voice command and route to appropriate action
 */
export async function processVoiceCommand(text: string): Promise<VoiceActionResult> {
    const lowerText = text.toLowerCase().trim();

    if (__DEV__) {
        console.log('[VoiceActionRouter] Processing command:', text);
    }

    try {
        // 1. Task Creation
        if (isTaskCreation(lowerText)) {
            return await createTask(text, lowerText);
        }

        // 2. Reminder Creation
        if (isReminderCreation(lowerText)) {
            return await createReminder(text, lowerText);
        }

        // 3. Memory Save
        if (isMemorySave(lowerText)) {
            return await saveMemory(text, lowerText);
        }

        // 4. Memory Recall
        if (isMemoryRecall(lowerText)) {
            return await recallMemory(text, lowerText);
        }

        // 5. List Tasks
        if (isListTasks(lowerText)) {
            return await listTasks();
        }

        // 6. List Reminders
        if (isListReminders(lowerText)) {
            return await listReminders();
        }

        // 7. Fallback to General Q&A
        return await generalQA(text);

    } catch (error) {
        if (__DEV__) {
            console.error('[VoiceActionRouter] Error:', error);
        }

        return {
            action: 'error',
            success: false,
            message: "Sorry, I couldn't process that. Please try again.",
        };
    }
}

// ============================================================
// INTENT CLASSIFICATION
// ============================================================

function isTaskCreation(text: string): boolean {
    const patterns = [
        /add\s+(a\s+)?task/i,
        /create\s+(a\s+)?task/i,
        /new\s+task/i,
        /to[\s-]?do/i,
        /i\s+need\s+to/i,
        /put\s+on\s+my\s+list/i,
        /add\s+to\s+my\s+list/i,
    ];

    return patterns.some(pattern => pattern.test(text));
}

function isReminderCreation(text: string): boolean {
    const patterns = [
        /remind\s+me/i,
        /set\s+(a\s+)?reminder/i,
        /create\s+(a\s+)?reminder/i,
        /at\s+\d+\s*(am|pm)/i,
        /tomorrow/i,
        /next\s+week/i,
        /in\s+\d+\s+(hour|minute|day)/i,
    ];

    return patterns.some(pattern => pattern.test(text));
}

function isMemorySave(text: string): boolean {
    const patterns = [
        /remember\s+that/i,
        /save\s+this/i,
        /store\s+this/i,
        /note\s+that/i,
        /(syno\s+)?please\s+remember/i,
        /keep\s+in\s+mind/i,
        /don't\s+forget/i,
    ];

    return patterns.some(pattern => pattern.test(text));
}

function isMemoryRecall(text: string): boolean {
    const patterns = [
        /what\s+did\s+i\s+tell\s+you\s+about/i,
        /what\s+do\s+you\s+remember\s+about/i,
        /when\s+did\s+i\s+say/i,
        /recall/i,
        /what\s+was\s+that\s+thing/i,
        /do\s+you\s+remember/i,
    ];

    return patterns.some(pattern => pattern.test(text));
}

function isListTasks(text: string): boolean {
    const patterns = [
        /what\s+do\s+i\s+have\s+today/i,
        /show\s+my\s+tasks/i,
        /list\s+my\s+tasks/i,
        /what'?s\s+due/i,
        /what'?s\s+on\s+my\s+list/i,
        /my\s+to[\s-]?do/i,
    ];

    return patterns.some(pattern => pattern.test(text));
}

function isListReminders(text: string): boolean {
    const patterns = [
        /what\s+reminders\s+do\s+i\s+have/i,
        /show\s+my\s+reminders/i,
        /list\s+my\s+reminders/i,
        /what'?s\s+coming\s+up/i,
        /upcoming\s+reminders/i,
    ];

    return patterns.some(pattern => pattern.test(text));
}

// ============================================================
// API HELPER
// ============================================================

// Helper function moved to end of file and exported


// ============================================================
// ACTION HANDLERS
// ============================================================

async function createTask(originalText: string, lowerText: string): Promise<VoiceActionResult> {
    // Extract task description
    const taskText = extractTaskText(originalText, lowerText);

    if (__DEV__) {
        console.log('[VoiceActionRouter] Creating task:', taskText);
    }

    // Check if offline
    if (!isOnline()) {
        if (dataCallbacks.addTask) {
            try {
                await dataCallbacks.addTask({
                    title: taskText,
                    completed: false,
                });

                return {
                    action: 'task',
                    success: true,
                    message: `Got it — I'll sync "${taskText}" when you're online.`,
                    offline: true,
                };
            } catch (error) {
                console.error('[VoiceActionRouter] Offline task creation error:', error);
                return {
                    action: 'task',
                    success: false,
                    message: "I couldn't save that task. Please try again.",
                    offline: true,
                };
            }
        }
    }

    try {
        const data = await callAssistantApi({
            intent: 'create_task',
            text: taskText,
        });

        // Also save to local cache via DataContext
        if (dataCallbacks.addTask) {
            await dataCallbacks.addTask({
                title: taskText,
                completed: false,
                ...data,
            });
        }

        return {
            action: 'task',
            success: true,
            message: data.message || `Okay, I added "${taskText}" to your tasks.`,
            data,
        };
    } catch (error) {
        if (__DEV__) {
            console.error('[VoiceActionRouter] Task creation error:', error);
        }

        return {
            action: 'task',
            success: false,
            message: "I couldn't add that task right now. Please try again.",
        };
    }
}

async function createReminder(originalText: string, lowerText: string): Promise<VoiceActionResult> {
    // Extract reminder details
    const { message, datetime } = extractReminderDetails(originalText, lowerText);

    if (__DEV__) {
        console.log('[VoiceActionRouter] Creating reminder:', { message, datetime });
    }

    try {
        const data = await callAssistantApi({
            intent: 'create_reminder',
            message,
            datetime,
        });

        // Also save to local cache via DataContext
        if (dataCallbacks.addReminder) {
            await dataCallbacks.addReminder({
                message,
                timestamp: datetime, // Simplified mapping
                ...data,
            });
        }

        return {
            action: 'reminder',
            success: true,
            message: data.message || `Got it, I'll remind you ${datetime ? `at ${datetime}` : 'about that'}.`,
            data,
        };
    } catch (error) {
        if (__DEV__) {
            console.error('[VoiceActionRouter] Reminder creation error:', error);
        }

        return {
            action: 'reminder',
            success: false,
            message: "I couldn't set that reminder right now. Please try again.",
        };
    }
}

async function saveMemory(originalText: string, lowerText: string): Promise<VoiceActionResult> {
    // Extract memory content
    const memoryText = extractMemoryText(originalText, lowerText);

    if (__DEV__) {
        console.log('[VoiceActionRouter] Saving memory:', memoryText);
    }

    try {
        const data = await callAssistantApi({
            intent: 'save_memory',
            text: memoryText,
        });

        // Also save to local cache via DataContext
        if (dataCallbacks.addMemory) {
            await dataCallbacks.addMemory({
                content: memoryText,
                category: 'general',
                ...data,
            });
        }

        return {
            action: 'memory-save',
            success: true,
            message: data.message || "Got it, I'll remember that.",
            data,
        };
    } catch (error) {
        if (__DEV__) {
            console.error('[VoiceActionRouter] Memory save error:', error);
        }

        return {
            action: 'memory-save',
            success: false,
            message: "I couldn't save that memory right now. Please try again.",
        };
    }
}

async function recallMemory(originalText: string, lowerText: string): Promise<VoiceActionResult> {
    // Extract query
    const query = extractRecallQuery(originalText, lowerText);

    if (__DEV__) {
        console.log('[VoiceActionRouter] Recalling memory:', query);
    }

    try {
        const data = await callAssistantApi({
            intent: 'recall_memory',
            query,
        });

        const message = data.memory || data.message || "I don't have any memories about that.";

        return {
            action: 'memory-recall',
            success: true,
            message,
            data,
        };
    } catch (error) {
        if (__DEV__) {
            console.error('[VoiceActionRouter] Memory recall error:', error);
        }

        return {
            action: 'memory-recall',
            success: false,
            message: "I couldn't recall that memory right now. Please try again.",
        };
    }
}

async function listTasks(): Promise<VoiceActionResult> {
    if (__DEV__) {
        console.log('[VoiceActionRouter] Listing tasks');
    }

    try {
        const data = await callAssistantApi({
            intent: 'list_tasks',
        });

        const count = data.tasks?.length || 0;
        const message = data.message || (count > 0
            ? `You have ${count} task${count > 1 ? 's' : ''}: ${data.tasks.slice(0, 3).map((t: any) => t.title).join(', ')}`
            : "You don't have any tasks right now.");

        return {
            action: 'list-tasks',
            success: true,
            message,
            data,
        };
    } catch (error) {
        if (__DEV__) {
            console.error('[VoiceActionRouter] List tasks error:', error);
        }

        return {
            action: 'list-tasks',
            success: false,
            message: "I couldn't get your tasks right now. Please try again.",
        };
    }
}

async function listReminders(): Promise<VoiceActionResult> {
    if (__DEV__) {
        console.log('[VoiceActionRouter] Listing reminders');
    }

    try {
        const data = await callAssistantApi({
            intent: 'list_reminders',
        });

        const count = data.reminders?.length || 0;
        const message = data.message || (count > 0
            ? `You have ${count} reminder${count > 1 ? 's' : ''} coming up.`
            : "You don't have any reminders set.");

        return {
            action: 'list-reminders',
            success: true,
            message,
            data,
        };
    } catch (error) {
        if (__DEV__) {
            console.error('[VoiceActionRouter] List reminders error:', error);
        }

        return {
            action: 'list-reminders',
            success: false,
            message: "I couldn't get your reminders right now. Please try again.",
        };
    }
}

async function generalQA(text: string): Promise<VoiceActionResult> {
    if (__DEV__) {
        console.log('[VoiceActionRouter] General Q&A:', text);
    }

    try {
        const data = await callAssistantApi({
            intent: 'general_qa',
            question: text,
        });

        return {
            action: 'qa',
            success: true,
            message: data.answer || data.message || "I'm not sure about that.",
            data,
        };
    } catch (error) {
        if (__DEV__) {
            console.error('[VoiceActionRouter] Q&A error:', error);
        }

        return {
            action: 'qa',
            success: false,
            message: "I couldn't answer that right now. Please try again.",
        };
    }
}

// ============================================================
// TEXT EXTRACTION HELPERS
// ============================================================

function extractTaskText(original: string, lower: string): string {
    // Remove trigger phrases
    let text = original;
    const triggers = [
        /add\s+(a\s+)?task\s+(to\s+)?/i,
        /create\s+(a\s+)?task\s+(to\s+)?/i,
        /new\s+task\s+(to\s+)?/i,
        /i\s+need\s+to\s+/i,
        /put\s+on\s+my\s+list\s+/i,
        /add\s+to\s+my\s+list\s+/i,
    ];

    for (const trigger of triggers) {
        text = text.replace(trigger, '');
    }

    return text.trim();
}

function extractReminderDetails(original: string, lower: string): { message: string; datetime: string | null } {
    // Simple extraction - can be enhanced with NLP library
    let message = original;
    let datetime: string | null = null;

    // Extract time patterns
    const timeMatch = lower.match(/at\s+(\d+)\s*(am|pm)/i);
    if (timeMatch) {
        datetime = timeMatch[0];
    }

    // Extract relative time
    const relativeMatch = lower.match(/(tomorrow|next\s+week|in\s+\d+\s+(hour|minute|day)s?)/i);
    if (relativeMatch) {
        datetime = relativeMatch[0];
    }

    // Remove trigger phrases
    message = message.replace(/remind\s+me\s+(to\s+)?/i, '');
    message = message.replace(/set\s+(a\s+)?reminder\s+(to\s+)?/i, '');

    if (datetime) {
        message = message.replace(new RegExp(datetime, 'i'), '');
    }

    return { message: message.trim(), datetime };
}

function extractMemoryText(original: string, lower: string): string {
    let text = original;
    const triggers = [
        /remember\s+that\s+/i,
        /save\s+this\s+/i,
        /store\s+this\s+/i,
        /note\s+that\s+/i,
        /(syno\s+)?please\s+remember\s+/i,
        /keep\s+in\s+mind\s+/i,
        /don't\s+forget\s+/i,
    ];

    for (const trigger of triggers) {
        text = text.replace(trigger, '');
    }

    return text.trim();
}

function extractRecallQuery(original: string, lower: string): string {
    let text = original;
    const triggers = [
        /what\s+did\s+i\s+tell\s+you\s+about\s+/i,
        /what\s+do\s+you\s+remember\s+about\s+/i,
        /when\s+did\s+i\s+say\s+/i,
        /do\s+you\s+remember\s+/i,
    ];

    for (const trigger of triggers) {
        text = text.replace(trigger, '');
    }

    return text.trim();
}
/**
 * Helper to call the unified Assistant API
 */
export async function callAssistantApi(payload: any): Promise<any> {
    try {
        if (!isOnline()) {
            throw new Error('No internet connection');
        }

        // Get user ID from storage
        const userJson = await AsyncStorage.getItem('syno_user');
        let userId = 'anonymous';

        if (userJson) {
            const user = JSON.parse(userJson);
            userId = user.id;
        }

        const response = await fetch(ASSISTANT_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                ...payload,
                userId,
                timestamp: new Date().toISOString(),
            }),
        });

        if (!response.ok) {
            throw new Error(`Assistant API error: ${response.statusText}`);
        }

        const text = await response.text();
        try {
            return text ? JSON.parse(text) : {};
        } catch (e) {
            console.error('[VoiceActionRouter] Failed to parse API response:', text);
            throw new Error('Invalid response from Assistant API');
        }
    } catch (error) {
        console.error('[VoiceActionRouter] API call failed:', error);
        throw error;
    }
}
