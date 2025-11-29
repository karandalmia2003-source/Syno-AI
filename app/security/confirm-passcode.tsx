import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import PasscodeIndicator from '../../components/Passcode/PasscodeIndicator';
import PasscodeKeypad from '../../components/Passcode/PasscodeKeypad';
import { useSecurity } from '../../contexts/SecurityContext';
import { useTheme } from '../../contexts/ThemeContext';
import { hashPasscode } from '../../utils/SecurityUtils';

export default function ConfirmPasscodeScreen() {
    const [passcode, setPasscode] = useState('');
    const [isError, setIsError] = useState(false);
    const router = useRouter();
    const params = useLocalSearchParams();
    const { initialPasscode } = params;
    const { setPasscode: savePasscode, checkBiometrics, enableBiometrics } = useSecurity();
    const { colors } = useTheme();
    const PASSCODE_LENGTH = 4;

    const handlePress = async (digit: string) => {
        if (passcode.length < PASSCODE_LENGTH) {
            const newPasscode = passcode + digit;
            setPasscode(newPasscode);
            setIsError(false);

            if (newPasscode.length === PASSCODE_LENGTH) {
                if (newPasscode === initialPasscode) {
                    // Success
                    const hashed = await hashPasscode(newPasscode);
                    await savePasscode(hashed);

                    // Ask for biometrics
                    const canUseBiometrics = await checkBiometrics();
                    if (canUseBiometrics) {
                        Alert.alert(
                            'Enable Face ID / Touch ID?',
                            'Would you like to use biometrics to unlock Syno?',
                            [
                                {
                                    text: 'No',
                                    onPress: () => router.replace('/(tabs)'),
                                    style: 'cancel'
                                },
                                {
                                    text: 'Yes',
                                    onPress: async () => {
                                        await enableBiometrics();
                                        router.replace('/(tabs)');
                                    }
                                }
                            ]
                        );
                    } else {
                        router.replace('/(tabs)');
                    }
                } else {
                    // Mismatch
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
                <Text style={[styles.header, { color: colors.textPrimary }]}>Confirm Passcode</Text>
                <Text style={[styles.subHeader, { color: colors.textSecondary }]}>Re-enter your 4-digit passcode.</Text>

                <PasscodeIndicator
                    length={PASSCODE_LENGTH}
                    filledCount={passcode.length}
                    isError={isError}
                />

                <PasscodeKeypad onPress={handlePress} onDelete={handleDelete} />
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
        paddingHorizontal: 40,
    },
});
