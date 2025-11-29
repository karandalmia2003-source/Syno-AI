import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { useVoice } from '../contexts/VoiceContext';

export default function DayModeToggle() {
    const { dayModeEnabled, isWakeWordActive, toggleDayMode } = useVoice();
    const { colors } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.content}>
                <View style={styles.textContainer}>
                    <Text style={[styles.title, { color: colors.textPrimary }]}>Syno Day Mode</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                        {dayModeEnabled
                            ? isWakeWordActive
                                ? '🎤 Listening for "Syno"...'
                                : '⏳ Initializing...'
                            : 'Say "Syno" to activate'
                        }
                    </Text>
                </View>
                <Switch
                    value={dayModeEnabled}
                    onValueChange={toggleDayMode}
                    trackColor={{ false: colors.border, true: colors.accent }}
                    thumbColor="#FFFFFF"
                    ios_backgroundColor={colors.border}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
        marginVertical: 8,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        paddingHorizontal: 16,
    },
    textContainer: {
        flex: 1,
        marginRight: 16,
    },
    title: {
        fontSize: 17,
        fontWeight: '600',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 13,
        fontStyle: 'italic',
    },
});
