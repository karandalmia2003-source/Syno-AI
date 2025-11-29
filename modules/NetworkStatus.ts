import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

type NetworkListener = (isOnline: boolean) => void;

let isOnlineState = true;
const listeners: NetworkListener[] = [];

// Initialize network monitoring
export function initNetworkMonitoring() {
    NetInfo.addEventListener((state: NetInfoState) => {
        const wasOnline = isOnlineState;
        isOnlineState = state.isConnected ?? false;

        console.log(`[NetworkStatus] Connection changed: ${wasOnline ? 'online' : 'offline'} → ${isOnlineState ? 'online' : 'offline'}`);

        // Notify listeners if status changed
        if (wasOnline !== isOnlineState) {
            listeners.forEach(listener => listener(isOnlineState));
        }
    });
}

// Get current online status
export function isOnline(): boolean {
    return isOnlineState;
}

// Add listener for network status changes
export function addNetworkListener(listener: NetworkListener): () => void {
    listeners.push(listener);

    // Return unsubscribe function
    return () => {
        const index = listeners.indexOf(listener);
        if (index > -1) {
            listeners.splice(index, 1);
        }
    };
}

// Get current network state (async)
export async function checkNetworkStatus(): Promise<boolean> {
    const state = await NetInfo.fetch();
    isOnlineState = state.isConnected ?? false;
    return isOnlineState;
}
