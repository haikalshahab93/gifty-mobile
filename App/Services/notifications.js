import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export const scheduleEventReminder = async (title, eventDateStr) => {
  try {
    if (Platform.OS === 'web') return null;
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return null;

    const eventDate = new Date(eventDateStr);
    if (isNaN(eventDate.getTime())) return null;

    // Remind 1 day before, at 9:00 AM local time
    const triggerDate = new Date(eventDate);
    triggerDate.setDate(triggerDate.getDate() - 1);
    triggerDate.setHours(9, 0, 0, 0);

    if (triggerDate <= new Date()) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Wishlist Event Reminder',
        body: `Upcoming: ${title} is tomorrow!`,
      },
      trigger: triggerDate,
    });
    return id;
  } catch (e) {
    console.error('Failed to schedule reminder:', e);
    return null;
  }
};