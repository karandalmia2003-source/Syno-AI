import * as Location from 'expo-location';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { SynoStorage } from '../utils/SynoStorage';

interface Coords {
    latitude: number | null;
    longitude: number | null;
}

interface LocationContextType {
    coords: Coords;
    city: string | null;
    state: string | null;
    permissionGranted: boolean;
    refreshLocation: () => void;
}

const LocationContext = createContext<LocationContextType>({
    coords: { latitude: null, longitude: null },
    city: null,
    state: null,
    permissionGranted: false,
    refreshLocation: () => { },
});

export const useLocation = () => useContext(LocationContext);

interface LocationProviderProps {
    children: ReactNode;
}

export function LocationProvider({ children }: LocationProviderProps) {
    const [coords, setCoords] = useState<Coords>({ latitude: null, longitude: null });
    const [city, setCity] = useState<string | null>(null);
    const [state, setState] = useState<string | null>(null);
    const [permissionGranted, setPermissionGranted] = useState(false);

    const reverseGeocode = async (latitude: number, longitude: number) => {
        try {
            const result = await Location.reverseGeocodeAsync({ latitude, longitude });
            if (result && result.length > 0) {
                const location = result[0];
                setCity(location.city || null);
                setState(location.region || null);
            }
        } catch (error) {
            console.log('Geocoding failed, will retry on next interval');
            // Fail silently and retry on next interval
        }
    };

    const fetchLocation = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== 'granted') {
                setPermissionGranted(false);
                return;
            }

            setPermissionGranted(true);

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const { latitude, longitude } = location.coords;
            setCoords({ latitude, longitude });

            // Reverse geocode to get city and state
            await reverseGeocode(latitude, longitude);
        } catch (error) {
            console.log('Location fetch failed, will retry');
            // Fail silently and retry on next interval
        }
    };

    const refreshLocation = () => {
        fetchLocation();
    };

    useEffect(() => {
        // Check background storage first
        const checkBackgroundLocation = async () => {
            const bgLocation = await SynoStorage.get('last_background_location');
            if (bgLocation) {
                setCoords({
                    latitude: bgLocation.latitude,
                    longitude: bgLocation.longitude
                });
                reverseGeocode(bgLocation.latitude, bgLocation.longitude);
            }
        };

        checkBackgroundLocation();

        // Initial fetch
        fetchLocation();

        // Update every 45 seconds
        const interval = setInterval(() => {
            if (permissionGranted) {
                fetchLocation();
            }
        }, 45000);

        // Cleanup
        return () => clearInterval(interval);
    }, [permissionGranted]);

    return (
        <LocationContext.Provider
            value={{
                coords,
                city,
                state,
                permissionGranted,
                refreshLocation,
            }}
        >
            {children}
        </LocationContext.Provider>
    );
}
