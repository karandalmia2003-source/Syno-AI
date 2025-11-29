import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useVoice } from '../contexts/VoiceContext';

export default function VoiceConsole() {
    const {
        isListening,
        transcript,
        backendReply,
        isProcessing,
        isWakeWordActive,
        isTranscribing,
        partialTranscript,
        finalTranscript,
        actionResult,
        startListening,
        stopListening
    } = useVoice();
    const [wakeWordTriggered, setWakeWordTriggered] = useState(false);

    // Animations
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const rippleAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.95)).current;
    const wakeWordFlashAnim = useRef(new Animated.Value(0)).current;

    // Pulsing animation when listening
    useEffect(() => {
        if (isListening) {
            // Start pulsing
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.2,
                        duration: 800,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 800,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            ).start();

            // Ripple effect
            Animated.loop(
                Animated.timing(rippleAnim, {
                    toValue: 1,
                    duration: 1500,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver: true,
                })
            ).start();
        } else {
            pulseAnim.setValue(1);
            rippleAnim.setValue(0);
        }
    }, [isListening]);

    // Fade in animation for transcript/reply
    useEffect(() => {
        if (transcript || backendReply) {
            Animated.parallel([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    friction: 8,
                    tension: 40,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            fadeAnim.setValue(0);
            scaleAnim.setValue(0.95);
        }
    }, [transcript, backendReply]);

    // Wake word activation flash
    useEffect(() => {
        if (isListening && !wakeWordTriggered) {
            // Flash animation when wake word triggers listening
            setWakeWordTriggered(true);
            Animated.sequence([
                Animated.timing(wakeWordFlashAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
                Animated.timing(wakeWordFlashAnim, {
                    toValue: 0,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        }

        if (!isListening) {
            setWakeWordTriggered(false);
        }
    }, [isListening]);

    const handlePress = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    const rippleScale = rippleAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 2.5],
    });

    const rippleOpacity = rippleAnim.interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0.6, 0.3, 0],
    });

    return (
        <View style={styles.container}>
            {/* Mic Button with Ripple Effect */}
            <View style={styles.micContainer}>
                {/* Ripple Waves */}
                {isListening && (
                    <>
                        <Animated.View
                            style={[
                                styles.ripple,
                                {
                                    transform: [{ scale: rippleScale }],
                                    opacity: rippleOpacity,
                                },
                            ]}
                        />

                    </>
                )}

                {/* Mic Button */}
                <Pressable
                    onPress={handlePress}
                    style={({ pressed }) => [
                        styles.micButton,
                        pressed && styles.micButtonPressed,
                    ]}
                >
                    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                        <LinearGradient
                            colors={isListening ? ['#FF6B6B', '#FF8E8E'] : ['#6A5BFF', '#8B7BFF']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.micGradient}
                        >
                            {/* Wake Word Flash Overlay */}
                            <Animated.View
                                style={[
                                    styles.wakeWordFlash,
                                    { opacity: wakeWordFlashAnim }
                                ]}
                            />

                            {/* AI Waveform Icon */}
                            <View style={styles.waveformContainer}>
                                <View style={[styles.waveBar, styles.waveBar1, isListening && styles.waveBarActive]} />
                                <View style={[styles.waveBar, styles.waveBar2, isListening && styles.waveBarActive]} />
                                <View style={[styles.waveBar, styles.waveBar3, isListening && styles.waveBarActive]} />
                                <View style={[styles.waveBar, styles.waveBar4, isListening && styles.waveBarActive]} />
                                <View style={[styles.waveBar, styles.waveBar5, isListening && styles.waveBarActive]} />
                            </View>
                        </LinearGradient>
                    </Animated.View>
                </Pressable>
            </View>

            {/* Status Text */}
            {isListening && (
                <Animated.View style={[styles.statusContainer, { opacity: fadeAnim }]}>
                    <View style={styles.listeningIndicator}>
                        <View style={styles.listeningDot} />
                        <Text style={styles.statusText}>Listening...</Text>
                    </View>
                </Animated.View>
            )}

            {/* Partial Transcript (Real-time) */}
            {isTranscribing && partialTranscript !== '' && (
                <Animated.View style={[styles.partialContainer, { opacity: fadeAnim }]}>
                    <Text style={styles.partialLabel}>You're saying:</Text>
                    <Text style={styles.partialText}>{partialTranscript}</Text>
                </Animated.View>
            )}

            {/* Final Transcript Confirmation */}
            {finalTranscript !== '' && !isProcessing && (
                <Animated.View
                    style={[
                        styles.finalContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ scale: scaleAnim }],
                        },
                    ]}
                >
                    <Text style={styles.finalLabel}>✓ Heard:</Text>
                    <Text style={styles.finalText}>{finalTranscript}</Text>
                </Animated.View>
            )}

            {/* Processing Indicator */}
            {isProcessing && !isListening && (
                <Animated.View style={[styles.statusContainer, { opacity: fadeAnim }]}>
                    <Text style={styles.processingText}>Syno is thinking...</Text>
                </Animated.View>
            )}

            {/* Transcript Display */}
            {transcript && !isListening && (
                <Animated.View
                    style={[
                        styles.transcriptContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ scale: scaleAnim }],
                        },
                    ]}
                >
                    <Text style={styles.transcriptLabel}>You said:</Text>
                    <Text style={styles.transcriptText}>{transcript}</Text>
                </Animated.View>
            )}

            {/* Action Result Chip */}
            {actionResult && !isProcessing && (
                <Animated.View
                    style={[
                        styles.actionChip,
                        actionResult.success ? styles.actionChipSuccess : styles.actionChipError,
                        {
                            opacity: fadeAnim,
                            transform: [{ scale: scaleAnim }],
                        },
                    ]}
                >
                    <Text style={[
                        styles.actionChipText,
                        actionResult.success ? styles.actionChipTextSuccess : styles.actionChipTextError
                    ]}>
                        {actionResult.success ? '✓ ' : '✕ '}
                        {actionResult.action.toUpperCase()}
                    </Text>
                </Animated.View>
            )}

            {/* Backend Reply Display */}
            {backendReply && (
                <Animated.View
                    style={[
                        styles.replyContainer,
                        {
                            opacity: fadeAnim,
                            transform: [{ scale: scaleAnim }],
                        },
                    ]}
                >
                    <Text style={styles.replyLabel}>Syno:</Text>
                    <Text style={styles.replyText}>{backendReply}</Text>
                </Animated.View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 24,
        paddingVertical: 24,
        paddingHorizontal: 20,
        backgroundColor: '#FAFAFA',
        borderRadius: 20,
        alignItems: 'center',
        shadowColor: '#6A5BFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    micContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    ripple: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#6A5BFF',
    },
    micButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        shadowColor: '#6A5BFF',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    micButtonPressed: {
        opacity: 0.8,
        transform: [{ scale: 0.95 }],
    },
    micGradient: {
        width: '100%',
        height: '100%',
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    wakeWordFlash: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: 40,
        backgroundColor: '#FFFFFF',
    },
    waveformContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    waveBar: {
        width: 3,
        backgroundColor: '#FFFFFF',
        borderRadius: 2,
        opacity: 0.6,
    },
    waveBar1: {
        height: 12,
    },
    waveBar2: {
        height: 20,
    },
    waveBar3: {
        height: 28,
    },
    waveBar4: {
        height: 20,
    },
    waveBar5: {
        height: 12,
    },
    waveBarActive: {
        backgroundColor: '#FFFFFF',
        opacity: 1,
    },
    micIcon: {
        fontSize: 32,
    },
    statusContainer: {
        marginTop: 8,
        marginBottom: 8,
    },
    listeningIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    listeningDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF6B6B',
        marginRight: 8,
    },
    statusText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FF6B6B',
    },
    processingText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#6A5BFF',
        fontStyle: 'italic',
    },
    transcriptContainer: {
        marginTop: 16,
        padding: 16,
        backgroundColor: '#F0EFFF',
        borderRadius: 12,
        width: '100%',
        borderLeftWidth: 3,
        borderLeftColor: '#6A5BFF',
    },
    transcriptLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#888888',
        marginBottom: 6,
        textTransform: 'uppercase',
    },
    transcriptText: {
        fontSize: 16,
        color: '#333333',
        lineHeight: 22,
    },
    replyContainer: {
        marginTop: 12,
        padding: 16,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        width: '100%',
        borderLeftWidth: 3,
        borderLeftColor: '#8B7BFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    replyLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#6A5BFF',
        marginBottom: 6,
        textTransform: 'uppercase',
    },
    replyText: {
        fontSize: 16,
        color: '#333333',
        lineHeight: 22,
        fontWeight: '500',
    },
    partialContainer: {
        marginTop: 12,
        padding: 12,
        backgroundColor: '#FFF9E6',
        borderRadius: 12,
        width: '100%',
        borderLeftWidth: 3,
        borderLeftColor: '#FFB800',
    },
    partialLabel: {
        fontSize: 11,
        fontWeight: '600',
        color: '#CC9200',
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    partialText: {
        fontSize: 15,
        color: '#666666',
        lineHeight: 20,
        fontStyle: 'italic',
    },
    finalContainer: {
        marginTop: 12,
        padding: 14,
        backgroundColor: '#E8F5E9',
        borderRadius: 12,
        width: '100%',
        borderLeftWidth: 3,
        borderLeftColor: '#4CAF50',
    },
    finalLabel: {
        fontSize: 11,
        fontWeight: '700',
        color: '#2E7D32',
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    finalText: {
        fontSize: 16,
        color: '#1B5E20',
        lineHeight: 22,
        fontWeight: '600',
    },
    actionChip: {
        marginTop: 12,
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        alignSelf: 'center',
        borderWidth: 1,
    },
    actionChipSuccess: {
        backgroundColor: '#E8F5E9',
        borderColor: '#4CAF50',
    },
    actionChipError: {
        backgroundColor: '#FFEBEE',
        borderColor: '#EF5350',
    },
    actionChipText: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    actionChipTextSuccess: {
        color: '#2E7D32',
    },
    actionChipTextError: {
        color: '#C62828',
    },
});
