import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Pressable, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import ManualEntryModal from '../../components/ManualEntryModal';
import { useData } from '../../contexts/DataContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function TasksScreen() {
  const { colors } = useTheme();
  const { tasks, isLoading, refreshTasks, addManualTask } = useData();
  const [isModalVisible, setIsModalVisible] = useState(false);

  // Filter tasks
  const todayTasks = tasks.filter(t => !t.completed);

  const handleAddTask = () => {
    setIsModalVisible(true);
  };

  const onTaskSubmit = async (text: string) => {
    await addManualTask(text);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refreshTasks} tintColor={colors.textPrimary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>Good Morning,</Text>
            <Text style={[styles.username, { color: colors.textPrimary }]}>Karan</Text>
          </View>
          <Pressable
            style={[styles.profileButton, { backgroundColor: colors.surface }]}
            onPress={() => {
              // Placeholder for profile navigation
              // Could navigate to a profile/settings page
            }}
          >
            <Text style={styles.profileInitials}>KD</Text>
          </Pressable>
        </View>

        <View style={styles.content}>
          {/* Today Section */}
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Today's Tasks</Text>

          {todayTasks.length === 0 && !isLoading ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}>
              <Text style={styles.emptyIcon}>🎉</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No pending tasks. Great job!</Text>
            </View>
          ) : (
            todayTasks.map((task) => (
              <Pressable key={task.id} style={[styles.taskCard, { backgroundColor: colors.surface }]}>
                <View style={[styles.checkbox, { borderColor: colors.accent }]} />
                <View style={styles.taskInfo}>
                  <Text style={[styles.taskTitle, { color: colors.textPrimary }]}>{task.title}</Text>
                  {task.dueDate && (
                    <Text style={[styles.taskTime, { color: colors.textSecondary }]}>
                      {new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  )}
                </View>
                <View style={[styles.priorityBadge, { backgroundColor: colors.background }]}>
                  <Text style={[styles.priorityText, { color: colors.textSecondary }]}>
                    {task.priority || 'Normal'}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <Pressable
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.accent,
            transform: [{ scale: pressed ? 0.95 : 1 }],
            shadowColor: colors.accent,
          }
        ]}
        onPress={handleAddTask}
      >
        <LinearGradient
          colors={[colors.accent, '#6366F1']}
          style={styles.fabGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.fabIcon}>+</Text>
        </LinearGradient>
      </Pressable>

      <ManualEntryModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSubmit={onTaskSubmit}
        title="New Task"
        placeholder="What needs to be done?"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '500',
  },
  username: {
    fontSize: 24,
    fontWeight: '700',
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitials: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6366F1',
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    marginRight: 16,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  taskTime: {
    fontSize: 13,
  },
  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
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
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  fabGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabIcon: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '400',
    marginTop: -2,
  },
});
