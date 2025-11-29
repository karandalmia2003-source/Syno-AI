import * as Haptics from 'expo-haptics';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

const { width } = Dimensions.get('window');
const KEY_SIZE = width / 5;
const KEY_SPACING = 20;

interface PasscodeKeypadProps {
    onPress: (digit: string) => void;
    onDelete: () => void;
    onBiometric?: () => void;
    showBiometric?: boolean;
}

export default function PasscodeKeypad({ onPress, onDelete, onBiometric, showBiometric }: PasscodeKeypadProps) {
    const { colors } = useTheme();
    const handlePress = (digit: string) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress(digit);
    };

    const handleDelete = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onDelete();
    };

    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

    return (
        <View style={styles.container}>
            {keys.map((key, index) => {
                if (key === '') {
                    return (
                        <View key={index} style={styles.keyContainer}>
                            {showBiometric && onBiometric && (
                                <TouchableOpacity style={[styles.key, { backgroundColor: colors.surface }]} onPress={onBiometric}>
                                    <Text style={[styles.biometricIcon, { color: colors.accent }]}>Face ID</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    );
                }

                if (key === 'del') {
                    return (
                        <View key={index} style={styles.keyContainer}>
                            <TouchableOpacity style={[styles.key, { backgroundColor: colors.surface }]} onPress={handleDelete}>
                                <Text style={[styles.keyText, { color: colors.textPrimary }]}>⌫</Text>
                            </TouchableOpacity>
                        </View>
                    );
                }

                return (
                    <View key={index} style={styles.keyContainer}>
                        <TouchableOpacity style={[styles.key, { backgroundColor: colors.surface }]} onPress={() => handlePress(key)}>
                            <Text style={[styles.keyText, { color: colors.textPrimary }]}>{key}</Text>
                        </TouchableOpacity>
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        width: width * 0.8,
        gap: KEY_SPACING,
    },
    keyContainer: {
        width: KEY_SIZE,
        height: KEY_SIZE,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: KEY_SPACING,
    },
    key: {
        width: KEY_SIZE,
        height: KEY_SIZE,
        borderRadius: KEY_SIZE / 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    keyText: {
        fontSize: 28,
        fontWeight: '400',
    },
    biometricIcon: {
        fontSize: 14,
        fontWeight: '600',
    }
});
