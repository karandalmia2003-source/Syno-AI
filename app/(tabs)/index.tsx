import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import LaunchGreetingOverlay from '../../components/LaunchGreetingOverlay';
import LiveLocation from '../../components/LiveLocation';
import LiveTime from '../../components/LiveTime';
import VoiceConsole from '../../components/VoiceConsole';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useTheme } from '../../contexts/ThemeContext';
import { getSmartGreeting } from '../../utils/SynoGreetingEngine';

export default function HomeScreen() {
  const smartGreeting = getSmartGreeting({ name: 'Karan' });
  const [showGreeting, setShowGreeting] = useState(true);
  const { logout } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const { tasks, reminders } = useData();

  // Calculate real stats
  const todayTasks = tasks.filter(t => !t.completed);
  const upcomingReminders = reminders.filter(r => !r.completed);

  // Get current week dates
  const today = new Date();
  const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const currentDate = today.getDate();
  const currentMonth = today.toLocaleDateString('en-US', { month: 'short' });

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingTop: 70, paddingHorizontal: 24, paddingBottom: 120 }}>

          {/* Smart Greeting */}
          <Text style={{ fontSize: 32, fontWeight: '700', color: colors.textPrimary }}>
            {smartGreeting}
          </Text>

          {/* Live Time Component */}
          <LiveTime />

          {/* Live Location Component */}
          <LiveLocation />

          {/* Voice Console Component */}
          <VoiceConsole />

          {/* Calendar Preview Card */}
          <View style={{
            marginTop: 24,
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 12,
            elevation: 3,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 18, fontWeight: '600', color: colors.textPrimary }}>
                📅 Today
              </Text>
              <Text style={{ fontSize: 14, color: colors.accent, fontWeight: '600' }}>
                {currentMonth} {currentDate}
              </Text>
            </View>

            <View style={{ marginTop: 16, flexDirection: 'row', justifyContent: 'space-around' }}>
              {weekDays.map((day, index) => {
                const dayOffset = index - currentDay;
                const dayDate = new Date(today);
                dayDate.setDate(currentDate + dayOffset);
                const isToday = index === currentDay;

                return (
                  <View key={day} style={{ alignItems: 'center' }}>
                    <Text style={{ fontSize: 12, color: colors.textSecondary, marginBottom: 6 }}>
                      {day}
                    </Text>
                    <View style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: isToday ? colors.accent : colors.surface,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <Text style={{
                        fontSize: 14,
                        fontWeight: '600',
                        color: isToday ? '#FFFFFF' : colors.textPrimary,
                      }}>
                        {dayDate.getDate()}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Quick Actions */}
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginTop: 32, marginBottom: 16 }}>
            Quick Actions
          </Text>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Pressable
              onPress={() => router.push('/(tabs)/tasks')}
              style={({ pressed }) => ({
                flex: 1,
                marginRight: 12,
                backgroundColor: colors.accent,
                paddingVertical: 20,
                borderRadius: 16,
                alignItems: 'center',
                opacity: pressed ? 0.8 : 1,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              })}
            >
              <Text style={{ fontSize: 24, marginBottom: 6 }}>✓</Text>
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#FFFFFF' }}>
                Add Task
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(tabs)/memory')}
              style={({ pressed }) => ({
                flex: 1,
                marginLeft: 6,
                marginRight: 6,
                backgroundColor: colors.accent,
                paddingVertical: 20,
                borderRadius: 16,
                alignItems: 'center',
                opacity: pressed ? 0.8 : 1,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              })}
            >
              <Text style={{ fontSize: 24, marginBottom: 6 }}>💡</Text>
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#FFFFFF' }}>
                Memory
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/security/set-passcode')}
              style={({ pressed }) => ({
                flex: 1,
                marginLeft: 12,
                backgroundColor: colors.surface,
                paddingVertical: 20,
                borderRadius: 16,
                alignItems: 'center',
                opacity: pressed ? 0.8 : 1,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 2,
                borderWidth: 1,
                borderColor: colors.border
              })}
            >
              <Text style={{ fontSize: 24, marginBottom: 6 }}>🔒</Text>
              <Text style={{ fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
                Lock
              </Text>
            </Pressable>
          </View>

          {/* Stats Section */}
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginTop: 32, marginBottom: 16 }}>
            Overview
          </Text>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {/* Tasks Today Card */}
            <View style={{
              flex: 1,
              marginRight: 12,
              backgroundColor: colors.surface,
              paddingVertical: 32,
              paddingHorizontal: 20,
              borderRadius: 20,
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}>
              <Text style={{ fontSize: 40, fontWeight: '700', color: colors.textPrimary }}>
                {todayTasks.length}
              </Text>
              <Text style={{ fontSize: 15, color: colors.textSecondary, marginTop: 8 }}>
                Tasks Today
              </Text>
            </View>

            {/* Reminders Card */}
            <View style={{
              flex: 1,
              marginLeft: 12,
              backgroundColor: colors.surface,
              paddingVertical: 32,
              paddingHorizontal: 20,
              borderRadius: 20,
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}>
              <Text style={{ fontSize: 40, fontWeight: '700', color: colors.textPrimary }}>
                {upcomingReminders.length}
              </Text>
              <Text style={{ fontSize: 15, color: colors.textSecondary, marginTop: 8 }}>
                Reminders
              </Text>
            </View>
          </View>

          {/* Today's Tasks Preview */}
          <Text style={{ fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginTop: 32, marginBottom: 16 }}>
            Today
          </Text>

          {todayTasks.length === 0 && upcomingReminders.length === 0 ? (
            <View style={{
              backgroundColor: colors.surface,
              paddingVertical: 50,
              paddingHorizontal: 20,
              borderRadius: 16,
              alignItems: 'center',
            }}>
              <Text style={{ fontSize: 16, color: colors.textSecondary }}>
                Your tasks & reminders will appear here
              </Text>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {todayTasks.slice(0, 3).map((task) => (
                <View key={task.id} style={{
                  backgroundColor: colors.surface,
                  padding: 16,
                  borderRadius: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                  <View style={{
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    borderWidth: 2,
                    borderColor: colors.accent,
                    marginRight: 12,
                  }} />
                  <Text style={{ flex: 1, fontSize: 16, color: colors.textPrimary }}>
                    {task.title}
                  </Text>
                </View>
              ))}
              {upcomingReminders.slice(0, 2).map((reminder) => (
                <View key={reminder.id} style={{
                  backgroundColor: colors.surface,
                  padding: 16,
                  borderRadius: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                  <Text style={{ fontSize: 20, marginRight: 12 }}>🔔</Text>
                  <Text style={{ flex: 1, fontSize: 16, color: colors.textPrimary }}>
                    {reminder.message}
                  </Text>
                </View>
              ))}
            </View>
          )}

        </View>
      </ScrollView>

      {/* Launch Greeting Overlay */}
      {showGreeting && (
        <LaunchGreetingOverlay
          name="Karan"
          onFinish={() => setShowGreeting(false)}
        />
      )}
    </View>
  );
}
