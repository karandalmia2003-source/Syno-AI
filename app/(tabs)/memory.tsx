import React, { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import ManualEntryModal from '../../components/ManualEntryModal';
import { useData } from '../../contexts/DataContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function MemoryScreen() {
  const { colors } = useTheme();
  const { memories, isLoading, refreshMemories, addManualMemory } = useData();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleAddMemory = () => {
    setIsModalVisible(true);
  };

  const onMemorySubmit = async (text: string) => {
    await addManualMemory(text);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refreshMemories} tintColor={colors.textPrimary} />
      }
    >
      <View style={styles.content}>

        {/* Title Section */}
        <Text style={[styles.title, { color: colors.textPrimary }]}>Memory</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your saved notes & important info</Text>

        {/* Quick Action Buttons */}
        <View style={styles.buttonRow}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              {
                backgroundColor: colors.accent,
                shadowColor: colors.accent,
                opacity: pressed ? 0.8 : 1
              }
            ]}
            onPress={handleAddMemory}
          >
            <Text style={styles.primaryButtonIcon}>+</Text>
            <Text style={styles.primaryButtonText}>Add Memory</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              {
                backgroundColor: colors.surface,
                opacity: pressed ? 0.8 : 1
              }
            ]}
            onPress={() => {
              // This button currently shows all memories by default
              // Could be used to filter or navigate to a dedicated memories page
            }}
          >
            <Text style={styles.secondaryButtonIcon}>📋</Text>
            <Text style={[styles.secondaryButtonText, { color: colors.textPrimary }]}>View All Memories</Text>
          </Pressable>
        </View>

        {/* Recent Memories Section */}
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Memories</Text>

        {memories.length === 0 && !isLoading ? (
          /* Empty State Card */
          <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}>
            <Text style={styles.emptyIcon}>💭</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No memories saved yet</Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>Tap "Add Memory" to get started</Text>
          </View>
        ) : (
          /* Memory List */
          <View style={{ gap: 12 }}>
            {memories.map((memory) => (
              <View
                key={memory.id}
                style={[styles.memoryCard, { backgroundColor: colors.surface }]}
              >
                <Text style={[styles.memoryContent, { color: colors.textPrimary }]}>{memory.content}</Text>
                <View style={styles.memoryFooter}>
                  <Text style={[styles.memoryCategory, { color: colors.accent }]}>{memory.category || 'General'}</Text>
                  <Text style={[styles.memoryDate, { color: colors.textSecondary }]}>
                    {new Date(memory.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

      </View>

      <ManualEntryModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSubmit={onMemorySubmit}
        title="New Memory"
        placeholder="What should I remember?"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingTop: 70,
    paddingHorizontal: 24,
    paddingBottom: 120,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 17,
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 28,
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonIcon: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: 4,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  secondaryButtonIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 32,
    marginBottom: 16,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    borderStyle: 'dashed',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.5,
  },
  emptyText: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.7,
  },
  memoryCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  memoryContent: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
  memoryFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    paddingTop: 12,
  },
  memoryCategory: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  memoryDate: {
    fontSize: 12,
  },
});
