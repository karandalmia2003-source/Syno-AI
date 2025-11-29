import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';

interface LaunchGreetingOverlayProps {
    onFinish: () => void;
    name: string;
}

export default function LaunchGreetingOverlay({ onFinish, name }: LaunchGreetingOverlayProps) {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.delay(700),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 800,
                useNativeDriver: true,
            }),
        ]).start(({ finished }) => {
            if (finished) {
                onFinish();
            }
        });
    }, []);

    const getGreeting = (userName: string) => {
        const hour = new Date().getHours();
        if (hour < 12) return `Good morning, ${userName} ☀️`;
        if (hour < 18) return `Good afternoon, ${userName} ☀️`;
        if (hour < 22) return `Good evening, ${userName} 🌙`;
        return `Welcome to Syno 🧠`;
    };

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <Text style={styles.greeting}>{getGreeting(name)}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    greeting: {
        fontSize: 28,
        fontWeight: '600',
        color: '#000000',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
});
