import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Platform, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useNotificationSettings } from '../../contexts/NotificationSettingsContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function NotificationSettingsScreen() {
    const { colors } = useTheme();
    const router = useRouter();
    const {
        reminderNotifications,
        dailyBriefing,
        smartSuggestions,
        taskDueAlerts,
        notificationPreview,
        soundEnabled,
        vibrationEnabled,
        doNotDisturbEnabled,
        doNotDisturbStart,
        doNotDisturbEnd,
        updateSetting,
    } = useNotificationSettings();

    const [showStartPicker, setShowStartPicker] = useState(false);
    const [showEndPicker, setShowEndPicker] = useState(false);

    const parseTime = (timeStr: string): Date => {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
    };

    const formatTime = (date: Date): string => {
        return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    };

    const handleStartTimeChange = (event: any, selectedDate?: Date) => {
        setShowStartPicker(Platform.OS === 'ios');
        if (selectedDate) {
            updateSetting('doNotDisturbStart', formatTime(selectedDate));
        }
    };

    const handleEndTimeChange = (event: any, selectedDate?: Date) => {
        setShowEndPicker(Platform.OS === 'ios');
        if (selectedDate) {
            updateSetting('doNotDisturbEnd', formatTime(selectedDate));
        }
    };

    const SettingRow = ({
        label,
        value,
        onValueChange,
        isLast = false
    }: {
        label: string;
        value: boolean;
        onValueChange: (value: boolean) => void;
        isLast?: boolean;
    }) => (
        <View style={[
            styles.settingRow,
            {
                backgroundColor: colors.card,
                borderBottomColor: colors.border,
                borderBottomWidth: isLast ? 0 : 1,
            }
        ]}>
            <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{label}</Text>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: colors.border, true: colors.accent }}
                thumbColor="#FFFFFF"
            />
        </View>
    );

    const TimePickerRow = ({
        label,
        value,
        onPress,
        isLast = false
    }: {
        label: string;
        value: string;
        onPress: () => void;
        isLast?: boolean;
    }) => (
        <TouchableOpacity
            style={[
                styles.settingRow,
                {
                    backgroundColor: colors.card,
                    borderBottomColor: colors.border,
                    borderBottomWidth: isLast ? 0 : 1,
                }
            ]}
            onPress={onPress}
        >
            <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{label}</Text>
            <Text style={[styles.timeValue, { color: colors.accent }]}>{value}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Text style={[styles.backText, { color: colors.accent }]}>‹ Back</Text>
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Notifications</Text>
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* General Notification Types */}
                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>NOTIFICATION TYPES</Text>
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <SettingRow
                            label="Reminder Notifications"
                            value={reminderNotifications}
                            onValueChange={(val) => updateSetting('reminderNotifications', val)}
                        />
                        <SettingRow
                            label="Daily Morning Briefing"
                            value={dailyBriefing}
                            onValueChange={(val) => updateSetting('dailyBriefing', val)}
                        />
                        <SettingRow
                            label="Smart Suggestions"
                            value={smartSuggestions}
                            onValueChange={(val) => updateSetting('smartSuggestions', val)}
                        />
                        <SettingRow
                            label="Task Due Alerts"
                            value={taskDueAlerts}
                            onValueChange={(val) => updateSetting('taskDueAlerts', val)}
                            isLast
                        />
                    </View>
                </View>

                {/* Behavior */}
                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>BEHAVIOR</Text>
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <SettingRow
                            label="Show Notification Preview"
                            value={notificationPreview}
                            onValueChange={(val) => updateSetting('notificationPreview', val)}
                        />
                        <SettingRow
                            label="Sound"
                            value={soundEnabled}
                            onValueChange={(val) => updateSetting('soundEnabled', val)}
                        />
                        <SettingRow
                            label="Vibration"
                            value={vibrationEnabled}
                            onValueChange={(val) => updateSetting('vibrationEnabled', val)}
                            isLast
                        />
                    </View>
                </View>

                {/* Do Not Disturb */}
                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>DO NOT DISTURB</Text>
                    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <SettingRow
                            label="Enable Do Not Disturb"
                            value={doNotDisturbEnabled}
                            onValueChange={(val) => updateSetting('doNotDisturbEnabled', val)}
                        />

                        {doNotDisturbEnabled && (
                            <>
                                <TimePickerRow
                                    label="Start Time"
                                    value={doNotDisturbStart}
                                    onPress={() => setShowStartPicker(true)}
                                />
                                <TimePickerRow
                                    label="End Time"
                                    value={doNotDisturbEnd}
                                    onPress={() => setShowEndPicker(true)}
                                    isLast
                                />
                            </>
                        )}
                    </View>

                    {doNotDisturbEnabled && (
                        <Text style={[styles.dndHint, { color: colors.textSecondary }]}>
                            Notifications will be silenced from {doNotDisturbStart} to {doNotDisturbEnd}
                        </Text>
                    )}
                </View>
            </ScrollView>

            {/* Time Pickers */}
            {showStartPicker && (
                <DateTimePicker
                    value={parseTime(doNotDisturbStart)}
                    mode="time"
                    is24Hour={true}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleStartTimeChange}
                />
            )}

            {showEndPicker && (
                <DateTimePicker
                    value={parseTime(doNotDisturbEnd)}
                    mode="time"
                    is24Hour={true}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleEndTimeChange}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButton: {
        marginRight: 16,
    },
    backText: {
        fontSize: 32,
        fontWeight: '300',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
    },
    scrollView: {
        flex: 1,
    },
    section: {
        marginBottom: 32,
        paddingHorizontal: 24,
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
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    settingLabel: {
        fontSize: 16,
        fontWeight: '500',
    },
    timeValue: {
        fontSize: 16,
        fontWeight: '600',
    },
    dndHint: {
        fontSize: 13,
        marginTop: 8,
        marginLeft: 4,
        fontStyle: 'italic',
    },
});
