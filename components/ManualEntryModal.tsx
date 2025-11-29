import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface ManualEntryModalProps {
    visible: boolean;
    onClose: () => void;
    onSubmit: (text: string, date?: string) => void;
    title: string;
    placeholder: string;
    showDatePicker?: boolean;
    initialDate?: string;
}

export default function ManualEntryModal({
    visible,
    onClose,
    onSubmit,
    title,
    placeholder,
    showDatePicker = false,
    initialDate = '',
}: ManualEntryModalProps) {
    const { colors } = useTheme();
    const [text, setText] = useState('');
    const [dateText, setDateText] = useState('');

    // Reset or pre-fill fields when modal opens
    React.useEffect(() => {
        if (visible) {
            setText('');
            setDateText(initialDate || '');
        }
    }, [visible, initialDate]);

    const handleSubmit = () => {
        if (!text.trim()) return;
        onSubmit(text, showDatePicker ? dateText : undefined);
        setText('');
        setDateText('');
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.overlay}
            >
                <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>

                    <TextInput
                        style={[styles.input, {
                            backgroundColor: colors.background,
                            color: colors.textPrimary,
                            borderColor: colors.border
                        }]}
                        placeholder={placeholder}
                        placeholderTextColor={colors.textSecondary}
                        value={text}
                        onChangeText={setText}
                        multiline
                        autoFocus
                    />

                    {showDatePicker && (
                        <TextInput
                            style={[styles.input, {
                                backgroundColor: colors.background,
                                color: colors.textPrimary,
                                borderColor: colors.border,
                                marginTop: 12
                            }]}
                            placeholder="Time (e.g., 'tomorrow at 5pm')"
                            placeholderTextColor={colors.textSecondary}
                            value={dateText}
                            onChangeText={setDateText}
                        />
                    )}

                    <View style={styles.buttonRow}>
                        <Pressable
                            style={[styles.button, styles.cancelButton, { borderColor: colors.border }]}
                            onPress={onClose}
                        >
                            <Text style={[styles.buttonText, { color: colors.textSecondary }]}>Cancel</Text>
                        </Pressable>

                        <Pressable
                            style={[styles.button, styles.submitButton, { backgroundColor: colors.accent }]}
                            onPress={handleSubmit}
                        >
                            <Text style={[styles.buttonText, { color: '#FFFFFF' }]}>Save</Text>
                        </Pressable>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 24,
    },
    modalContainer: {
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 16,
        textAlign: 'center',
    },
    input: {
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        borderWidth: 1,
        minHeight: 50,
    },
    buttonRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 24,
    },
    button: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelButton: {
        borderWidth: 1,
        backgroundColor: 'transparent',
    },
    submitButton: {
        // Background color set in component
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '600',
    },
});
