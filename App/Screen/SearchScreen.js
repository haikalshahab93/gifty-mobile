import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { searchEverything } from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import EmptyState from '../Components/ui/EmptyState';
import { radius, spacing } from '../Utils/theme';
import { formatRupiah } from '../Utils/format';

const SUGGESTIONS = ['ultah', 'wedding', 'gadget', 'buku', 'liburan'];

const SearchScreen = () => {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const [term, setTerm] = useState('');
  const [results, setResults] = useState({ wishlists: [], items: [] });
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    const query = term.trim();
    if (query.length < 2) {
      setResults({ wishlists: [], items: [] });
      setSearched(false);
      setLoading(false);
      return undefined;
    }

    setLoading(true);
    const current = ++requestId.current;
    const timer = setTimeout(async () => {
      try {
        const data = await searchEverything(query);
        if (current === requestId.current) {
          setResults(data || { wishlists: [], items: [] });
          setSearched(true);
        }
      } finally {
        if (current === requestId.current) setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [term]);

  const openWishlist = (list) => {
    navigation.navigate('Wishlist-Item', {
      wishlistId: list.id,
      wishlisttitle: list.title,
      wishlistdate: list.eventDate,
    });
  };

  const total = results.wishlists.length + results.items.length;
  const hasQuery = term.trim().length >= 2;

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.searchCard}>
          <Field
            label="Cari semua wishlist dan hadiah"
            icon="search-outline"
            placeholder="Nama hadiah, judul, atau kategori..."
            value={term}
            onChangeText={setTerm}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
          />
          <View style={styles.suggestionRow}>
            {SUGGESTIONS.map((word) => (
              <TouchableOpacity
                key={word}
                activeOpacity={0.8}
                onPress={() => setTerm(word)}
                style={[styles.chip, { backgroundColor: theme.chipBg }]}
              >
                <Text style={[styles.chipText, { color: theme.chipText }]}>{word}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={theme.primary} />
            <Text style={[styles.loadingText, { color: theme.subtitle }]}>Mencari...</Text>
          </View>
        ) : null}

        {!hasQuery && !loading ? (
          <EmptyState
            icon="sparkles-outline"
            title="Cari dengan cepat"
            message="Ketik minimal dua huruf. Pencarian mencakup judul wishlist, kategori, nama hadiah, dan catatannya."
          />
        ) : null}

        {hasQuery && searched && !loading && total === 0 ? (
          <EmptyState
            icon="search-outline"
            title="Tidak ada hasil"
            message={`Tidak ada wishlist atau hadiah yang cocok dengan "${term.trim()}".`}
          />
        ) : null}

        {results.wishlists.length > 0 ? (
          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="albums-outline" size={18} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Wishlist</Text>
              <Text style={[styles.sectionCount, { color: theme.subtitle }]}>
                {results.wishlists.length}
              </Text>
            </View>
            {results.wishlists.map((list) => (
              <TouchableOpacity
                key={list.id}
                activeOpacity={0.85}
                onPress={() => openWishlist(list)}
                style={[styles.row, { borderTopColor: theme.border }]}
              >
                <View style={[styles.rowIcon, { backgroundColor: theme.primarySoft }]}>
                  <Icon name="gift-outline" size={18} color={theme.primary} />
                </View>
                <View style={styles.rowBody}>
                  <Text
                    style={[styles.rowTitle, { color: theme.text }]}
                    numberOfLines={1}
                  >
                    {list.title || 'Wishlist'}
                  </Text>
                  <Text
                    style={[styles.rowMeta, { color: theme.subtitle }]}
                    numberOfLines={1}
                  >
                    {list.category || 'Tanpa kategori'}
                    {list.description ? ` · ${list.description}` : ''}
                  </Text>
                </View>
                <Icon name="chevron-forward" size={18} color={theme.muted} />
              </TouchableOpacity>
            ))}
          </Card>
        ) : null}

        {results.items.length > 0 ? (
          <Card style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="pricetags-outline" size={18} color={theme.accent} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Hadiah</Text>
              <Text style={[styles.sectionCount, { color: theme.subtitle }]}>
                {results.items.length}
              </Text>
            </View>
            {results.items.map((item, index) => (
              <TouchableOpacity
                key={`${item.wishlistId}-${item.id || index}`}
                activeOpacity={0.85}
                onPress={() =>
                  openWishlist({
                    id: item.wishlistId,
                    title: item.wishlistTitle,
                    eventDate: item.eventDate,
                  })
                }
                style={[styles.row, { borderTopColor: theme.border }]}
              >
                <View style={[styles.rowIcon, { backgroundColor: theme.accentSoft }]}>
                  <Icon name="cube-outline" size={18} color={theme.accent} />
                </View>
                <View style={styles.rowBody}>
                  <Text
                    style={[styles.rowTitle, { color: theme.text }]}
                    numberOfLines={1}
                  >
                    {item.name || 'Hadiah'}
                  </Text>
                  <Text
                    style={[styles.rowMeta, { color: theme.subtitle }]}
                    numberOfLines={1}
                  >
                    {item.wishlistTitle || 'Wishlist'}
                    {Number(item.price) > 0 ? ` · ${formatRupiah(item.price)}` : ''}
                  </Text>
                </View>
                {item.claimedBy ? (
                  <Badge label="Diklaim" tone="primary" icon="checkmark-circle-outline" />
                ) : (
                  <Icon name="chevron-forward" size={18} color={theme.muted} />
                )}
              </TouchableOpacity>
            ))}
          </Card>
        ) : null}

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
  searchCard: { marginTop: spacing.md, marginBottom: spacing.md },
  suggestionRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: -spacing.xs },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  loadingText: { fontSize: 12, marginLeft: spacing.xs },
  section: { marginBottom: spacing.md },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginLeft: 6, flex: 1 },
  sectionCount: { fontSize: 12, fontWeight: '700' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: spacing.sm,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1, marginHorizontal: spacing.sm },
  rowTitle: { fontSize: 14, fontWeight: '700' },
  rowMeta: { fontSize: 11, marginTop: 2 },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    padding: spacing.xs,
  },
  backText: { fontSize: 12, fontWeight: '600', marginLeft: 2 },
});

export default SearchScreen;
