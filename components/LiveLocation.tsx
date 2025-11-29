import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useLocation } from '../contexts/LocationContext';

export default function LiveLocation() {
    const { city, state, permissionGranted } = useLocation();
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Fade in when data becomes available
        if (city || !permissionGranted) {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }).start();
        }
    }, [city, permissionGranted]);

    const displayText = permissionGranted && city && state
        ? `${city}, ${state}`
        : permissionGranted && city
            ? city
            : permissionGranted
                ? 'Locating...'
                : 'Location Disabled';

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <View style={styles.content}>
                <Text style={styles.icon}>📍</Text>
                <Text style={styles.locationText}>{displayText}</Text>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E8E8E8',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        fontSize: 16,
        marginRight: 8,
    },
    locationText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333333',
    },
});
