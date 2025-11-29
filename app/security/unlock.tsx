import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import PasscodeIndicator from '../../components/Passcode/PasscodeIndicator';
import PasscodeKeypad from '../../components/Passcode/PasscodeKeypad';
import { useSecurity } from '../../contexts/SecurityContext';
import { useTheme } from '../../contexts/ThemeContext';
import { hashPasscode } from '../../utils/SecurityUtils';

export default function UnlockScreen() {
    const [passcode, setPasscode] = useState('');
    const [isError, setIsError] = useState(false);
    const { unlockApp, isBiometricEnabled } = useSecurity();
    const { colors } = useTheme();
    const PASSCODE_LENGTH = 4;

    useEffect(() => {
        if (isBiometricEnabled) {
            authenticate();
        }
    }, [isBiometricEnabled]);

    const authenticate = async () => {
        const result = await LocalAuthentication.authenticateAsync({
            promptMessage: 'Unlock Syno',
            fallbackLabel: 'Use Passcode',
        });
        if (result.success) {
            unlockApp();
        }
    };

    const handlePress = async (digit: string) => {
        if (passcode.length < PASSCODE_LENGTH) {
            const newPasscode = passcode + digit;
            setPasscode(newPasscode);
            setIsError(false);

            if (newPasscode.length === PASSCODE_LENGTH) {
                // Verify
                const storedHash = await AsyncStorage.getItem('syno_passcode');
                const enteredHash = await hashPasscode(newPasscode);

                if (storedHash === enteredHash) {
                    unlockApp();
                } else {
                    setIsError(true);
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                    setTimeout(() => {
                        setPasscode('');
                        setIsError(false);
                    }, 500);
                }
            }
        }
    };

    const handleDelete = () => {
        if (passcode.length > 0) {
            setPasscode(passcode.slice(0, -1));
            setIsError(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.content}>
                <Text style={[styles.header, { color: colors.textPrimary }]}>Syno Locked</Text>
                <Text style={[styles.subHeader, { color: colors.textSecondary }]}>Enter passcode to unlock</Text>

                <PasscodeIndicator
                    length={PASSCODE_LENGTH}
                    filledCount={passcode.length}
                    isError={isError}
                />

                <PasscodeKeypad
                    onPress={handlePress}
                    onDelete={handleDelete}
                    showBiometric={isBiometricEnabled}
                    onBiometric={authenticate}
                />
            </View>
        </SafeAreaView>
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
    },
    header: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
    },
    subHeader: {
        fontSize: 16,
        marginBottom: 40,
        textAlign: 'center',
    },
});
