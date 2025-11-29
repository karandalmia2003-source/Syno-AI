import AsyncStorage from '@react-native-async-storage/async-storage';

export const SynoStorage = {
    async get(key: string) {
        try {
            const value = await AsyncStorage.getItem(key);
            return value != null ? JSON.parse(value) : null;
        } catch (e) {
            console.error('SynoStorage get error:', e);
            return null;
        }
    },

    async set(key: string, value: any) {
        try {
            const jsonValue = JSON.stringify(value);
            await AsyncStorage.setItem(key, jsonValue);
        } catch (e) {
            console.error('SynoStorage set error:', e);
        }
    },

    async pushToList(key: string, item: any) {
        try {
            const list = (await this.get(key)) || [];
            list.push(item);
            await this.set(key, list);
        } catch (e) {
            console.error('SynoStorage pushToList error:', e);
        }
    },

    async replaceList(key: string, list: any[]) {
        try {
            await this.set(key, list);
        } catch (e) {
            console.error('SynoStorage replaceList error:', e);
        }
    },
};
