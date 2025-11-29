import { useRouter } from 'expo-router';
import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import DayModeToggle from '../../components/DayModeToggle';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function SettingsScreen() {
    const { mode, setMode, colors } = useTheme();
    const { logout, isBiometricsEnabled, enableBiometrics, disableBiometrics } = useAuth();
    const router = useRouter();

    const ThemeOption = ({ label, value }: { label: string, value: 'auto' | 'light' | 'dark' }) => (
        <TouchableOpacity
            style={[
                styles.option,
                {
                    backgroundColor: mode === value ? colors.accent : colors.surface,
                    borderColor: colors.border
                }
            ]}
            onPress={() => setMode(value)}
        >
            <Text style={[
                styles.optionText,
                { color: mode === value ? '#FFFFFF' : colors.textPrimary }
            ]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={[styles.header, { color: colors.textPrimary }]}>Settings</Text>

                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>APPEARANCE</Text>
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.row}>
                            <ThemeOption label="Auto" value="auto" />
                            <ThemeOption label="Light" value="light" />
                            <ThemeOption label="Dark" value="dark" />
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>VOICE</Text>
                    <DayModeToggle />
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>PREFERENCES</Text>
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => router.push('/settings/notifications')}
                        >
                            <Text style={[styles.menuText, { color: colors.textPrimary }]}>Notification Settings</Text>
                            <Text style={[styles.arrow, { color: colors.textSecondary }]}>›</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>SECURITY</Text>
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <TouchableOpacity
                            style={styles.menuItem}
                            onPress={() => router.push('/auth/set-passcode')}
                        >
                            <Text style={[styles.menuText, { color: colors.textPrimary }]}>Change Passcode</Text>
                            <Text style={[styles.arrow, { color: colors.textSecondary }]}>›</Text>
                        </TouchableOpacity>

                        <View style={[styles.menuItem, { borderTopWidth: 1, borderTopColor: colors.border }]}>
                            <Text style={[styles.menuText, { color: colors.textPrimary }]}>Enable Face ID</Text>
                            <Switch
                                value={isBiometricsEnabled}
                                onValueChange={(val) => {
                                    if (val) {
                                        enableBiometrics();
                                    } else {
                                        disableBiometrics();
                                    }
                                }}
                                trackColor={{ false: colors.border, true: colors.accent }}
                                thumbColor={'#FFFFFF'}
                            />
                        </View>
                    </View>
                </View>

                <View style={styles.section}>
                    <TouchableOpacity
                        style={[styles.logoutButton, { backgroundColor: colors.surface }]}
                        onPress={logout}
                    >
                        <Text style={[styles.logoutText, { color: colors.error }]}>Log Out</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        padding: 24,
    },
    header: {
        fontSize: 32,
        fontWeight: '700',
        marginBottom: 32,
    },
    section: {
        marginBottom: 32,
    },
    sectionHeader: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
        textTransform: 'uppercase',
    },
    card: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },
    row: {
        flexDirection: 'row',
        padding: 4,
    },
    option: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 12,
    },
    optionText: {
        fontSize: 14,
        fontWeight: '600',
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    menuText: {
        fontSize: 16,
        fontWeight: '500',
    },
    arrow: {
        fontSize: 20,
    },
    logoutButton: {
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
    },
});
