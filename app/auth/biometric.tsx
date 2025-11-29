import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function BiometricScreen() {
    const { colors } = useTheme();
    const router = useRouter();
    const { enableBiometrics } = useAuth();

    const handleEnable = async () => {
        const success = await enableBiometrics();
        if (success) {
            router.replace('/(tabs)');
        } else {
            // Handle failure or skip
            router.replace('/(tabs)');
        }
    };

    const handleSkip = () => {
        router.replace('/(tabs)');
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.content}>
                <View style={[styles.iconContainer, { backgroundColor: colors.card }]}>
                    <Ionicons name="finger-print" size={64} color={colors.accent} />
                </View>

                <Text style={[styles.title, { color: colors.textPrimary }]}>Enable Biometrics</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Use Face ID or Touch ID for faster and more secure access to Syno.
                </Text>

                <TouchableOpacity
                    style={[styles.button, { backgroundColor: colors.accent }]}
                    onPress={handleEnable}
                >
                    <Text style={styles.buttonText}>Enable Face ID / Touch ID</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
                    <Text style={[styles.skipText, { color: colors.textSecondary }]}>Skip for now</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 32,
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 16,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 48,
        lineHeight: 24,
    },
    button: {
        width: '100%',
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    buttonText: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: '600',
    },
    skipButton: {
        padding: 16,
    },
    skipText: {
        fontSize: 16,
    },
});
