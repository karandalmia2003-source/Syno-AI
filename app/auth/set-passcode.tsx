import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PasscodeIndicator from '../../components/Passcode/PasscodeIndicator';
import PasscodeKeypad from '../../components/Passcode/PasscodeKeypad';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function SetPasscodeScreen() {
    const { colors } = useTheme();
    const router = useRouter();
    const { setPasscode } = useAuth();

    const [step, setStep] = useState<'create' | 'confirm'>('create');
    const [firstCode, setFirstCode] = useState('');
    const [confirmCode, setConfirmCode] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (step === 'create' && firstCode.length === 4) {
            setStep('confirm');
        } else if (step === 'confirm' && confirmCode.length === 4) {
            handleConfirm();
        }
    }, [firstCode, confirmCode]);

    const handleConfirm = async () => {
        if (firstCode === confirmCode) {
            await setPasscode(firstCode);
            router.replace('/(tabs)');
        } else {
            setError('Passcodes do not match. Try again.');
            setFirstCode('');
            setConfirmCode('');
            setStep('create');
        }
    };

    const handlePress = (digit: string) => {
        setError('');
        if (step === 'create') {
            if (firstCode.length < 4) {
                setFirstCode(prev => prev + digit);
            }
        } else {
            if (confirmCode.length < 4) {
                setConfirmCode(prev => prev + digit);
            }
        }
    };

    const handleDelete = () => {
        setError('');
        if (step === 'create') {
            setFirstCode(prev => prev.slice(0, -1));
        } else {
            setConfirmCode(prev => prev.slice(0, -1));
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.content}>
                <Text style={[styles.title, { color: colors.textPrimary }]}>
                    {step === 'create' ? 'Create Passcode' : 'Confirm Passcode'}
                </Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    {step === 'create' ? 'Enter a 4-digit code' : 'Re-enter your code'}
                </Text>

                <View style={styles.indicatorContainer}>
                    <PasscodeIndicator
                        length={4}
                        filledCount={step === 'create' ? firstCode.length : confirmCode.length}
                        isError={!!error}
                    />
                </View>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            <PasscodeKeypad onPress={handlePress} onDelete={handleDelete} />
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
