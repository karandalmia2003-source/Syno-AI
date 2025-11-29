import React, { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import ManualEntryModal from '../../components/ManualEntryModal';
import { useData } from '../../contexts/DataContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function CalendarScreen() {
  const { colors } = useTheme();
  const { reminders, isLoading, refreshReminders, addManualReminder } = useData();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<number | null>(null);

  // Dynamic calendar generation for selected month
  const today = new Date();
  const currentYear = selectedYear;
  const currentMonth = selectedMonth;
  const currentDate = today.getDate();
  const isCurrentMonth = today.getMonth() === selectedMonth && today.getFullYear() === selectedYear;

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  // Get first day of month (0 = Sunday, 1 = Monday, etc.)
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();

  // Get number of days in current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Generate calendar dates array
  const calendarDates: (number | null)[] = [];

  // Add empty cells for days before the first day of month
  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDates.push(null);
  }

  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDates.push(day);
  }

  // Check if a date has reminders
  const hasReminder = (day: number | null) => {
    if (!day) return false;
    return reminders.some(r => {
      const d = new Date(r.timestamp);
      return d.getDate() === day &&
        d.getMonth() === currentMonth &&
        d.getFullYear() === currentYear;
    });
  };

  const handleAddReminder = () => {
    setIsModalVisible(true);
  };

  const onReminderSubmit = async (text: string, date?: string) => {
    await addManualReminder(text, date);
  };

  const goToPreviousMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refreshReminders} tintColor={colors.textPrimary} />
      }
    >
      <View style={styles.content}>

        {/* Title Section */}
        <Text style={[styles.title, { color: colors.textPrimary }]}>Calendar</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your events, reminders & schedule</Text>

        {/* Month Header */}
        <View style={styles.monthHeader}>
          <Pressable
            style={[styles.monthArrow, { backgroundColor: colors.surface }]}
            onPress={goToPreviousMonth}
          >
            <Text style={[styles.monthArrowText, { color: colors.textPrimary }]}>‹</Text>
          </Pressable>

          <View style={styles.monthCenter}>
            <Text style={[styles.monthName, { color: colors.textPrimary }]}>{monthNames[currentMonth]}</Text>
            <Text style={[styles.monthYear, { color: colors.textSecondary }]}>{currentYear}</Text>
          </View>

          <Pressable
            style={[styles.monthArrow, { backgroundColor: colors.surface }]}
            onPress={goToNextMonth}
          >
            <Text style={[styles.monthArrowText, { color: colors.textPrimary }]}>›</Text>
          </Pressable>
        </View>

        {/* Calendar Grid */}
        <View style={[styles.calendarCard, {
          backgroundColor: colors.card,
          borderColor: colors.border
        }]}>
          {/* Days of Week Header */}
          <View style={styles.weekRow}>
            {daysOfWeek.map((day, index) => (
              <View key={index} style={styles.dayHeader}>
                <Text style={[styles.dayHeaderText, { color: colors.textSecondary }]}>{day}</Text>
              </View>
            ))}
          </View>

          {/* Calendar Dates Grid */}
          <View style={styles.datesGrid}>
            {calendarDates.map((date, index) => (
              <View key={index} style={styles.dateCell}>
                {date !== null && (
                  <Pressable
                    onPress={() => {
                      setSelectedDate(date);
                      console.log('Selected date:', new Date(currentYear, currentMonth, date).toDateString());
                    }}
                    style={({ pressed }) => [
                      styles.dateBox,
                      { backgroundColor: colors.surface },
                      date === currentDate && isCurrentMonth && { backgroundColor: colors.accent },
                      hasReminder(date) && !(date === currentDate && isCurrentMonth) && { borderColor: colors.accent, borderWidth: 1 },
                      selectedDate === date && { borderColor: colors.accent, borderWidth: 2 },
                      pressed && { opacity: 0.7 }
                    ]}
                  >
                    <Text style={[
                      styles.dateText,
                      { color: colors.textPrimary },
                      date === currentDate && isCurrentMonth && styles.dateTextToday
                    ]}>
                      {date}
                    </Text>
                    {/* Dot for reminder */}
                    {hasReminder(date) && (
                      <View style={[
                        styles.reminderDot,
                        { backgroundColor: (date === currentDate && isCurrentMonth) ? '#FFF' : colors.accent }
                      ]} />
                    )}
                  </Pressable>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Upcoming Events Section */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, marginBottom: 16 }}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: 0, marginBottom: 0 }]}>Upcoming Reminders</Text>
          <Pressable onPress={handleAddReminder}>
            <Text style={{ color: colors.accent, fontWeight: '600' }}>+ Add</Text>
          </Pressable>
        </View>

        {(() => {
          // Filter reminders based on selected date
          const filteredReminders = selectedDate
            ? reminders.filter(r => {
              const d = new Date(r.timestamp);
              return d.getDate() === selectedDate &&
                d.getMonth() === currentMonth &&
                d.getFullYear() === currentYear;
            })
            : reminders;

          return filteredReminders.length === 0 && !isLoading ? (
            /* Empty State Card */
            <View style={[styles.emptyCard, { backgroundColor: colors.surface }]}>
              <Text style={styles.emptyIcon}>📅</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {selectedDate ? `No reminders for ${monthNames[currentMonth]} ${selectedDate}` : 'No upcoming reminders'}
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                {selectedDate ? 'Click "+ Add" to create a reminder' : 'Everything is cleared for now'}
              </Text>
            </View>
          ) : (
            /* Reminders List */
            <View style={{ gap: 12 }}>
              {filteredReminders.map((reminder) => (
                <View key={reminder.id} style={[styles.reminderCard, { backgroundColor: colors.surface }]}>
                  <View style={styles.reminderHeader}>
                    <Text style={[styles.reminderTime, { color: colors.accent }]}>
                      {new Date(reminder.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                    <Text style={[styles.reminderDate, { color: colors.textSecondary }]}>
                      {new Date(reminder.timestamp).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={[styles.reminderMessage, { color: colors.textPrimary }]}>{reminder.message}</Text>
                </View>
              ))}
            </View>
          );
        })()}

      </View>

      <ManualEntryModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onSubmit={onReminderSubmit}
        title="New Reminder"
        placeholder="What should I remind you about?"
        showDatePicker={true}
        initialDate={selectedDate ? `${monthNames[currentMonth]} ${selectedDate}` : ''}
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
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 32,
    marginBottom: 20,
  },
  monthArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthArrowText: {
    fontSize: 24,
    fontWeight: '600',
  },
  monthCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  monthName: {
    fontSize: 22,
    fontWeight: '700',
  },
  monthYear: {
    fontSize: 22,
    fontWeight: '400',
  },
  calendarCard: {
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  dayHeader: {
    width: 40,
    alignItems: 'center',
  },
  dayHeaderText: {
    fontSize: 14,
    fontWeight: '600',
  },
  datesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dateCell: {
    width: '14.28%', // 100% / 7 days
    aspectRatio: 1,
    padding: 2,
  },
  dateBox: {
    flex: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dateTextToday: {
    color: '#FFFFFF',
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
  reminderDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 4,
  },
  reminderCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reminderTime: {
    fontSize: 18,
    fontWeight: '700',
  },
  reminderDate: {
    fontSize: 12,
  },
  reminderMessage: {
    fontSize: 16,
    lineHeight: 22,
  },
});
