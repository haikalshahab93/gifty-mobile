import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Modal,
  TextInput,
  Share,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { getAllItemWishlist } from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Badge from '../Components/ui/Badge';
import Field from '../Components/ui/Field';
import EmptyState from '../Components/ui/EmptyState';
import { radius, spacing } from '../Utils/theme';

const WishlistItemScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { wishlistId, wishlisttitle, wishlistdate } = route.params;
  const { theme } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [claimedItems, setClaimedItems] = useState({});
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [title] = useState('');
  const [options, setOptions] = useState(['', '', '']);

  const fetchItems = async () => {
    try {
      const data = await getAllItemWishlist(wishlistId);
      setItems(data && data.data ? data.data : []);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    try {
      await fetchItems();
      await loadLocalState();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchItems();
    loadLocalState();
  }, [wishlistId]);

  useFocusEffect(
    React.useCallback(() => {
      fetchItems();
    }, [wishlistId])
  );

  const loadLocalState = async () => {
    try {
      const claimedRaw = await AsyncStorage.getItem(`claimed_${wishlistId}`);
      if (claimedRaw) setClaimedItems(JSON.parse(claimedRaw));
      const commentsRaw = await AsyncStorage.getItem(`comments_${wishlistId}`);
      if (commentsRaw) setComments(JSON.parse(commentsRaw));
    } catch (e) {
      console.error('Failed to load local state:', e);
    }
  };

  const persistClaimed = async (next) => {
    try {
      await AsyncStorage.setItem(`claimed_${wishlistId}`, JSON.stringify(next));
    } catch (e) {}
  };
  const persistComments = async (next) => {
    try {
      await AsyncStorage.setItem(`comments_${wishlistId}`, JSON.stringify(next));
    } catch (e) {}
  };

  const toggleClaimed = (id) => {
    setClaimedItems((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      persistClaimed(next);
      return next;
    });
  };

  const handleSave = () => {
    console.log('Title:', title);
    console.log('Options:', options);
    setModalVisible(false);
  };

  const handleAddItem = () => {
    navigation.navigate('CreateItem-Wishlist', { wishlistId: wishlistId });
  };

  const handleShare = async () => {
    try {
      const itemLines = items.map((it) => `- ${it.name} (${it.price})`).join('\n');
      await Share.share({
        title: wishlisttitle,
        message: `${wishlisttitle}\n${wishlistdate}\n\n${itemLines}`,
      });
    } catch (error) {
      console.error('Failed to share wishlist:', error);
    }
  };

  const claimedCount = items.filter((it) => claimedItems[it.id]).length;

  const renderGridItem = ({ item }) => {
    const claimed = claimedItems[item.id];
    const goodPrice =
      item.targetPrice && Number(item.price) <= Number(item.targetPrice);
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.gridItem}
        onPress={() => toggleClaimed(item.id)}
      >
        <Card padded={false} style={styles.itemCard}>
          <View style={styles.itemImageWrap}>
            <Image
              source={require('./../../assets/images/coin.jpg')}
              style={styles.itemImage}
              resizeMode="cover"
            />
            {goodPrice ? (
              <View style={styles.badgeTopLeft}>
                <Badge label="Harga bagus" tone="warning" icon="flame-outline" />
              </View>
            ) : null}
            {claimed ? (
              <View style={styles.claimedOverlay}>
                <View style={[styles.claimedPill, { backgroundColor: theme.primary }]}>
                  <Icon name="checkmark" size={13} color={theme.primaryText} />
                  <Text style={[styles.claimedText, { color: theme.primaryText }]}>
                    Diklaim
                  </Text>
                </View>
              </View>
            ) : null}
          </View>
          <View style={styles.itemBody}>
            <Text
              numberOfLines={1}
              style={[styles.itemName, { color: theme.text }]}
            >
              {item.name}
            </Text>
            <Text style={[styles.itemPrice, { color: theme.primary }]}>
              {item.price}
            </Text>
            {item.details ? (
              <Text
                numberOfLines={1}
                style={[styles.itemDetails, { color: theme.subtitle }]}
              >
                {item.details}
              </Text>
            ) : null}
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const header = (
    <View>
      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Badge
              label={claimedCount > 0 ? `${claimedCount} diklaim` : 'Siap diisi'}
              tone={claimedCount > 0 ? 'primary' : 'neutral'}
              icon="gift-outline"
            />
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {wishlisttitle}
            </Text>
            <View style={styles.metaRow}>
              <Icon name="calendar-outline" size={13} color={theme.subtitle} />
              <Text style={[styles.date, { color: theme.subtitle }]}>
                {wishlistdate || 'Tanpa tanggal'}
              </Text>
            </View>
          </View>
          <View style={[styles.itemCount, { backgroundColor: theme.primarySoft }]}>
            <Text style={[styles.itemCountValue, { color: theme.primary }]}>
              {items.length}
            </Text>
            <Text style={[styles.itemCountLabel, { color: theme.primary }]}>item</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <Button
            compact
            title="Tambah item"
            icon="add"
            onPress={handleAddItem}
            style={styles.actionButton}
          />
          <Button
            compact
            variant="secondary"
            title="Bagikan"
            icon="share-social-outline"
            onPress={handleShare}
            style={styles.actionButton}
          />
          <TouchableOpacity
            onPress={() => setModalVisible(true)}
            style={[styles.iconAction, { backgroundColor: theme.accentSoft }]}
          >
            <Icon name="stats-chart-outline" size={18} color={theme.accent} />
          </TouchableOpacity>
        </View>
      </Card>

      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Daftar hadiah</Text>
        <Text style={[styles.sectionHint, { color: theme.subtitle }]}>
          Ketuk kartu untuk menandai sudah diklaim
        </Text>
      </View>
    </View>
  );

  return (
    <Screen padded={false}>
      <FlatList
        data={items}
        renderItem={renderGridItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        ListHeaderComponent={header}
        columnWrapperStyle={styles.column}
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
                icon="gift-outline"
                title="Belum ada hadiah di sini"
                message="Tambahkan item pertama supaya teman tahu apa yang kamu inginkan."
                action={
                  <Button
                    compact
                    title="Tambah item"
                    icon="add"
                    onPress={handleAddItem}
                  />
                }
              />
            )}
          </View>
        }
        ListFooterComponent={
          <Card style={styles.commentsSection}>
            <View style={styles.commentsHeader}>
              <Icon name="chatbubbles-outline" size={18} color={theme.accent} />
              <Text style={[styles.commentsTitle, { color: theme.text }]}>
                Komentar
              </Text>
              <Text style={[styles.commentsCount, { color: theme.subtitle }]}>
                {comments.length}
              </Text>
            </View>

            {comments.length === 0 ? (
              <Text style={[styles.noComments, { color: theme.subtitle }]}>
                Belum ada komentar. Mulai diskusi soal hadiah ini.
              </Text>
            ) : (
              comments.map((c, i) => (
                <View
                  key={i}
                  style={[styles.commentItem, { backgroundColor: theme.surfaceAlt }]}
                >
                  <View style={[styles.commentAvatar, { backgroundColor: theme.primarySoft }]}>
                    <Icon name="person" size={13} color={theme.primary} />
                  </View>
                  <Text style={[styles.commentText, { color: theme.text }]}>{c}</Text>
                </View>
              ))
            )}

            <View style={styles.commentInputRow}>
              <TextInput
                style={[
                  styles.commentInput,
                  {
                    borderColor: theme.border,
                    color: theme.text,
                    backgroundColor: theme.inputBg,
                  },
                ]}
                placeholder="Tulis komentar..."
                placeholderTextColor={theme.muted}
                value={newComment}
                onChangeText={setNewComment}
              />
              <TouchableOpacity
                style={[styles.commentButton, { backgroundColor: theme.primary }]}
                onPress={() => {
                  if (newComment.trim() !== '') {
                    setComments((prev) => {
                      const next = [...prev, newComment.trim()];
                      persistComments(next);
                      return next;
                    });
                    setNewComment('');
                  }
                }}
              >
                <Icon name="send" size={16} color={theme.primaryText} />
              </TouchableOpacity>
            </View>
          </Card>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={handleAddItem}
        activeOpacity={0.9}
      >
        <Icon name="add" size={26} color={theme.primaryText} />
      </TouchableOpacity>

      <Modal
        animationType="fade"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <View style={styles.sheetHandle} />
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={[styles.sheetTitle, { color: theme.text }]}>
                Buat polling hadiah
              </Text>
              <Text style={[styles.sheetSubtitle, { color: theme.subtitle }]}>
                Kumpulkan pendapat teman tentang hadiah yang paling cocok.
              </Text>
              <Field
                label="Judul polling"
                icon="podium-outline"
                placeholder={wishlisttitle}
                value={wishlisttitle}
                editable={false}
              />
              {options.map((option, index) => (
                <Field
                  key={index}
                  label={`Opsi ${index + 1}`}
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChangeText={(text) => {
                    const newOptions = [...options];
                    newOptions[index] = text;
                    setOptions(newOptions);
                  }}
                />
              ))}
              <Button
                title="Simpan polling"
                icon="checkmark-circle-outline"
                onPress={handleSave}
              />
              <Button
                variant="ghost"
                title="Tutup"
                onPress={() => setModalVisible(false)}
                style={styles.sheetGhost}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
};

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: 110 },
  column: { justifyContent: 'space-between' },
  hero: { marginTop: spacing.md, marginBottom: spacing.lg },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start' },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: spacing.xs,
    lineHeight: 30,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xxs },
  date: { fontSize: 12, marginLeft: 5 },
  itemCount: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 58,
    height: 58,
    borderRadius: radius.md,
    marginLeft: spacing.sm,
  },
  itemCountValue: { fontSize: 20, fontWeight: '800' },
  itemCountLabel: { fontSize: 10, fontWeight: '600' },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  actionButton: { flex: 1, marginRight: spacing.xs },
  iconAction: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: { marginBottom: spacing.sm },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  sectionHint: { fontSize: 11, marginTop: 2 },
  gridItem: { flex: 1, marginBottom: spacing.md },
  itemCard: { overflow: 'hidden' },
  itemImageWrap: { position: 'relative' },
  itemImage: { width: '100%', height: 120 },
  badgeTopLeft: { position: 'absolute', top: 8, left: 8 },
  claimedOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8, 14, 12, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
  },
  claimedText: { fontSize: 11, fontWeight: '700', marginLeft: 4 },
  itemBody: { padding: spacing.sm },
  itemName: { fontSize: 14, fontWeight: '700' },
  itemPrice: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  itemDetails: { fontSize: 11, marginTop: 2 },
  emptyWrap: { height: 280 },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  commentsSection: { marginTop: spacing.xs, marginBottom: spacing.lg },
  commentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  commentsTitle: { fontSize: 16, fontWeight: '700', marginLeft: 6, flex: 1 },
  commentsCount: { fontSize: 12, fontWeight: '600' },
  noComments: { fontSize: 12, marginBottom: spacing.sm, lineHeight: 18 },
  commentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xs,
    borderRadius: radius.sm,
    marginBottom: spacing.xs,
  },
  commentAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  commentText: { fontSize: 13, flex: 1 },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    height: 42,
    marginRight: spacing.xs,
    fontSize: 13,
  },
  commentButton: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    maxHeight: '92%',
  },
  sheetHandle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(128,140,160,0.4)',
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  sheetTitle: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  sheetSubtitle: { fontSize: 13, marginTop: 4, marginBottom: spacing.md, lineHeight: 19 },
  sheetGhost: { marginTop: spacing.xs },
});

export default WishlistItemScreen;
