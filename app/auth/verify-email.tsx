import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';

export default function VerifyEmailScreen() {
    const [isResending, setIsResending] = useState(false);
    const { resendVerificationEmail, logout, user } = useAuth();

    const handleResend = async () => {
        setIsResending(true);
        try {
            await resendVerificationEmail();
            Alert.alert('Sent', 'Verification email has been resent.');
        } catch (error) {
            Alert.alert('Error', 'Failed to resend email. Please try again.');
        } finally {
            setIsResending(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.icon}>✉️</Text>
                <Text style={styles.header}>Verify your email</Text>
                <Text style={styles.subHeader}>
                    We sent a verification email to {user?.email}. Please check your inbox and click the link to verify your account.
                </Text>

                <TouchableOpacity
                    style={styles.button}
                    onPress={handleResend}
                    disabled={isResending}
                >
                    {isResending ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>Resend Verification Email</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={logout}
                >
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    icon: {
        fontSize: 64,
        marginBottom: 24,
    },
    header: {
        fontSize: 28,
        fontWeight: '700',
        color: '#000000',
        marginBottom: 12,
        textAlign: 'center',
    },
    subHeader: {
        fontSize: 16,
        color: '#666666',
        marginBottom: 40,
        textAlign: 'center',
        lineHeight: 24,
    },
    button: {
        width: '100%',
        height: 56,
        backgroundColor: '#6C63FF',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    logoutButton: {
        marginTop: 24,
        padding: 12,
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FF6B6B',
    },
});
