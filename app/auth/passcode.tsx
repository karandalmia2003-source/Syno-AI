import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PasscodeIndicator from '../../components/Passcode/PasscodeIndicator';
import PasscodeKeypad from '../../components/Passcode/PasscodeKeypad';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function PasscodeScreen() {
    const { colors } = useTheme();
    const router = useRouter();
    const { verifyPasscode, user, unlock, isBiometricsEnabled, verifyBiometrics } = useAuth();
    const [passcode, setPasscode] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (passcode.length === 4) {
            handleVerify();
        }
    }, [passcode]);

    useEffect(() => {
        if (isBiometricsEnabled) {
            handleBiometric();
        }
    }, [isBiometricsEnabled]);

    const handleBiometric = async () => {
        const success = await verifyBiometrics();
        if (success) {
            unlock();
            router.replace('/(tabs)');
        }
    };

    const handleVerify = async () => {
        const isValid = await verifyPasscode(passcode);
        if (isValid) {
            unlock();
            router.replace('/(tabs)');
        } else {
            setError('Incorrect passcode');
            setPasscode('');
        }
    };

    const handlePress = (digit: string) => {
        setError('');
        if (passcode.length < 4) {
            setPasscode(prev => prev + digit);
        }
    };

    const handleDelete = () => {
        setError('');
        setPasscode(prev => prev.slice(0, -1));
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.content}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>Enter Passcode</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Welcome back, {user?.name || 'User'}
                </Text>

                <View style={styles.indicatorContainer}>
                    <PasscodeIndicator length={4} filledCount={passcode.length} isError={!!error} />
                </View>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            <PasscodeKeypad
                onPress={handlePress}
                onDelete={handleDelete}
                showBiometric={isBiometricsEnabled}
                onBiometric={handleBiometric}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
        paddingBottom: 40,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        marginBottom: 40,
    },
    indicatorContainer: {
        marginBottom: 20,
    },
    errorText: {
        color: '#FF6B6B',
        fontSize: 14,
        marginTop: 16,
    },
});
