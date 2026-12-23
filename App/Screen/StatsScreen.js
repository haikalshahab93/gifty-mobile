import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { getStatsOverview } from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Badge from '../Components/ui/Badge';
import EmptyState from '../Components/ui/EmptyState';
import Button from '../Components/ui/Button';
import { radius, spacing } from '../Utils/theme';
import { countdownLabel, formatRupiah } from '../Utils/format';

const EMPTY = {
  totals: {
    wishlists: 0,
    totalItems: 0,
    claimedItems: 0,
    totalValue: 0,
    claimedValue: 0,
    savingValue: 0,
    completion: 0,
  },
  rows: [],
  categories: {},
};

const StatsScreen = () => {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const [stats, setStats] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await getStatsOverview();
    setStats(data || EMPTY);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        const data = await getStatsOverview();
        if (active) {
          setStats(data || EMPTY);
          setLoading(false);
        }
      })();
      return () => {
        active = false;
      };
    }, [])
  );

  const refresh = async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  };

  const { totals, rows, categories } = stats;
  const categoryEntries = Object.entries(categories || {}).sort((a, b) => b[1] - a[1]);
  const maxCategory = categoryEntries.length ? Math.max(...categoryEntries.map((entry) => entry[1])) : 1;
  const percent = Math.round((totals.completion || 0) * 100);

  const metrics = [
    { label: 'Wishlist', value: String(totals.wishlists), icon: 'albums-outline', tone: theme.accent },
    { label: 'Item', value: String(totals.totalItems), icon: 'gift-outline', tone: theme.primary },
    { label: 'Diklaim', value: String(totals.claimedItems), icon: 'checkmark-done-outline', tone: theme.primary },
    { label: 'Hemat', value: formatRupiah(totals.savingValue), icon: 'pricetag-outline', tone: theme.warning },
  ];

  if (!loading && totals.wishlists === 0) {
    return (
      <Screen scroll>
        <EmptyState
          icon="bar-chart-outline"
          title="Belum ada data untuk dianalisis"
          message="Buat wishlist pertama, lalu dasbor ini akan merangkum item, klaim, dan nilai hadiahmu."
          action={
            <Button
              compact
              title="Kembali ke beranda"
              icon="arrow-back-outline"
              onPress={() => navigation.goBack()}
            />
          }
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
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
      >
        <Card style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <Badge label={`${percent}% hadiah diklaim`} tone="primary" icon="sparkles-outline" />
              <Text style={[styles.heroTitle, { color: theme.text }]}>Dasbor hadiah</Text>
              <Text style={[styles.heroSubtitle, { color: theme.subtitle }]}>
                Rangkuman semua wishlist, dihitung langsung dari Firestore.
              </Text>
            </View>
            <View style={[styles.heroIcon, { backgroundColor: theme.primarySoft }]}>
              <Icon name="analytics-outline" size={22} color={theme.primary} />
            </View>
          </View>

          <View style={[styles.progressTrack, { backgroundColor: theme.chipBg }]}>
            <View
              style={[styles.progressFill, { backgroundColor: theme.primary, width: `${percent}%` }]}
            />
          </View>
          <View style={styles.progressLegend}>
            <Text style={[styles.legendText, { color: theme.subtitle }]}>
              {totals.claimedItems} dari {totals.totalItems} item sudah diklaim
            </Text>
            <Text style={[styles.legendText, { color: theme.primary, fontWeight: '800' }]}>
              {percent}%
            </Text>
          </View>

          <View style={[styles.valueRow, { borderTopColor: theme.border }]}>
            <View style={styles.valueBlock}>
              <Text style={[styles.valueLabel, { color: theme.subtitle }]}>Total nilai</Text>
              <Text style={[styles.valueNumber, { color: theme.text }]} numberOfLines={1}>
                {formatRupiah(totals.totalValue)}
              </Text>
            </View>
            <View style={[styles.valueDivider, { backgroundColor: theme.border }]} />
            <View style={styles.valueBlock}>
              <Text style={[styles.valueLabel, { color: theme.subtitle }]}>Sudah diklaim</Text>
              <Text style={[styles.valueNumber, { color: theme.primary }]} numberOfLines={1}>
                {formatRupiah(totals.claimedValue)}
              </Text>
            </View>
          </View>
        </Card>

        <View style={styles.metricGrid}>
          {metrics.map((metric) => (
            <View
              key={metric.label}
              style={[styles.metricCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <View style={[styles.metricIcon, { backgroundColor: theme.surfaceAlt }]}>
                <Icon name={metric.icon} size={16} color={metric.tone} />
              </View>
              <Text style={[styles.metricValue, { color: theme.text }]} numberOfLines={1}>
                {metric.value}
              </Text>
              <Text style={[styles.metricLabel, { color: theme.subtitle }]}>{metric.label}</Text>
            </View>
          ))}
        </View>

        <Card style={styles.card}>
          <View style={styles.blockHeader}>
            <Icon name="pie-chart-outline" size={18} color={theme.accent} />
            <Text style={[styles.blockTitle, { color: theme.text }]}>Wishlist per kategori</Text>
            <Text style={[styles.blockCount, { color: theme.subtitle }]}>
              {categoryEntries.length}
            </Text>
          </View>

          {categoryEntries.length === 0 ? (
            <Text style={[styles.muted, { color: theme.subtitle }]}>
              Tambahkan kategori saat membuat wishlist supaya grafik ini terisi.
            </Text>
          ) : (
            categoryEntries.map(([name, count]) => (
              <View key={name} style={styles.categoryRow}>
                <View style={styles.categoryHead}>
                  <Text style={[styles.categoryName, { color: theme.text }]} numberOfLines={1}>
                    {name}
                  </Text>
                  <Text style={[styles.categoryCount, { color: theme.subtitle }]}>{count}</Text>
                </View>
                <View style={[styles.categoryTrack, { backgroundColor: theme.chipBg }]}>
                  <View
                    style={[
                      styles.categoryFill,
                      {
                        backgroundColor: theme.accent,
                        width: `${Math.max((count / maxCategory) * 100, 8)}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            ))
          )}
        </Card>

        <Card style={styles.card}>
          <View style={styles.blockHeader}>
            <Icon name="albums-outline" size={18} color={theme.primary} />
            <Text style={[styles.blockTitle, { color: theme.text }]}>Nilai per wishlist</Text>
            <Text style={[styles.blockCount, { color: theme.subtitle }]}>{rows.length}</Text>
          </View>

          {rows.length === 0 ? (
            <Text style={[styles.muted, { color: theme.subtitle }]}>Belum ada wishlist.</Text>
          ) : (
            rows.map((row) => {
              const rowPercent = row.totalItems
                ? Math.round((row.claimedItems / row.totalItems) * 100)
                : 0;
              return (
                <TouchableOpacity
                  key={row.id}
                  activeOpacity={0.85}
                  onPress={() =>
                    navigation.navigate('Wishlist-Item', {
                      wishlistId: row.id,
                      wishlisttitle: row.title,
                      wishlistdate: row.eventDate,
                    })
                  }
                  style={[styles.rowItem, { borderColor: theme.border }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.rowTitle, { color: theme.text }]} numberOfLines={1}>
                      {row.title}
                    </Text>
                    <Text style={[styles.rowMeta, { color: theme.subtitle }]} numberOfLines={1}>
                      {row.category} · {formatRupiah(row.value)} · {countdownLabel(row.eventDate)}
                    </Text>
                    <View style={[styles.rowTrack, { backgroundColor: theme.chipBg }]}>
                      <View
                        style={[
                          styles.rowFill,
                          { backgroundColor: row.completed ? theme.accent : theme.primary, width: `${rowPercent}%` },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.rowRight}>
                    <Text style={[styles.rowPercent, { color: theme.text }]}>{rowPercent}%</Text>
                    <Text style={[styles.rowCount, { color: theme.subtitle }]}>
                      {row.claimedItems}/{row.totalItems}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </Card>

        <TouchableOpacity
          style={styles.backLink}
          onPress={() => navigation.goBack()}
          activeOpacity={0.8}
        >
          <Icon name="chevron-back" size={16} color={theme.subtitle} />
          <Text style={[styles.backText, { color: theme.subtitle }]}>Kembali</Text>
        </TouchableOpacity>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  hero: { marginTop: spacing.md, marginBottom: spacing.md },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start' },
  heroTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.6, marginTop: spacing.xs },
  heroSubtitle: { fontSize: 12, lineHeight: 18, marginTop: 2 },
  heroIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  progressTrack: { height: 9, borderRadius: 5, overflow: 'hidden', marginTop: spacing.md },
  progressFill: { height: 9, borderRadius: 5 },
  progressLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  legendText: { fontSize: 11, fontWeight: '600' },
  valueRow: { flexDirection: 'row', borderTopWidth: 1, marginTop: spacing.md, paddingTop: spacing.md },
  valueBlock: { flex: 1 },
  valueDivider: { width: 1, marginHorizontal: spacing.sm },
  valueLabel: { fontSize: 10, fontWeight: '600', marginBottom: 2 },
  valueNumber: { fontSize: 15, fontWeight: '800' },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  metricCard: {
    width: '48%',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  metricIcon: {
    width: 30,
    height: 30,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  metricValue: { fontSize: 15, fontWeight: '800' },
  metricLabel: { fontSize: 10, fontWeight: '600', marginTop: 2 },
  card: { marginTop: spacing.sm, marginBottom: spacing.sm },
  blockHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  blockTitle: { fontSize: 16, fontWeight: '700', marginLeft: 6, flex: 1 },
  blockCount: { fontSize: 12, fontWeight: '600' },
  muted: { fontSize: 12, lineHeight: 18 },
  categoryRow: { marginBottom: spacing.sm },
  categoryHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  categoryName: { fontSize: 12, fontWeight: '700', flex: 1 },
  categoryCount: { fontSize: 11, fontWeight: '700' },
  categoryTrack: { height: 7, borderRadius: 4, overflow: 'hidden' },
  categoryFill: { height: 7, borderRadius: 4 },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: spacing.sm,
  },
  rowTitle: { fontSize: 13, fontWeight: '700' },
  rowMeta: { fontSize: 10, marginTop: 2 },
  rowTrack: { height: 5, borderRadius: 3, overflow: 'hidden', marginTop: 6, width: '92%' },
  rowFill: { height: 5, borderRadius: 3 },
  rowRight: { alignItems: 'flex-end', marginLeft: spacing.sm, width: 52 },
  rowPercent: { fontSize: 13, fontWeight: '800' },
  rowCount: { fontSize: 10, fontWeight: '600' },
  backLink: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', padding: spacing.xs },
  backText: { fontSize: 12, fontWeight: '600', marginLeft: 2 },
});

export default StatsScreen;
