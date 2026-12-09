import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, Text, FlatList, View, ActivityIndicator, RefreshControl } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { fetchWishlist } from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Badge from '../Components/ui/Badge';
import EmptyState from '../Components/ui/EmptyState';
import { radius, spacing } from '../Utils/theme';
import { countdownLabel, daysUntil, formatDateID, toMillis } from '../Utils/format';

const HistoryScreen = () => {
  const { theme } = useTheme();
  const [wishlists, setWishlists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchWishlist();
      setWishlists(data && data.data ? data.data : []);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const entries = useMemo(
    () => [...wishlists].sort((a, b) => toMillis(b.eventDate) - toMillis(a.eventDate)),
    [wishlists]
  );

  const completedCount = wishlists.filter((item) => item.completed).length;
  const upcomingCount = wishlists.filter((item) => {
    const days = daysUntil(item.eventDate);
    return days !== null && days >= 0 && !item.completed;
  }).length;

  const statusOf = (item) => {
    if (item.completed) {
      return { label: 'Selesai', tone: 'primary', icon: 'checkmark-done-outline' };
    }
    const days = daysUntil(item.eventDate);
    if (days !== null && days < 0) {
      return { label: 'Lewat', tone: 'neutral', icon: 'time-outline' };
    }
    return { label: 'Akan datang', tone: 'accent', icon: 'sparkles-outline' };
  };

  const renderItem = ({ item }) => {
    const status = statusOf(item);
    return (
      <Card style={styles.item}>
        <View style={styles.itemRow}>
          <View
            style={[
              styles.itemIcon,
              {
                backgroundColor:
                  item.type === 'COLLABORATIVE' ? theme.accentSoft : theme.primarySoft,
              },
            ]}
          >
            <Icon
              name={item.type === 'COLLABORATIVE' ? 'people-outline' : 'gift-outline'}
              size={18}
              color={item.type === 'COLLABORATIVE' ? theme.accent : theme.primary}
            />
          </View>
          <View style={styles.itemText}>
            <Text numberOfLines={1} style={[styles.event, { color: theme.text }]}>
              {item.title || 'Wishlist'}
            </Text>
            <View style={styles.metaRow}>
              <Icon name="calendar-outline" size={12} color={theme.subtitle} />
              <Text style={[styles.date, { color: theme.subtitle }]}>
                {formatDateID(item.eventDate)}
              </Text>
              <Text style={[styles.dot, { color: theme.muted }]}>·</Text>
              <Text style={[styles.date, { color: theme.subtitle }]}>
                {countdownLabel(item.eventDate)}
              </Text>
            </View>
            {item.category ? (
              <Text numberOfLines={1} style={[styles.category, { color: theme.muted }]}>
                {item.category}
              </Text>
            ) : null}
          </View>
          <Badge label={status.label} tone={status.tone} icon={status.icon} />
        </View>
      </Card>
    );
  };

  const header = (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.text }]}>Riwayat aktivitas</Text>
      <Text style={[styles.subtitle, { color: theme.subtitle }]}>
        Semua momen dan pembagian hadiah kamu ada di sini.
      </Text>
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.summaryValue, { color: theme.text }]}>{wishlists.length}</Text>
          <Text style={[styles.summaryLabel, { color: theme.subtitle }]}>Wishlist</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.summaryValue, { color: theme.primary }]}>{upcomingCount}</Text>
          <Text style={[styles.summaryLabel, { color: theme.subtitle }]}>Akan datang</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.summaryValue, { color: theme.accent }]}>{completedCount}</Text>
          <Text style={[styles.summaryLabel, { color: theme.subtitle }]}>Selesai</Text>
        </View>
      </View>
    </View>
  );

  return (
    <Screen padded={false}>
      <FlatList
        data={entries}
        renderItem={renderItem}
        keyExtractor={(item, index) => (item && item.id ? item.id.toString() : index.toString())}
        ListHeaderComponent={header}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
            progressBackgroundColor={theme.surface}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            {loading ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <EmptyState
                icon="time-outline"
                title="Belum ada riwayat"
                message="Setelah kamu membuat wishlist dan berbagi hadiah, aktivitasnya akan muncul di sini."
              />
            )}
          </View>
        }
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  header: { paddingTop: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, marginTop: spacing.xxs, lineHeight: 19 },
  summaryRow: { flexDirection: 'row', marginTop: spacing.md },
  summaryCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  summaryValue: { fontSize: 18, fontWeight: '800' },
  summaryLabel: { fontSize: 10, fontWeight: '600', marginTop: 2 },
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
  itemText: { flex: 1, marginRight: spacing.xs },
  event: { fontSize: 15, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  date: { fontSize: 11, marginLeft: 4 },
  dot: { fontSize: 11, marginHorizontal: 4 },
  category: { fontSize: 10, marginTop: 2 },
  emptyWrap: { height: 320 },
});

export default HistoryScreen;
