import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, FlatList, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Badge from '../Components/ui/Badge';
import EmptyState from '../Components/ui/EmptyState';
import { radius, spacing } from '../Utils/theme';

const HistoryScreen = () => {
  const [history, setHistory] = useState([]);
  const { theme } = useTheme();

  useEffect(() => {
    // History endpoint is not available; keep local empty state for now.
    setHistory([]);
  }, []);

  const renderItem = ({ item }) => (
    <Card style={styles.item}>
      <View style={styles.itemRow}>
        <View style={[styles.itemIcon, { backgroundColor: theme.primarySoft }]}>
          <Icon name="gift-outline" size={18} color={theme.primary} />
        </View>
        <View style={styles.itemText}>
          <Text style={[styles.event, { color: theme.text }]}>{item.event}</Text>
          <View style={styles.metaRow}>
            <Icon name="calendar-outline" size={12} color={theme.subtitle} />
            <Text style={[styles.date, { color: theme.subtitle }]}>{item.date}</Text>
          </View>
        </View>
        <Badge label={item.sharedWith || 'Pribadi'} tone="neutral" />
      </View>
    </Card>
  );

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Riwayat aktivitas</Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Semua momen dan pembagian hadiah kamu ada di sini.
        </Text>
      </View>

      {history.length === 0 ? (
        <EmptyState
          icon="time-outline"
          title="Belum ada riwayat"
          message="Setelah kamu membuat wishlist dan berbagi hadiah, aktivitasnya akan muncul di sini."
        />
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item, index) =>
            item && item.id ? item.id.toString() : index.toString()
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: { padding: spacing.lg, paddingBottom: spacing.sm },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: spacing.xxs, lineHeight: 19 },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  item: { marginBottom: spacing.sm },
  itemRow: { flexDirection: 'row', alignItems: 'center' },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  itemText: { flex: 1 },
  event: { fontSize: 15, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  date: { fontSize: 11, marginLeft: 4 },
});

export default HistoryScreen;
