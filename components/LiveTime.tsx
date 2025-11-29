import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { useTime } from '../contexts/TimeContext';

export default function LiveTime() {
    const { time, date } = useTime();
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Fade in animation
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
        }).start();
    }, []);

    return (
        <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
            <Text style={styles.time}>{time}</Text>
            <Text style={styles.date}>{date}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 16,
        paddingHorizontal: 20,
        backgroundColor: '#F8F7FF',
        borderRadius: 16,
        borderLeftWidth: 4,
        borderLeftColor: '#6C63FF',
        marginTop: 20,
        marginBottom: 8,
    },
    time: {
        fontSize: 28,
        fontWeight: '700',
        color: '#000000',
        marginBottom: 4,
    },
    date: {
        fontSize: 16,
        fontWeight: '500',
        color: '#666666',
    },
});
