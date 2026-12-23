import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { getPublicWishlists } from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Badge from '../Components/ui/Badge';
import EmptyState from '../Components/ui/EmptyState';
import { radius, spacing } from '../Utils/theme';
import { countdownLabel, formatDateID } from '../Utils/format';

const ExploreScreen = () => {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await getPublicWishlists();
      setLists(result && result.data ? result.data : []);
    } catch (error) {
      console.error('Failed to load public wishlists:', error);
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

  const openWishlist = (list) => {
    navigation.navigate('Wishlist-Item', {
      wishlistId: list.id,
      wishlisttitle: list.title,
      wishlistdate: list.eventDate,
    });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity activeOpacity={0.88} onPress={() => openWishlist(item)}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.iconWrap, { backgroundColor: theme.primarySoft }]}>
            <Icon name="gift-outline" size={20} color={theme.primary} />
          </View>
          <View style={styles.body}>
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {item.title || 'Wishlist'}
            </Text>
            <Text style={[styles.owner, { color: theme.subtitle }]} numberOfLines={1}>
              oleh {item.ownerName || 'Pengguna'}
              {item.ownerUsername ? ` · @${item.ownerUsername}` : ''}
            </Text>
            <View style={styles.metaRow}>
              <Icon name="calendar-outline" size={12} color={theme.muted} />
              <Text style={[styles.meta, { color: theme.muted }]}>
                {formatDateID(item.eventDate)} · {countdownLabel(item.eventDate)}
              </Text>
            </View>
            {item.description ? (
              <Text style={[styles.desc, { color: theme.subtitle }]} numberOfLines={2}>
                {item.description}
              </Text>
            ) : null}
            <View style={styles.tags}>
              {item.category ? (
                <Badge label={item.category} tone="accent" icon="pricetag-outline" />
              ) : null}
              <Badge label="Publik" tone="primary" icon="globe-outline" style={styles.tag} />
            </View>
          </View>
          <Icon name="chevron-forward" size={18} color={theme.muted} />
        </View>
      </Card>
    </TouchableOpacity>
  );

  const header = (
    <View style={styles.header}>
      <Text style={[styles.heading, { color: theme.text }]}>Wishlist publik</Text>
      <Text style={[styles.subHeading, { color: theme.subtitle }]}>
        Lihat wishlist yang dibagikan terbuka oleh pengguna lain. Kamu bisa membantu mengklaim
        hadiah atau memberi ide.
      </Text>
    </View>
  );

  return (
    <Screen padded={false}>
      <FlatList
        data={lists}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={header}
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
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            {loading ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <EmptyState
                icon="compass-outline"
                title="Belum ada wishlist publik"
                message="Wishlist yang privasinya diatur ke Public akan muncul di sini."
              />
            )}
          </View>
        }
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  header: { paddingTop: spacing.lg, paddingBottom: spacing.md },
  heading: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subHeading: { fontSize: 13, lineHeight: 19, marginTop: spacing.xxs },
  card: { marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  body: { flex: 1, marginRight: spacing.xs },
  title: { fontSize: 15, fontWeight: '700' },
  owner: { fontSize: 11, marginTop: 2, fontWeight: '600' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  meta: { fontSize: 11, marginLeft: 4 },
  desc: { fontSize: 12, lineHeight: 17, marginTop: spacing.xs },
  tags: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.xs },
  tag: { marginLeft: spacing.xs },
  emptyWrap: { height: 320 },
});

export default ExploreScreen;
