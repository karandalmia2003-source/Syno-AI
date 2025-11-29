import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface PasscodeIndicatorProps {
    length: number;
    filledCount: number;
    isError?: boolean;
}

export default function PasscodeIndicator({ length, filledCount, isError }: PasscodeIndicatorProps) {
    const { colors } = useTheme();

    return (
        <View style={styles.container}>
            {Array.from({ length }).map((_, index) => (
                <View
                    key={index}
                    style={[
                        styles.dot,
                        { borderColor: colors.textPrimary },
                        index < filledCount && { backgroundColor: colors.textPrimary },
                        isError && styles.errorDot,
                    ]}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 16,
        marginBottom: 40,
    },
    dot: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 1,
        backgroundColor: 'transparent',
    },
    errorDot: {
        borderColor: '#FF6B6B',
        backgroundColor: '#FF6B6B',
    },
});
