import { minimizeApp } from '@/utils/minimizeApp';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useVoice } from '../contexts/VoiceContext';

export default function VoiceQuickStartScreen() {
    const { startListening, isListening } = useVoice();
    const router = useRouter();
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const hasStarted = useRef(false);

    useEffect(() => {
        // Prevent double execution
        if (hasStarted.current) return;
        hasStarted.current = true;

        console.log('[QuickStart] Activating voice...');

        // Fade in logo
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
        }).start();

        // Start listening immediately
        const activateVoice = async () => {
            try {
                await startListening();
                console.log('[QuickStart] Voice activated');

                // Fade out and minimize after activation
                setTimeout(() => {
                    Animated.timing(fadeAnim, {
                        toValue: 0,
                        duration: 150,
                        useNativeDriver: true,
                    }).start(() => {
                        // Minimize app after fade out
                        minimizeApp();
                    });
                }, 300);
            } catch (error) {
                console.error('[QuickStart] Failed to activate voice:', error);
                // Fall back to home screen on error
                router.replace('/');
            }
        };

        activateVoice();
    }, []);

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.logoContainer, { opacity: fadeAnim }]}>
                {/* Syno Brain Icon */}
                <View style={styles.brainIcon}>
                    <View style={styles.brainCircle} />
                    <View style={styles.brainWave1} />
                    <View style={styles.brainWave2} />
                    <View style={styles.brainWave3} />
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    brainIcon: {
        width: 80,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    brainCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#6A5BFF',
        position: 'absolute',
    },
    brainWave1: {
        width: 40,
        height: 4,
        backgroundColor: '#FFFFFF',
        borderRadius: 2,
        position: 'absolute',
        top: 25,
    },
    brainWave2: {
        width: 30,
        height: 4,
        backgroundColor: '#FFFFFF',
        borderRadius: 2,
        position: 'absolute',
        top: 35,
    },
    brainWave3: {
        width: 35,
        height: 4,
        backgroundColor: '#FFFFFF',
        borderRadius: 2,
        position: 'absolute',
        top: 45,
    },
});
