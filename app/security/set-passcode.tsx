import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import PasscodeIndicator from '../../components/Passcode/PasscodeIndicator';
import PasscodeKeypad from '../../components/Passcode/PasscodeKeypad';
import { useTheme } from '../../contexts/ThemeContext';

export default function SetPasscodeScreen() {
    const [passcode, setPasscode] = useState('');
    const router = useRouter();
    const { colors } = useTheme();
    const PASSCODE_LENGTH = 4;

    const handlePress = (digit: string) => {
        if (passcode.length < PASSCODE_LENGTH) {
            const newPasscode = passcode + digit;
            setPasscode(newPasscode);

            if (newPasscode.length === PASSCODE_LENGTH) {
                // Navigate to confirmation with the passcode
                setTimeout(() => {
                    router.push({
                        pathname: '/security/confirm-passcode',
                        params: { initialPasscode: newPasscode }
                    });
                    setPasscode(''); // Reset for when they come back
                }, 300);
            }
        }
    };

    const handleDelete = () => {
        if (passcode.length > 0) {
            setPasscode(passcode.slice(0, -1));
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.content}>
                <Text style={[styles.header, { color: colors.textPrimary }]}>Set Passcode</Text>
                <Text style={[styles.subHeader, { color: colors.textSecondary }]}>Enter a 4-digit passcode to secure your app.</Text>

                <PasscodeIndicator length={PASSCODE_LENGTH} filledCount={passcode.length} />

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
