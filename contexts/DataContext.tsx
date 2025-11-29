import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { isOnline } from '../modules/NetworkStatus';
import { callAssistantApi, initVoiceActionRouter } from '../modules/VoiceActionRouter';
import { Memory, Reminder, Task } from '../types/data';

interface DataContextType {
    tasks: Task[];
    reminders: Reminder[];
    memories: Memory[];
    isLoading: boolean;
    error: string | null;
    refreshTasks: () => Promise<void>;
    refreshReminders: () => Promise<void>;
    refreshMemories: () => Promise<void>;
    refreshAll: () => Promise<void>;
    addManualTask: (title: string) => Promise<void>;
    addManualReminder: (message: string, datetime?: string) => Promise<void>;
    addManualMemory: (content: string) => Promise<void>;
}

const DataContext = createContext<DataContextType>({
    tasks: [],
    reminders: [],
    memories: [],
    isLoading: false,
    error: null,
    refreshTasks: async () => { },
    refreshReminders: async () => { },
    refreshMemories: async () => { },
    refreshAll: async () => { },
    addManualTask: async () => { },
    addManualReminder: async () => { },
    addManualMemory: async () => { },
});

export const useData = () => useContext(DataContext);

interface DataProviderProps {
    children: ReactNode;
}

export function DataProvider({ children }: DataProviderProps) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [memories, setMemories] = useState<Memory[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Initialize VoiceActionRouter callbacks
    useEffect(() => {
        initVoiceActionRouter({
            addTask: async (task) => {
                setTasks(prev => [task, ...prev]);
                await AsyncStorage.setItem('syno_tasks', JSON.stringify([task, ...tasks]));
            },
            addReminder: async (reminder) => {
                setReminders(prev => [reminder, ...prev]);
                await AsyncStorage.setItem('syno_reminders', JSON.stringify([reminder, ...reminders]));
            },
            addMemory: async (memory) => {
                setMemories(prev => [memory, ...prev]);
                await AsyncStorage.setItem('syno_memories', JSON.stringify([memory, ...memories]));
            },
            getTasks: () => tasks,
            getReminders: () => reminders,
            getMemories: () => memories,
        });
    }, [tasks, reminders, memories]);

    // Load cached data on mount
    useEffect(() => {
        loadCachedData();
        refreshAll();
    }, []);

    const loadCachedData = async () => {
        try {
            const cachedTasks = await AsyncStorage.getItem('syno_tasks');
            const cachedReminders = await AsyncStorage.getItem('syno_reminders');
            const cachedMemories = await AsyncStorage.getItem('syno_memories');

            if (cachedTasks) setTasks(JSON.parse(cachedTasks));
            if (cachedReminders) setReminders(JSON.parse(cachedReminders));
            if (cachedMemories) setMemories(JSON.parse(cachedMemories));
        } catch (err) {
            console.error('[DataContext] Failed to load cache:', err);
        }
    };

    const refreshTasks = async () => {
        if (!isOnline()) return;
        try {
            const response = await callAssistantApi({ intent: 'list_tasks' });
            if (response.tasks && Array.isArray(response.tasks)) {
                setTasks(response.tasks);
                await AsyncStorage.setItem('syno_tasks', JSON.stringify(response.tasks));
            }
        } catch (err) {
            console.error('[DataContext] Failed to refresh tasks:', err);
            // Don't set global error to avoid disrupting UI for partial failures
        }
    };

    const refreshReminders = async () => {
        if (!isOnline()) return;
        try {
            const response = await callAssistantApi({ intent: 'list_reminders' });
            if (response.reminders && Array.isArray(response.reminders)) {
                setReminders(response.reminders);
                await AsyncStorage.setItem('syno_reminders', JSON.stringify(response.reminders));
            }
        } catch (err) {
            console.error('[DataContext] Failed to refresh reminders:', err);
        }
    };

    const refreshMemories = async () => {
        if (!isOnline()) return;
        try {
            const response = await callAssistantApi({ intent: 'list_memories' });
            if (response.memories && Array.isArray(response.memories)) {
                setMemories(response.memories);
                await AsyncStorage.setItem('syno_memories', JSON.stringify(response.memories));
            }
        } catch (err) {
            console.error('[DataContext] Failed to refresh memories:', err);
        }
    };

    const refreshAll = async () => {
        setIsLoading(true);
        setError(null);
        try {
            await Promise.all([
                refreshTasks(),
                refreshReminders(),
                refreshMemories()
            ]);
        } catch (err) {
            console.error('[DataContext] Failed to refresh all data:', err);
            setError('Failed to sync data');
        } finally {
            setIsLoading(false);
        }
    };

    const addManualTask = async (title: string) => {
        if (!isOnline()) {
            // Optimistic update for offline support could go here, but for now we'll just error or queue
            // Since we have offline support in VoiceActionRouter, we could reuse logic, but let's keep it simple for now
            // and assume online for manual entry or handle error.
            // Actually, let's allow it and sync later if possible, or just require online for now.
            // Given the requirement, let's try to call API.
        }
        try {
            const response = await callAssistantApi({ intent: 'create_task', text: title });
            // Update local state immediately
            const newTask: Task = {
                id: response.id || Date.now().toString(),
                title: title,
                completed: false,
                createdAt: Date.now(),
                updatedAt: Date.now(),
                ...response
            };
            setTasks(prev => [newTask, ...prev]);
            await AsyncStorage.setItem('syno_tasks', JSON.stringify([newTask, ...tasks]));
        } catch (err) {
            console.error('[DataContext] Failed to add manual task:', err);
            throw err;
        }
    };

    const addManualReminder = async (message: string, datetime?: string) => {
        try {
            const response = await callAssistantApi({
                intent: 'create_reminder',
                message,
                datetime
            });
            const newReminder: Reminder = {
                id: response.id || Date.now().toString(),
                message,
                timestamp: datetime ? new Date(datetime).getTime() : Date.now(),
                completed: false,
                createdAt: Date.now(),
                updatedAt: Date.now(),
                ...response
            };
            setReminders(prev => [newReminder, ...prev]);
            await AsyncStorage.setItem('syno_reminders', JSON.stringify([newReminder, ...reminders]));
        } catch (err) {
            console.error('[DataContext] Failed to add manual reminder:', err);
            throw err;
        }
    };

    const addManualMemory = async (content: string) => {
        try {
            const response = await callAssistantApi({ intent: 'save_memory', text: content });
            const newMemory: Memory = {
                id: response.id || Date.now().toString(),
                content,
                category: 'general',
                createdAt: Date.now(),
                updatedAt: Date.now(),
                ...response
            };
            setMemories(prev => [newMemory, ...prev]);
            await AsyncStorage.setItem('syno_memories', JSON.stringify([newMemory, ...memories]));
        } catch (err) {
            console.error('[DataContext] Failed to add manual memory:', err);
            throw err;
        }
    };

    return (
        <DataContext.Provider value={{
            tasks,
            reminders,
            memories,
            isLoading,
            error,
            refreshTasks,
            refreshReminders,
            refreshMemories,
            refreshAll,
            addManualTask,
            addManualReminder,
            addManualMemory
        }}>
            {children}
        </DataContext.Provider>
    );
}
