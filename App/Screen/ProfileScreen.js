import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  FlatList,
  TextInput,
  Modal,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import {
  fetchWishlist,
  deleteWishlist,
  updateUsernameInDatabase,
  logoutUser,
  updateWishlist,
  setWishlistCompleted,
  duplicateWishlist,
} from '../Services';
import { useAuth } from '../Context/AuthContext';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import EmptyState from '../Components/ui/EmptyState';
import { radius, spacing } from '../Utils/theme';
import { countdownLabel, formatDateID } from '../Utils/format';

const TABS = [
  { key: 'PERSONAL', label: 'Personal', icon: 'lock-closed-outline' },
  { key: 'COLLABORATIVE', label: 'Kolaboratif', icon: 'people-outline' },
];

export default function ProfileScreen() {
  const [selectedTab, setSelectedTab] = useState('PERSONAL');
  const [modalVisible, setModalVisible] = useState(false);
  const [wishlistData, setWishlistData] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const { setIsLoggedIn, setloading, setUser, user } = useAuth();
  const { theme, isDark, toggleDark } = useTheme();
  const [selectedWishlistId, setSelectedWishlistId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [avatarUri, setAvatarUri] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [selectedWishlist, setSelectedWishlist] = useState(null);
  const [editWishlistModal, setEditWishlistModal] = useState(false);
  const [savingWishlist, setSavingWishlist] = useState(false);
  const [wishlistForm, setWishlistForm] = useState({
    id: '',
    title: '',
    eventDate: '',
    category: '',
    description: '',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchWishlist();
        const list = data && data.data ? data.data : [];
        setWishlistData(list);
        await AsyncStorage.setItem('cachedWishlists', JSON.stringify(list));
      } catch (error) {
        console.error('Failed to fetch wishlist:', error);
        try {
          const cached = await AsyncStorage.getItem('cachedWishlists');
          if (cached) setWishlistData(JSON.parse(cached));
        } catch (e) {
          console.error('Failed to load cached wishlists:', e);
        }
      } finally {
        setLoadingList(false);
      }
    };
    load();
  }, [selectedTab, modalVisible]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      const data = await fetchWishlist();
      const list = data && data.data ? data.data : [];
      setWishlistData(list);
      await AsyncStorage.setItem('cachedWishlists', JSON.stringify(list));
    } catch (error) {
      console.error('Failed to refresh wishlist:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const loadAvatar = async () => {
      try {
        const uri = await AsyncStorage.getItem('avatarUri');
        if (uri) setAvatarUri(uri);
      } catch (e) {}
    };
    loadAvatar();
  }, []);

  const pickAvatar = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return;
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });
      if (!result.canceled && result.assets && result.assets.length) {
        const uri = result.assets[0].uri;
        setAvatarUri(uri);
        await AsyncStorage.setItem('avatarUri', uri);
      }
    } catch (e) {
      console.error('Failed to pick avatar:', e);
    }
  };

  const deleteSelectedWishlist = async () => {
    try {
      await deleteWishlist(selectedWishlistId);
      const data = await fetchWishlist();
      setWishlistData(data && data.data ? data.data : []);
    } catch (error) {
      console.error('Failed to delete wishlist:', error);
    } finally {
      setModalVisible(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Hapus wishlist?',
      'Wishlist beserta hadiah dan komentarnya akan dihapus.',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: deleteSelectedWishlist },
      ]
    );
  };

  const openEditWishlist = (item) => {
    if (!item) return;
    setWishlistForm({
      id: item.id,
      title: item.title || '',
      eventDate: item.eventDate || '',
      category: item.category || '',
      description: item.description || '',
    });
    setModalVisible(false);
    setEditWishlistModal(true);
  };

  const handleSaveWishlist = async () => {
    if (!wishlistForm.title.trim() || !wishlistForm.eventDate.trim()) return;
    setSavingWishlist(true);
    try {
      await updateWishlist(wishlistForm.id, {
        title: wishlistForm.title.trim(),
        eventDate: wishlistForm.eventDate.trim(),
        category: wishlistForm.category.trim(),
        description: wishlistForm.description.trim(),
      });
      setEditWishlistModal(false);
      await refresh();
    } catch (error) {
      console.error('Failed to update wishlist:', error);
    } finally {
      setSavingWishlist(false);
    }
  };

  const handleToggleCompleted = async (item) => {
    if (!item) return;
    setModalVisible(false);
    try {
      await setWishlistCompleted(item.id, !item.completed);
      await refresh();
    } catch (error) {
      console.error('Failed to update wishlist status:', error);
    }
  };

  const handleDuplicate = async (item) => {
    if (!item) return;
    setModalVisible(false);
    try {
      await duplicateWishlist(item.id, {
        keepCollaborators: item.type === 'COLLABORATIVE',
      });
      await refresh();
    } catch (error) {
      console.error('Failed to duplicate wishlist:', error);
    }
  };

  const openCollaborators = (item) => {
    if (!item) return;
    setModalVisible(false);
    navigation.navigate('Collaborators', {
      wishlistId: item.id,
      wishlistTitle: item.title,
    });
  };

  const handleLogout = async () => {
    const response = await logoutUser(setIsLoggedIn, setloading, setUser);
    if (!response.success) {
      console.log(response.message);
    }
  };

  const matchesSearch = (item) => {
    if (!searchText.trim()) return true;
    const q = searchText.toLowerCase();
    return (
      (item.title || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q)
    );
  };

  const personalData = wishlistData.filter(
    (item) => item.type === 'PERSONAL' && matchesSearch(item)
  );
  const collaborativeData = wishlistData.filter(
    (item) => item.type === 'COLLABORATIVE' && matchesSearch(item)
  );
  const data = selectedTab === 'PERSONAL' ? personalData : collaborativeData;
  const totalSame = wishlistData.filter((item) => item.type === selectedTab).length;

  const renderWishlistItem = ({ item }) => (
    <Card padded={false} style={styles.wishlistCard}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() =>
          navigation.navigate('Wishlist-Item', {
            wishlistId: item.id,
            wishlisttitle: item.title,
            wishlistdate: item.eventDate,
          })
        }
      >
        <View
          style={[
            styles.cover,
            {
              backgroundColor:
                item.type === 'COLLABORATIVE' ? theme.accentSoft : theme.primarySoft,
            },
          ]}
        >
          <View
            style={[
              styles.coverBlob,
              {
                backgroundColor:
                  item.type === 'COLLABORATIVE' ? theme.accent : theme.primary,
              },
            ]}
          />
          <View
            style={[
              styles.coverBlobSmall,
              {
                backgroundColor:
                  item.type === 'COLLABORATIVE' ? theme.accent : theme.primary,
              },
            ]}
          />
          <Icon
            name={item.type === 'COLLABORATIVE' ? 'people' : 'gift'}
            size={38}
            color={item.type === 'COLLABORATIVE' ? theme.accent : theme.primary}
          />
          {item.privacy ? (
            <View style={styles.imageBadge}>
              <Badge
                label={item.privacy}
                tone={item.privacy === 'public' ? 'primary' : 'neutral'}
                icon={item.privacy === 'public' ? 'globe-outline' : 'lock-closed-outline'}
              />
            </View>
          ) : null}
        </View>
        <View style={styles.cardBody}>
          <Text numberOfLines={1} style={[styles.cardTitle, { color: theme.text }]}>
            {item.title}
          </Text>
          <Text numberOfLines={1} style={[styles.cardDate, { color: theme.subtitle }]}>
            {formatDateID(item.eventDate)}
          </Text>
          <View style={styles.cardFooter}>
            <View
              style={[styles.smallChip, { backgroundColor: theme.chipBg }]}
            >
              <Icon name="gift-outline" size={12} color={theme.primary} />
              <Text style={[styles.smallChipText, { color: theme.chipText }]}>
                {item.category || 'Wishlist'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.optionsButton}
              onPress={() => {
                setSelectedWishlistId(item.id);
                setSelectedWishlist(item);
                setModalVisible(true);
              }}
            >
              <Icon name="ellipsis-horizontal" size={18} color={theme.muted} />
            </TouchableOpacity>
          </View>
          <View style={styles.statusRow}>
            <Icon
              name={item.completed ? 'checkmark-done-outline' : 'hourglass-outline'}
              size={11}
              color={item.completed ? theme.primary : theme.accent}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.statusText,
                { color: item.completed ? theme.primary : theme.accent },
              ]}
            >
              {item.completed ? 'Selesai' : countdownLabel(item.eventDate)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Card>
  );

  const header = (
    <View>
      <View style={styles.topBar}>
        <Text style={[styles.eyebrow, { color: theme.subtitle }]}>Profil kamu</Text>
        <View style={styles.topActions}>
          <TouchableOpacity
            onPress={() => navigation.navigate('SetupPayment')}
            style={[styles.iconButton, { backgroundColor: theme.chipBg, marginRight: spacing.xs }]}
          >
            <Icon name="wallet-outline" size={18} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Join-Wishlist')}
            style={[styles.iconButton, { backgroundColor: theme.chipBg, marginRight: spacing.xs }]}
          >
            <Icon name="key-outline" size={18} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Stats')}
            style={[styles.iconButton, { backgroundColor: theme.chipBg, marginRight: spacing.xs }]}
          >
            <Icon name="bar-chart-outline" size={18} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={toggleDark}
            style={[styles.iconButton, { backgroundColor: theme.chipBg }]}
          >
            <Icon
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={18}
              color={theme.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      <Card style={styles.profileCard}>
        <View
          pointerEvents="none"
          style={[styles.cardBlob, { backgroundColor: theme.primarySoft }]}
        />
        <View style={styles.profileRow}>
          <TouchableOpacity onPress={pickAvatar} activeOpacity={0.85}>
            <View style={[styles.avatarRing, { borderColor: theme.primarySoft }]}>
              {avatarUri ? (
                <Image source={{ uri: avatarUri }} style={styles.avatar} />
              ) : (
                <View
                  style={[
                    styles.avatar,
                    styles.avatarFallback,
                    { backgroundColor: theme.primarySoft },
                  ]}
                >
                  <Text style={[styles.avatarInitial, { color: theme.primary }]}>
                    {String(user.name || user.username || 'G')
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
            <View style={[styles.avatarEdit, { backgroundColor: theme.primary }]}>
              <Icon name="camera-outline" size={11} color={theme.primaryText} />
            </View>
          </TouchableOpacity>

          <View style={styles.profileInfo}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {user.name || 'Tanpa nama'}
            </Text>
            <Text style={[styles.username, { color: theme.subtitle }]} numberOfLines={1}>
              @{user.username || 'username'}
            </Text>
            <TouchableOpacity
              style={[styles.editChip, { backgroundColor: theme.primarySoft }]}
              onPress={() => {
                setEditUsername(user.username || '');
                setEditModalVisible(true);
              }}
            >
              <Icon name="create-outline" size={13} color={theme.primary} />
              <Text style={[styles.editChipText, { color: theme.primary }]}>
                Edit profil
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.statsRow, { borderTopColor: theme.border }]}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {wishlistData.length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.subtitle }]}>Wishlist</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {wishlistData.filter((w) => w.type === 'COLLABORATIVE').length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.subtitle }]}>Kolaboratif</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {wishlistData.filter((w) => w.type === 'PERSONAL').length}
            </Text>
            <Text style={[styles.statLabel, { color: theme.subtitle }]}>Personal</Text>
          </View>
        </View>
      </Card>

      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchWrap,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Icon name="search-outline" size={18} color={theme.muted} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Cari wishlist..."
            placeholderTextColor={theme.muted}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Icon name="close-circle" size={16} color={theme.muted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={[styles.tabTrack, { backgroundColor: theme.tabTrack }]}>
        {TABS.map((tab) => {
          const active = selectedTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.8}
              onPress={() => setSelectedTab(tab.key)}
              style={[
                styles.tab,
                active && [
                  styles.activeTab,
                  { backgroundColor: theme.surface, shadowColor: theme.shadow },
                ],
              ]}
            >
              <Icon
                name={tab.icon}
                size={15}
                color={active ? theme.primary : theme.subtitle}
              />
              <Text
                style={[
                  styles.tabText,
                  { color: active ? theme.text : theme.subtitle },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.listHeading}>
        <Text style={[styles.listTitle, { color: theme.text }]}>
          Wishlist {selectedTab === 'PERSONAL' ? 'personal' : 'kolaboratif'}
        </Text>
        <Text style={[styles.listCount, { color: theme.subtitle }]}>
          {totalSame} item
        </Text>
      </View>
    </View>
  );

  return (
    <Screen padded={false} style={styles.screen}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderWishlistItem}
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
            {loadingList ? (
              <ActivityIndicator color={theme.primary} />
            ) : (
              <EmptyState
                icon="albums-outline"
                title={
                  searchText
                    ? 'Wishlist tidak ditemukan'
                    : 'Belum ada wishlist di sini'
                }
                message={
                  searchText
                    ? 'Coba kata kunci lain atau hapus pencarian.'
                    : 'Buat wishlist pertamamu dan mulai kumpulkan hadiah impian.'
                }
                action={
                  <Button
                    compact
                    title="Buat wishlist"
                    icon="add"
                    onPress={() => navigation.navigate('Button-Wishlist')}
                  />
                }
              />
            )}
          </View>
        }
        ListFooterComponent={
          <View style={styles.footerArea}>
            <Button
              variant="secondary"
              title="Keluar dari akun"
              icon="log-out-outline"
              onPress={handleLogout}
            />
            <View style={styles.footerSpace} />
          </View>
        }
      />

      <Modal
        animationType="fade"
        transparent
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <View style={styles.sheetHandle} />
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Edit profil</Text>
            <Text style={[styles.sheetSubtitle, { color: theme.subtitle }]}>
              Perbarui username yang tampil di wishlist kamu.
            </Text>
            <Field
              label="Username"
              icon="at-outline"
              placeholder="username"
              autoCapitalize="none"
              value={editUsername}
              onChangeText={setEditUsername}
              style={styles.sheetField}
            />
            <Button
              title="Simpan perubahan"
              icon="checkmark-circle-outline"
              onPress={async () => {
                if (editUsername.trim() === '') return;
                try {
                  await updateUsernameInDatabase(editUsername, setloading, setUser);
                  setEditModalVisible(false);
                } catch (e) {
                  console.error('Failed to update username:', e);
                }
              }}
            />
            <Button
              variant="ghost"
              title="Batal"
              onPress={() => setEditModalVisible(false)}
              style={styles.sheetGhost}
            />
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <View style={styles.sheetHandle} />
            <Text style={[styles.sheetTitle, { color: theme.text }]}>Aksi wishlist</Text>
            <Text style={[styles.sheetSubtitle, { color: theme.subtitle }]}>
              Pilih tindakan untuk wishlist ini.
            </Text>

            <TouchableOpacity
              style={[styles.sheetRow, { borderColor: theme.border }]}
              onPress={() => openEditWishlist(selectedWishlist)}
            >
              <Icon name="create-outline" size={20} color={theme.primary} />
              <Text style={[styles.sheetRowText, { color: theme.text }]}>
                Edit wishlist
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sheetRow, { borderColor: theme.border }]}
              onPress={() => handleToggleCompleted(selectedWishlist)}
            >
              <Icon name="checkmark-done-outline" size={20} color={theme.accent} />
              <Text style={[styles.sheetRowText, { color: theme.text }]}>
                {selectedWishlist && selectedWishlist.completed
                  ? 'Buka lagi wishlist'
                  : 'Tandai selesai'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sheetRow, { borderColor: theme.border }]}
              onPress={() => openCollaborators(selectedWishlist)}
            >
              <Icon name="people-outline" size={20} color={theme.accent} />
              <Text style={[styles.sheetRowText, { color: theme.text }]}>
                Kelola kolaborator
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sheetRow, { borderColor: theme.border }]}
              onPress={() => handleDuplicate(selectedWishlist)}
            >
              <Icon name="copy-outline" size={20} color={theme.primary} />
              <Text style={[styles.sheetRowText, { color: theme.text }]}>
                Duplikat wishlist
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sheetRow, { borderColor: theme.border }]}
              onPress={handleDelete}
            >
              <Icon name="trash-outline" size={20} color={theme.danger} />
              <Text style={[styles.sheetRowText, { color: theme.danger }]}>
                Hapus wishlist
              </Text>
            </TouchableOpacity>

            <Button
              variant="secondary"
              title="Tutup"
              onPress={() => setModalVisible(false)}
              style={styles.sheetGhost}
            />
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={editWishlistModal}
        onRequestClose={() => setEditWishlistModal(false)}
      >
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <View style={styles.sheetHandle} />
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={[styles.sheetTitle, { color: theme.text }]}>Edit wishlist</Text>
              <Text style={[styles.sheetSubtitle, { color: theme.subtitle }]}>
                Ubah judul, tanggal, kategori, atau deskripsi wishlist.
              </Text>
              <Field
                label="Judul"
                icon="albums-outline"
                value={wishlistForm.title}
                onChangeText={(text) =>
                  setWishlistForm((prev) => ({ ...prev, title: text }))
                }
              />
              <Field
                label="Tanggal acara"
                icon="calendar-outline"
                placeholder="yyyy-mm-dd"
                value={wishlistForm.eventDate}
                onChangeText={(text) =>
                  setWishlistForm((prev) => ({ ...prev, eventDate: text }))
                }
              />
              <Field
                label="Kategori"
                icon="pricetag-outline"
                placeholder="Contoh: Birthday, Wedding"
                value={wishlistForm.category}
                onChangeText={(text) =>
                  setWishlistForm((prev) => ({ ...prev, category: text }))
                }
              />
              <Field
                label="Deskripsi"
                multiline
                value={wishlistForm.description}
                onChangeText={(text) =>
                  setWishlistForm((prev) => ({ ...prev, description: text }))
                }
              />
              <Button
                title="Simpan perubahan"
                icon="checkmark-circle-outline"
                loading={savingWishlist}
                onPress={handleSaveWishlist}
              />
              <Button
                variant="ghost"
                title="Batal"
                onPress={() => setEditWishlistModal(false)}
                style={styles.sheetGhost}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 0 },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  column: { justifyContent: 'space-between' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  eyebrow: { fontSize: 12, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase' },
  topActions: { flexDirection: 'row', alignItems: 'center' },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileCard: { marginBottom: spacing.md, overflow: 'hidden' },
  cardBlob: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    top: -56,
    right: -44,
  },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  avatarRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: { width: 72, height: 72, borderRadius: 36 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { fontSize: 28, fontWeight: '800' },
  avatarEdit: {
    position: 'absolute',
    right: 0,
    bottom: 2,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  profileInfo: { flex: 1, marginLeft: spacing.md },
  name: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  username: { fontSize: 13, marginTop: 2 },
  editChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.pill,
    marginTop: spacing.xs,
  },
  editChipText: { fontSize: 12, fontWeight: '700', marginLeft: 4 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, marginTop: 2, fontWeight: '500' },
  statDivider: { width: 1, height: 26 },
  searchRow: { marginBottom: spacing.md },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    height: 48,
  },
  searchInput: { flex: 1, fontSize: 14, paddingHorizontal: spacing.xs },
  tabTrack: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: radius.sm,
  },
  activeTab: {
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  tabText: { fontSize: 13, fontWeight: '700', marginLeft: 6 },
  listHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  listTitle: { fontSize: 16, fontWeight: '700' },
  listCount: { fontSize: 12 },
  wishlistCard: { flex: 1, marginBottom: spacing.md, overflow: 'hidden' },
  cover: {
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  coverBlob: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    opacity: 0.14,
    top: -46,
    right: -30,
  },
  coverBlobSmall: {
    position: 'absolute',
    width: 74,
    height: 74,
    borderRadius: 37,
    opacity: 0.12,
    bottom: -30,
    left: -18,
  },
  imageBadge: { position: 'absolute', top: 8, left: 8 },
  cardBody: { padding: spacing.sm },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardDate: { fontSize: 11, marginTop: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  statusText: { fontSize: 10, fontWeight: '700', marginLeft: 4 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  smallChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: radius.pill,
    flexShrink: 1,
  },
  smallChipText: { fontSize: 10, fontWeight: '600', marginLeft: 4 },
  optionsButton: { padding: 4 },
  emptyWrap: { height: 300 },
  footerSpace: { height: spacing.md },
  footerArea: { marginTop: spacing.xs },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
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
  sheetField: { marginTop: spacing.xs },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  sheetRowText: { fontSize: 15, fontWeight: '600', marginLeft: spacing.sm },
  sheetGhost: { marginTop: spacing.sm },
});
