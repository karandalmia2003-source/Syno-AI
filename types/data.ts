// Shared type definitions for Syno data models

export interface Task {
    id: string;
    title: string;
    description?: string;
    completed: boolean;
    dueDate?: string;
    priority?: 'low' | 'medium' | 'high';
    createdAt: number;
    updatedAt: number;
}

export interface Reminder {
    id: string;
    message: string;
    timestamp: number;
    completed: boolean;
    createdAt: number;
    updatedAt: number;
}

export interface Memory {
    id: string;
    content: string;
    category?: string;
    tags?: string[];
    isSensitive?: boolean;
    createdAt: number;
    updatedAt: number;
}

export type PendingAction = {
    id: string;
    type: 'create-task' | 'update-task' | 'delete-task' |
    'create-reminder' | 'delete-reminder' |
    'save-memory';
    payload: any;
    timestamp: number;
};

export interface SyncStatus {
    isSyncing: boolean;
    lastSyncTime: number | null;
    error: string | null;
}
