import React, { useState, useEffect, useMemo } from 'react';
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
  Linking,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import {
  getAllItemWishlist,
  deleteItemWishlist,
  createPoll,
  getPolls,
  votePoll,
  closePoll,
  finishPollPurchase,
  claimItem,
  unclaimItem,
  addComment,
  getComments,
  deleteWishlistComment,
  deleteItemComment,
  getActivity,
  ensureInviteCode,
  getMyProfile,
  getWishlistById,
  copyItemsBetweenWishlists,
  addItemComment,
  getItemComments,
  fetchWishlist,
} from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Badge from '../Components/ui/Badge';
import Field from '../Components/ui/Field';
import EmptyState from '../Components/ui/EmptyState';
import { radius, spacing } from '../Utils/theme';
import {
  countdownLabel,
  formatDateID,
  formatRupiah,
  isItemEditable,
  parseNumber,
  toMillis,
} from '../Utils/format';

const SORTS = [
  { key: 'newest', label: 'Terbaru', icon: 'time-outline' },
  { key: 'cheapest', label: 'Termurah', icon: 'trending-down-outline' },
  { key: 'priciest', label: 'Termahal', icon: 'trending-up-outline' },
  { key: 'name', label: 'A-Z', icon: 'text-outline' },
];

const FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'open', label: 'Belum diklaim' },
  { key: 'claimed', label: 'Diklaim' },
];

const WishlistItemScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { wishlistId, wishlisttitle, wishlistdate } = route.params;
  const { theme } = useTheme();

  const [items, setItems] = useState([]);
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [activity, setActivity] = useState([]);
  const [inviteCode, setInviteCode] = useState('');
  const [myProfile, setMyProfile] = useState(null);
  const [claimBusyId, setClaimBusyId] = useState(null);
  const [sortKey, setSortKey] = useState('newest');
  const [sheetItem, setSheetItem] = useState(null);
  const [pollModalVisible, setPollModalVisible] = useState(false);
  const [pollTitle, setPollTitle] = useState('');
  const [pollPickIds, setPollPickIds] = useState([]);
  const [pollError, setPollError] = useState('');
  const [savingPoll, setSavingPoll] = useState(false);
  const [pollBusyId, setPollBusyId] = useState(null);
  const [myVotes, setMyVotes] = useState({});
  const [busyItemId, setBusyItemId] = useState(null);
  const [wishlistMeta, setWishlistMeta] = useState(null);
  const [itemQuery, setItemQuery] = useState('');
  const [claimFilter, setClaimFilter] = useState('all');
  const [copyModalVisible, setCopyModalVisible] = useState(false);
  const [copySources, setCopySources] = useState([]);
  const [copyBusyId, setCopyBusyId] = useState(null);
  const [itemComments, setItemComments] = useState([]);
  const [itemCommentText, setItemCommentText] = useState('');
  const [sendingItemComment, setSendingItemComment] = useState(false);
  const [loadingItemComments, setLoadingItemComments] = useState(false);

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

  const fetchPolls = async () => {
    const data = await getPolls(wishlistId);
    setPolls(data && data.data ? data.data : []);
  };

  const fetchComments = async () => {
    const data = await getComments(wishlistId);
    setComments(data && data.data ? data.data : []);
  };

  const fetchActivity = async () => {
    const data = await getActivity(wishlistId);
    setActivity(data && data.data ? data.data : []);
  };

  const loadInviteCode = async () => {
    const result = await ensureInviteCode(wishlistId);
    if (result && result.success) setInviteCode(result.code);
  };

  const loadLocalState = async () => {
    try {
      const votesRaw = await AsyncStorage.getItem(`pollVotes_${wishlistId}`);
      if (votesRaw) setMyVotes(JSON.parse(votesRaw));
    } catch (e) {
      console.error('Failed to load local state:', e);
    }
  };

  const loadMeta = async () => {
    const meta = await getWishlistById(wishlistId);
    setWishlistMeta(meta);
  };

  const refresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchItems(),
        fetchPolls(),
        fetchComments(),
        fetchActivity(),
        loadLocalState(),
        loadMeta(),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchItems();
    fetchPolls();
    fetchComments();
    fetchActivity();
    loadLocalState();
    loadInviteCode();
    loadMeta();
    getMyProfile().then((profile) => setMyProfile(profile));
  }, [wishlistId]);

  useEffect(() => {
    let active = true;
    if (!sheetItem || !sheetItem.id) {
      setItemComments([]);
      setItemCommentText('');
      return undefined;
    }
    setLoadingItemComments(true);
    getItemComments(wishlistId, sheetItem.id)
      .then((result) => {
        if (active) setItemComments(result && result.data ? result.data : []);
      })
      .finally(() => {
        if (active) setLoadingItemComments(false);
      });
    return () => {
      active = false;
    };
  }, [sheetItem && sheetItem.id, wishlistId]);

  useFocusEffect(
    React.useCallback(() => {
      fetchItems();
      fetchPolls();
      fetchComments();
      fetchActivity();
    }, [wishlistId])
  );

  const isClaimed = (item) => Boolean(item.claimedBy);

  const toggleClaimed = async (item) => {
    if (!item || claimBusyId) return;
    const claimed = Boolean(item.claimedBy);
    const optimistic = {
      ...item,
      claimedBy: claimed ? null : (myProfile ? myProfile.userId : 'me'),
      claimedByName: claimed ? '' : (myProfile ? myProfile.name : 'Kamu'),
    };
    setClaimBusyId(item.id);
    setItems((prev) => prev.map((entry) => (entry.id === item.id ? optimistic : entry)));
    setSheetItem((prev) => (prev && prev.id === item.id ? optimistic : prev));
    try {
      if (claimed) {
        await unclaimItem(wishlistId, item.id);
      } else {
        await claimItem(wishlistId, item.id);
      }
      await fetchActivity();
    } catch (error) {
      console.error('Failed to update claim:', error);
      setItems((prev) => prev.map((entry) => (entry.id === item.id ? item : entry)));
      setSheetItem((prev) => (prev && prev.id === item.id ? item : prev));
    } finally {
      setClaimBusyId(null);
    }
  };

  const claimedItems = items.filter(isClaimed);
  const claimedCount = claimedItems.length;
  const totalValue = items.reduce((sum, item) => sum + parseNumber(item.price), 0);
  const progress = items.length ? claimedCount / items.length : 0;

  const openLink = async (link) => {
    if (!link) return;
    const url = /^https?:\/\//i.test(link) ? link : `https://${link}`;
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Failed to open link:', error);
    }
  };

  const handleAddItem = () => {
    navigation.navigate('CreateItem-Wishlist', { wishlistId });
  };

  const handleEditItem = (item) => {
    if (!item) return;
    setSheetItem(null);
    navigation.navigate('CreateItem-Wishlist', { wishlistId, item });
  };

  const deleteItemNow = async (item) => {
    setBusyItemId(item.id);
    try {
      await deleteItemWishlist(wishlistId, item.id);
      setItems((prev) => prev.filter((existing) => existing.id !== item.id));
      setSheetItem(null);
    } catch (error) {
      console.error('Failed to delete item:', error);
    } finally {
      setBusyItemId(null);
    }
  };

  const handleDeleteItem = (item) => {
    if (!item) return;
    Alert.alert(
      'Hapus hadiah?',
      `"${item.name || 'Hadiah'}" akan dihapus dari wishlist.`,
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Hapus', style: 'destructive', onPress: () => deleteItemNow(item) },
      ]
    );
  };

  const handleDeleteComment = (comment) => {
    if (!comment) return;
    Alert.alert('Hapus komentar?', 'Komentar ini akan dihapus untuk semua orang.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteWishlistComment(wishlistId, comment.id);
            setComments((prev) => prev.filter((entry) => entry.id !== comment.id));
          } catch (error) {
            console.error('Failed to delete comment:', error);
          }
        },
      },
    ]);
  };

  const handleDeleteItemComment = (comment) => {
    if (!comment || !sheetItem || !sheetItem.id) return;
    const itemId = sheetItem.id;
    Alert.alert('Hapus komentar?', 'Komentar ini akan dihapus untuk semua orang.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteItemComment(wishlistId, itemId, comment.id);
            setItemComments((prev) => prev.filter((entry) => entry.id !== comment.id));
          } catch (error) {
            console.error('Failed to delete item comment:', error);
          }
        },
      },
    ]);
  };

  const openPollModal = () => {
    if (polls.length > 0) return;
    setPollError('');
    setPollModalVisible(true);
  };

  const closePollModal = () => {
    setPollModalVisible(false);
    setPollError('');
  };

  const togglePollPick = (itemId) => {
    setPollError('');
    setPollPickIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  const handleSavePoll = async () => {
    if (polls.length > 0) {
      setPollError('Setiap wishlist hanya punya satu polling.');
      return;
    }
    const chosen = items
      .filter((item) => pollPickIds.includes(item.id))
      .map((item) => item.name)
      .filter((name, index, list) => list.indexOf(name) === index);
    if (chosen.length < 2) {
      setPollError('Pilih minimal dua hadiah dari daftar.');
      return;
    }
    setPollError('');
    setSavingPoll(true);
    try {
      await createPoll(wishlistId, pollTitle.trim() || `Hadiah ${wishlisttitle}`, chosen);
      setPollTitle('');
      setPollPickIds([]);
      setPollModalVisible(false);
      await fetchPolls();
    } catch (error) {
      console.error('Failed to save poll:', error);
      const msg = error && error.message ? error.message : '';
      setPollError(
        msg.indexOf('satu polling') !== -1 ? msg : 'Gagal menyimpan polling. Coba lagi.'
      );
      await fetchPolls();
    } finally {
      setSavingPoll(false);
    }
  };

  const handleVote = async (poll, index) => {
    if (poll.status && poll.status !== 'open') return;
    if (myVotes[poll.id] !== undefined) return;
    try {
      const result = await votePoll(wishlistId, poll.id, index);
      setPolls((prev) =>
        prev.map((entry) =>
          entry.id === poll.id ? { ...entry, options: result.options } : entry
        )
      );
      const nextVotes = { ...myVotes, [poll.id]: index };
      setMyVotes(nextVotes);
      await AsyncStorage.setItem(`pollVotes_${wishlistId}`, JSON.stringify(nextVotes));
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  const handleShare = async () => {
    try {
      const lines = [`🎁 ${wishlisttitle}`];
      if (wishlistdate) lines.push(formatDateID(wishlistdate));
      lines.push(`${items.length} hadiah · ${claimedCount} sudah diklaim`);
      const openItems = items.filter((item) => !isClaimed(item));
      if (openItems.length > 0) {
        lines.push('', 'Belum diklaim:');
        openItems.forEach((item) => {
          lines.push(`- ${item.name} (${formatRupiah(item.price)})`);
        });
      }
      if (claimedItems.length > 0) {
        lines.push('', 'Sudah diklaim:');
        claimedItems.forEach((item) => {
          lines.push(
            `- ${item.name} (${formatRupiah(item.price)}) - ${item.claimedByName || 'sudah diklaim'}`
          );
        });
      }
      if (inviteCode) {
        lines.push(
          '',
          `Kode undangan: ${inviteCode}`,
          'Buka Gifty → Gabung wishlist → masukkan kode di atas.'
        );
      }
      await Share.share({
        title: wishlisttitle,
        message: lines.join('\n'),
      });
    } catch (error) {
      console.error('Failed to share wishlist:', error);
    }
  };

  const handleShareThanks = async () => {
    if (claimedItems.length === 0) return;
    const grouped = {};
    claimedItems.forEach((item) => {
      const name = item.claimedByName || 'Seseorang';
      if (!grouped[name]) grouped[name] = [];
      grouped[name].push(item.name);
    });
    const lines = Object.entries(grouped).map(
      ([name, gifts]) => `- ${name}: ${gifts.join(', ')}`
    );
    try {
      await Share.share({
        title: `Terima kasih - ${wishlisttitle}`,
        message: `Terima kasih sudah mewujudkan wishlist "${wishlisttitle}"! 🎉\n\n${lines.join('\n')}\n\nSalam,\n${myProfile ? myProfile.name : ''}`,
      });
    } catch (error) {
      console.error('Failed to share thanks:', error);
    }
  };

  const handleSendItemComment = async () => {
    const text = itemCommentText.trim();
    if (!text || sendingItemComment || !sheetItem) return;
    setSendingItemComment(true);
    try {
      const result = await addItemComment(wishlistId, sheetItem.id, text);
      if (result && result.data) {
        setItemComments((prev) => [...prev, result.data]);
      }
      setItemCommentText('');
      await fetchActivity();
    } catch (error) {
      console.error('Failed to send item comment:', error);
    } finally {
      setSendingItemComment(false);
    }
  };

  const openCopyModal = async () => {
    setCopyModalVisible(true);
    setCopySources([]);
    try {
      const result = await fetchWishlist();
      const lists = (result && result.data ? result.data : []).filter(
        (list) => list.id !== wishlistId
      );
      setCopySources(lists);
    } catch (error) {
      console.error('Failed to load wishlists for copy:', error);
    }
  };

  const handleCopyItems = async (source) => {
    if (copyBusyId) return;
    setCopyBusyId(source.id);
    try {
      await copyItemsBetweenWishlists(source.id, wishlistId);
      setCopyModalVisible(false);
      await Promise.all([fetchItems(), fetchActivity()]);
    } catch (error) {
      console.error('Failed to copy items:', error);
    } finally {
      setCopyBusyId(null);
    }
  };

  const visibleItems = useMemo(() => {
    let list = [...items];
    const q = itemQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((item) =>
        `${item.name || ''} ${item.details || ''}`.toLowerCase().includes(q)
      );
    }
    if (claimFilter === 'open') {
      list = list.filter((item) => !item.claimedBy);
    } else if (claimFilter === 'claimed') {
      list = list.filter((item) => Boolean(item.claimedBy));
    }
    if (sortKey === 'cheapest') {
      return list.sort((a, b) => parseNumber(a.price) - parseNumber(b.price));
    }
    if (sortKey === 'priciest') {
      return list.sort((a, b) => parseNumber(b.price) - parseNumber(a.price));
    }
    if (sortKey === 'name') {
      return list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    }
    return list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  }, [items, sortKey, itemQuery, claimFilter]);

  const renderGridItem = ({ item }) => {
    const claimed = isClaimed(item);
    const goodPrice = item.targetPrice && parseNumber(item.price) <= parseNumber(item.targetPrice);
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.gridItem}
        onPress={() => setSheetItem(item)}
      >
        <Card padded={false} style={styles.itemCard}>
          <View style={styles.itemImageWrap}>
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={styles.itemImage}
                resizeMode="cover"
              />
            ) : (
              <View
                style={[
                  styles.itemImage,
                  styles.itemImageFallback,
                  { backgroundColor: theme.primarySoft },
                ]}
              >
                <View
                  style={[styles.fallbackBlob, { backgroundColor: theme.primary }]}
                />
                <Icon name="gift-outline" size={36} color={theme.primary} />
              </View>
            )}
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
                {item.claimedByName ? (
                  <Text style={styles.claimedBy} numberOfLines={1}>
                    {item.claimedByName}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
          <View style={styles.itemBody}>
            <Text numberOfLines={1} style={[styles.itemName, { color: theme.text }]}>
              {item.name}
            </Text>
            <Text style={[styles.itemPrice, { color: theme.primary }]}>
              {formatRupiah(item.price)}
            </Text>
            {item.details ? (
              <Text numberOfLines={1} style={[styles.itemDetails, { color: theme.subtitle }]}>
                {item.details}
              </Text>
            ) : null}
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const handleSendComment = async () => {
    const text = newComment.trim();
    if (!text || sendingComment) return;
    setSendingComment(true);
    setNewComment('');
    try {
      const result = await addComment(wishlistId, text);
      if (result && result.data) {
        setComments((prev) => [...prev, result.data]);
      }
      await fetchActivity();
    } catch (error) {
      console.error('Failed to send comment:', error);
      setNewComment(text);
    } finally {
      setSendingComment(false);
    }
  };

  const handleShareInvite = async () => {
    if (!inviteCode) return;
    try {
      await Share.share({
        title: `Undangan ${wishlisttitle}`,
        message: `Gabung ke wishlist "${wishlisttitle}" di Gifty\nKode undangan: ${inviteCode}\n\nBuka Gifty → Gabung wishlist → masukkan kode di atas.`,
      });
    } catch (error) {
      console.error('Failed to share invite:', error);
    }
  };

  const ACTIVITY_ICONS = {
    create: 'sparkles-outline',
    item: 'gift-outline',
    claim: 'checkmark-circle-outline',
    unclaim: 'close-circle-outline',
    comment: 'chatbubble-ellipses-outline',
    poll: 'stats-chart-outline',
    join: 'people-outline',
    info: 'ellipse-outline',
  };

  const openPollOption = (option) => {
    const match = items.find((item) => item.name === option.text);
    if (match) setSheetItem(match);
  };

  const handleClosePoll = (poll) => {
    if (pollBusyId) return;
    Alert.alert(
      'Tutup voting?',
      'Setelah ditutup, anggota tidak bisa memilih lagi. Pemenang polling akan ditampilkan.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Tutup voting',
          onPress: async () => {
            setPollBusyId(poll.id);
            try {
              await closePoll(wishlistId, poll.id);
              await Promise.all([fetchPolls(), fetchActivity()]);
            } catch (error) {
              console.error('Failed to close poll:', error);
              Alert.alert('Gagal', 'Polling belum bisa ditutup. Coba lagi.');
            } finally {
              setPollBusyId(null);
            }
          },
        },
      ]
    );
  };

  const handleFinishPoll = (poll, item) => {
    if (pollBusyId || !item) return;
    Alert.alert(
      'Selesaikan pembelian?',
      `Tandai "${item.name}" sudah dibeli dan selesaikan polling. Hadiah ini juga masuk daftar diklaim.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Ya, selesai',
          onPress: async () => {
            setPollBusyId(poll.id);
            try {
              await finishPollPurchase(wishlistId, poll.id, item.id);
              await Promise.all([fetchItems(), fetchPolls(), fetchActivity()]);
            } catch (error) {
              console.error('Failed to finish poll:', error);
              Alert.alert('Gagal', 'Pembelian belum bisa diselesaikan. Coba lagi.');
            } finally {
              setPollBusyId(null);
            }
          },
        },
      ]
    );
  };

  const renderPoll = (poll) => {
    const totalVotes = poll.options.reduce((sum, option) => sum + (option.votes || 0), 0);
    const maxVotes = poll.options.reduce(
      (max, option) => Math.max(max, option.votes || 0),
      0
    );
    const leaders = poll.options.filter((option) => (option.votes || 0) === maxVotes);
    const myVote = myVotes[poll.id];
    const open = !poll.status || poll.status === 'open';
    const closed = poll.status === 'closed';
    const done = poll.status === 'done';
    const statusLabel = done ? 'Selesai' : closed ? 'Menunggu pembelian' : 'Voting terbuka';
    const statusIcon = done ? 'checkmark-done' : closed ? 'lock-closed-outline' : 'megaphone-outline';
    const statusTone = done ? 'primary' : closed ? 'warning' : 'neutral';
    const leaderItems = leaders
      .map((option) => items.find((item) => item.name === option.text))
      .filter(Boolean);
    return (
      <View key={poll.id} style={[styles.pollCard, { backgroundColor: theme.surfaceAlt }]}>
        <View style={styles.pollHead}>
          <Text style={[styles.pollTitle, { color: theme.text }]} numberOfLines={2}>
            {poll.title}
          </Text>
          <Badge label={statusLabel} tone={statusTone} icon={statusIcon} />
        </View>
        {poll.options.map((option, index) => {
          const share = totalVotes ? Math.round(((option.votes || 0) / totalVotes) * 100) : 0;
          const picked = myVote === index;
          const leading = totalVotes > 0 && (option.votes || 0) === maxVotes;
          return (
            <TouchableOpacity
              key={`${poll.id}-${index}`}
              activeOpacity={open ? 0.85 : 1}
              disabled={!open}
              onPress={() => handleVote(poll, index)}
              style={[
                styles.pollOption,
                {
                  borderColor: picked
                    ? theme.primary
                    : leading
                    ? theme.accent
                    : theme.border,
                },
                leading && { borderWidth: 2 },
              ]}
            >
              <View
                style={[
                  styles.pollFill,
                  {
                    backgroundColor: picked ? theme.primarySoft : theme.chipBg,
                    width: `${Math.max(share, 4)}%`,
                  },
                ]}
              />
              <View style={styles.pollOptionRow}>
                <Icon
                  name={picked ? 'radio-button-on' : 'radio-button-off'}
                  size={15}
                  color={picked ? theme.primary : theme.muted}
                />
                <Text
                  numberOfLines={1}
                  style={[styles.pollOptionText, { color: theme.text }]}
                >
                  {option.text}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => openPollOption(option)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={styles.pollInfo}
                >
                  <Icon name="eye-outline" size={15} color={theme.muted} />
                </TouchableOpacity>
                {leading ? (
                  <View style={[styles.pollWinBadge, { backgroundColor: theme.accentSoft }]}>
                    <Icon name="trophy-outline" size={11} color={theme.accent} />
                    <Text style={[styles.pollWinText, { color: theme.accent }]}>Terbanyak</Text>
                  </View>
                ) : null}
                <Text style={[styles.pollPercent, { color: theme.subtitle }]}>
                  {share}%
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
        <Text style={[styles.pollMeta, { color: theme.muted }]}>
          {totalVotes} suara ·{' '}
          {done
            ? 'polling selesai'
            : closed
            ? 'voting ditutup'
            : myVote === undefined
            ? 'ketuk untuk memilih'
            : 'pilihanmu tersimpan'}
        </Text>
        {totalVotes > 0 ? (
          <View style={[styles.pollWinner, { backgroundColor: theme.accentSoft }]}>
            <Icon name="trophy" size={14} color={theme.accent} />
            <Text style={[styles.pollWinnerText, { color: theme.accent }]} numberOfLines={2}>
              Pilihan terbanyak: {leaders.map((option) => option.text).join(', ')}
            </Text>
          </View>
        ) : null}
        {open && totalVotes > 0 ? (
          <View style={styles.pollAction}>
            <Text style={[styles.pollHelp, { color: theme.subtitle }]}>
              Semua anggota sudah memilih? Tutup voting untuk menetapkan pemenang.
            </Text>
            <Button
              compact
              variant="secondary"
              title="Tutup voting"
              icon="lock-closed-outline"
              loading={pollBusyId === poll.id}
              onPress={() => handleClosePoll(poll)}
            />
          </View>
        ) : null}
        {closed ? (
          <View style={styles.pollAction}>
            <Text style={[styles.pollHelp, { color: theme.subtitle }]}>
              Sudah beli hadiah pemenang? Pilih hadiah di bawah untuk menyelesaikan proses pembelian.
            </Text>
            {leaderItems.length === 0 ? (
              <Text style={[styles.pollHelp, { color: theme.muted }]}>
                Hadiah pemenang sudah tidak ada di daftar.
              </Text>
            ) : (
              leaderItems.map((item) => (
                <Button
                  key={item.id}
                  compact
                  title={`Sudah dibeli: ${item.name}`}
                  icon="bag-check-outline"
                  loading={pollBusyId === poll.id}
                  onPress={() => handleFinishPoll(poll, item)}
                  style={styles.pollFinishButton}
                />
              ))
            )}
          </View>
        ) : null}
        {done ? (
          <View style={[styles.pollDone, { backgroundColor: theme.primarySoft }]}>
            <Icon name="shield-checkmark" size={14} color={theme.primary} />
            <Text style={[styles.pollDoneText, { color: theme.primary }]} numberOfLines={2}>
              Pembelian selesai{poll.boughtItemName ? `: ${poll.boughtItemName}` : ''}
              {poll.boughtByName ? ` · dibeli oleh ${poll.boughtByName}` : ''}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  const header = (
    <View>
      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={{ flex: 1 }}>
            <Badge
              label={claimedCount > 0 ? `${claimedCount} dari ${items.length} diklaim` : 'Siap diisi'}
              tone={claimedCount > 0 ? 'primary' : 'neutral'}
              icon="gift-outline"
            />
            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {wishlisttitle}
            </Text>
            <View style={styles.metaRow}>
              <Icon name="calendar-outline" size={13} color={theme.subtitle} />
              <Text style={[styles.date, { color: theme.subtitle }]}>
                {formatDateID(wishlistdate)}
              </Text>
            </View>
            <View style={styles.metaRow}>
              <Icon name="hourglass-outline" size={13} color={theme.primary} />
              <Text style={[styles.date, { color: theme.primary }]}>
                {countdownLabel(wishlistdate)}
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

        <View style={styles.progressRow}>
          <Text style={[styles.progressLabel, { color: theme.subtitle }]}>Progres klaim</Text>
          <Text style={[styles.progressValue, { color: theme.text }]}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: theme.chipBg }]}>
          <View
            style={[
              styles.progressFill,
              { backgroundColor: theme.primary, width: `${Math.round(progress * 100)}%` },
            ]}
          />
        </View>

        <View style={[styles.statsRow, { borderTopColor: theme.border }]}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: theme.text }]}>{items.length}</Text>
            <Text style={[styles.statLabel, { color: theme.subtitle }]}>Total item</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: theme.primary }]}>{claimedCount}</Text>
            <Text style={[styles.statLabel, { color: theme.subtitle }]}>Diklaim</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
          <View style={styles.stat}>
            <Text
              numberOfLines={1}
              style={[styles.statValueSmall, { color: theme.text }]}
            >
              {formatRupiah(totalValue)}
            </Text>
            <Text style={[styles.statLabel, { color: theme.subtitle }]}>Perkiraan nilai</Text>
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
          {polls.length === 0 ? (
            <TouchableOpacity
              onPress={openPollModal}
              style={[styles.iconAction, { backgroundColor: theme.accentSoft }]}
            >
              <Icon name="stats-chart-outline" size={18} color={theme.accent} />
            </TouchableOpacity>
          ) : null}
        </View>
      </Card>

      <Card style={styles.inviteCard}>
        <View style={styles.blockHeader}>
          <Icon name="key-outline" size={18} color={theme.accent} />
          <Text style={[styles.blockTitle, { color: theme.text }]}>Kode undangan</Text>
          <TouchableOpacity onPress={handleShareInvite} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Icon name="share-social-outline" size={17} color={theme.accent} />
          </TouchableOpacity>
        </View>
        <View style={styles.inviteRow}>
          <View style={[styles.inviteCodeBox, { backgroundColor: theme.accentSoft, borderColor: theme.accent }]}>
            <Text style={[styles.inviteCode, { color: theme.accent }]}>
              {inviteCode || '······'}
            </Text>
          </View>
          <Text style={[styles.inviteHint, { color: theme.subtitle }]}>
            Bagikan kode ini supaya teman bisa ikut mengelola wishlist tanpa perlu tahu akunmu.
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() =>
            navigation.navigate('Collaborators', {
              wishlistId,
              wishlistTitle: wishlisttitle,
            })
          }
          style={[styles.manageRow, { borderTopColor: theme.border }]}
        >
          <Icon name="people-outline" size={16} color={theme.primary} />
          <Text style={[styles.manageText, { color: theme.primary }]}>Kelola kolaborator</Text>
          <Icon name="chevron-forward" size={16} color={theme.muted} />
        </TouchableOpacity>
      </Card>

      <View style={styles.sectionRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Daftar hadiah</Text>
          <Text style={[styles.sectionHint, { color: theme.subtitle }]}>
            Ketuk hadiah untuk lihat detail dan klaim
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={openCopyModal}
          style={[styles.copyButton, { backgroundColor: theme.accentSoft }]}
        >
          <Icon name="copy-outline" size={14} color={theme.accent} />
          <Text style={[styles.copyButtonText, { color: theme.accent }]}>Salin item</Text>
        </TouchableOpacity>
      </View>

      <Field
        icon="search-outline"
        placeholder="Cari hadiah di wishlist ini..."
        value={itemQuery}
        onChangeText={setItemQuery}
        autoCorrect={false}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((filter) => {
          const active = claimFilter === filter.key;
          return (
            <TouchableOpacity
              key={filter.key}
              activeOpacity={0.85}
              onPress={() => setClaimFilter(filter.key)}
              style={[
                styles.sortChip,
                {
                  backgroundColor: active ? theme.accent : theme.chipBg,
                  borderColor: active ? theme.accent : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.sortText,
                  { color: active ? theme.primaryText : theme.chipText },
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortRow}
      >
        {SORTS.map((sort) => {
          const active = sortKey === sort.key;
          return (
            <TouchableOpacity
              key={sort.key}
              activeOpacity={0.85}
              onPress={() => setSortKey(sort.key)}
              style={[
                styles.sortChip,
                {
                  backgroundColor: active ? theme.primary : theme.chipBg,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Icon name={sort.icon} size={13} color={active ? theme.primaryText : theme.chipText} />
              <Text
                style={[
                  styles.sortText,
                  { color: active ? theme.primaryText : theme.chipText },
                ]}
              >
                {sort.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const timeAgo = (value) => {
    const millis = toMillis(value);
    if (!millis) return 'baru saja';
    const diff = Date.now() - millis;
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'baru saja';
    if (minutes < 60) return `${minutes} menit lalu`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} jam lalu`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} hari lalu`;
    return formatDateID(new Date(millis));
  };

  const footer = (
    <View>
      {claimedItems.length > 0 ? (
        <Card style={styles.block}>
          <View style={styles.blockHeader}>
            <Icon name="receipt-outline" size={18} color={theme.primary} />
            <Text style={[styles.blockTitle, { color: theme.text }]}>Tanda terima hadiah</Text>
            <Text style={[styles.blockCount, { color: theme.subtitle }]}>
              {claimedItems.length}
            </Text>
          </View>
          {wishlistMeta && wishlistMeta.completed ? (
            <Text style={[styles.noComments, { color: theme.subtitle }]}>
              Wishlist ini sudah ditandai selesai. Ini rekap hadiah yang sudah diklaim.
            </Text>
          ) : null}
          {claimedItems.map((entry) => (
            <View key={entry.id} style={styles.receiptRow}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.receiptName, { color: theme.text }]}
                  numberOfLines={1}
                >
                  {entry.name}
                </Text>
                <Text style={[styles.receiptBy, { color: theme.subtitle }]} numberOfLines={1}>
                  Dari {entry.claimedByName || 'Seseorang'}
                </Text>
              </View>
              <Text style={[styles.receiptPrice, { color: theme.primary }]}>
                {formatRupiah(entry.price)}
              </Text>
            </View>
          ))}
          <Button
            compact
            variant="secondary"
            title="Bagikan ucapan terima kasih"
            icon="heart-outline"
            onPress={handleShareThanks}
            style={styles.receiptButton}
          />
        </Card>
      ) : null}

      <Card style={styles.block}>
        <View style={styles.blockHeader}>
          <Icon name="pulse-outline" size={18} color={theme.primary} />
          <Text style={[styles.blockTitle, { color: theme.text }]}>Aktivitas terbaru</Text>
          <Text style={[styles.blockCount, { color: theme.subtitle }]}>{activity.length}</Text>
        </View>

        {activity.length === 0 ? (
          <Text style={[styles.noComments, { color: theme.subtitle }]}>
            Belum ada aktivitas. Klaim hadiah atau tulis komentar untuk memulai jejak.
          </Text>
        ) : (
          activity.map((entry) => (
            <View key={entry.id} style={styles.activityRow}>
              <View style={[styles.activityDot, { backgroundColor: theme.primarySoft }]}>
                <Icon
                  name={ACTIVITY_ICONS[entry.type] || ACTIVITY_ICONS.info}
                  size={13}
                  color={theme.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.activityText, { color: theme.text }]}>
                  <Text style={{ fontWeight: '700' }}>{entry.actorName || 'Seseorang'}</Text>{' '}
                  {entry.message}
                </Text>
                <Text style={[styles.activityTime, { color: theme.muted }]}>
                  {timeAgo(entry.createdAt)}
                </Text>
              </View>
            </View>
          ))
        )}
      </Card>

      <Card style={styles.block}>
        <View style={styles.blockHeader}>
          <Icon name="stats-chart-outline" size={18} color={theme.accent} />
          <Text style={[styles.blockTitle, { color: theme.text }]}>Polling hadiah</Text>
          <Text style={[styles.blockCount, { color: theme.subtitle }]}>{polls.length}</Text>
        </View>

        {polls.length === 0 ? (
          <Text style={[styles.noComments, { color: theme.subtitle }]}>
            Belum ada polling. Buat polling supaya teman bisa memilih hadiah favorit.
          </Text>
        ) : (
          polls.map(renderPoll)
        )}

        {polls.length === 0 ? (
          <Button
            compact
            variant="secondary"
            title="Buat polling"
            icon="add"
            onPress={openPollModal}
            style={styles.pollButton}
          />
        ) : (
          <Text style={[styles.noComments, { color: theme.subtitle }]}>
            Polling hanya bisa dibuat sekali per wishlist.
          </Text>
        )}
      </Card>

      <Card style={styles.commentsSection}>
        <View style={styles.blockHeader}>
          <Icon name="chatbubbles-outline" size={18} color={theme.accent} />
          <Text style={[styles.blockTitle, { color: theme.text }]}>Komentar</Text>
          <Text style={[styles.blockCount, { color: theme.subtitle }]}>{comments.length}</Text>
        </View>

        {comments.length === 0 ? (
          <Text style={[styles.noComments, { color: theme.subtitle }]}>
            Belum ada komentar. Mulai diskusi soal hadiah ini.
          </Text>
        ) : (
          comments.map((comment) => (
            <View
              key={comment.id}
              style={[styles.commentItem, { backgroundColor: theme.surfaceAlt }]}
            >
              <View style={[styles.commentAvatar, { backgroundColor: theme.primarySoft }]}>
                <Icon name="person" size={13} color={theme.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.commentAuthor, { color: theme.subtitle }]}>
                  {comment.authorName || 'Pengguna'}
                </Text>
                <Text style={[styles.commentText, { color: theme.text }]}>{comment.text}</Text>
              </View>
              {myProfile && comment.userId && comment.userId === myProfile.userId ? (
                <TouchableOpacity
                  onPress={() => handleDeleteComment(comment)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Icon name="trash-outline" size={15} color={theme.muted} />
                </TouchableOpacity>
              ) : null}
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
            onSubmitEditing={handleSendComment}
          />
          <TouchableOpacity
            style={[styles.commentButton, { backgroundColor: theme.primary }]}
            onPress={handleSendComment}
            disabled={sendingComment}
          >
            {sendingComment ? (
              <ActivityIndicator size="small" color={theme.primaryText} />
            ) : (
              <Icon name="send" size={16} color={theme.primaryText} />
            )}
          </TouchableOpacity>
        </View>
      </Card>
    </View>
  );

  const sheetClaimed = sheetItem ? isClaimed(sheetItem) : false;

  return (
    <Screen padded={false}>
      <FlatList
        data={visibleItems}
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
                title={
                  itemQuery.trim()
                    ? 'Hadiah tidak ditemukan'
                    : claimFilter === 'open'
                    ? 'Semua item sudah diklaim'
                    : claimFilter === 'claimed'
                    ? 'Belum ada yang diklaim'
                    : 'Belum ada hadiah di sini'
                }
                message={
                  itemQuery.trim()
                    ? 'Coba kata kunci lain atau hapus pencarian.'
                    : claimFilter === 'open'
                    ? 'Hebat! Tidak ada item yang menunggu diklaim.'
                    : claimFilter === 'claimed'
                    ? 'Klaim hadiah pertama supaya statusnya muncul di sini.'
                    : 'Tambahkan item pertama supaya teman tahu apa yang kamu inginkan.'
                }
                action={
                  <Button compact title="Tambah item" icon="add" onPress={handleAddItem} />
                }
              />
            )}
          </View>
        }
        ListFooterComponent={footer}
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
        visible={Boolean(sheetItem)}
        onRequestClose={() => setSheetItem(null)}
      >
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <View style={styles.sheetHandle} />
            {sheetItem ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.sheetHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.sheetTitle, { color: theme.text }]}>
                      {sheetItem.name}
                    </Text>
                    <Text style={[styles.sheetPrice, { color: theme.primary }]}>
                      {formatRupiah(sheetItem.price)}
                    </Text>
                  </View>
                  <Badge
                    label={sheetClaimed ? 'Diklaim' : 'Belum diklaim'}
                    tone={sheetClaimed ? 'primary' : 'neutral'}
                    icon={sheetClaimed ? 'checkmark-circle-outline' : 'gift-outline'}
                  />
                </View>

                {sheetItem.image ? (
                  <Image
                    source={{ uri: sheetItem.image }}
                    style={styles.sheetImage}
                    resizeMode="cover"
                  />
                ) : null}

                {sheetItem.targetPrice ? (
                  <View style={[styles.detailRow, { borderColor: theme.border }]}>
                    <Icon name="pricetag-outline" size={15} color={theme.subtitle} />
                    <Text style={[styles.detailText, { color: theme.subtitle }]}>
                      Target harga {formatRupiah(sheetItem.targetPrice)}
                    </Text>
                  </View>
                ) : null}

                {sheetItem.details ? (
                  <View style={[styles.detailBox, { backgroundColor: theme.surfaceAlt }]}>
                    <Text style={[styles.detailText, { color: theme.text }]}>
                      {sheetItem.details}
                    </Text>
                  </View>
                ) : null}

                <View style={[styles.sheetComments, { borderTopColor: theme.border }]}>
                  <Text style={[styles.sheetSectionTitle, { color: theme.text }]}>
                    Komentar hadiah{itemComments.length ? ` (${itemComments.length})` : ''}
                  </Text>
                  {loadingItemComments ? (
                    <ActivityIndicator
                      size="small"
                      color={theme.primary}
                      style={styles.sheetLoader}
                    />
                  ) : itemComments.length === 0 ? (
                    <Text style={[styles.sheetEmptyText, { color: theme.subtitle }]}>
                      Belum ada komentar untuk hadiah ini. Tanya ukuran, warna, atau kirim ide.
                    </Text>
                  ) : (
                    itemComments.map((comment) => (
                      <View key={comment.id} style={styles.sheetCommentRow}>
                        <View
                          style={[styles.commentAvatar, { backgroundColor: theme.primarySoft }]}
                        >
                          <Icon name="person" size={13} color={theme.primary} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.commentAuthor, { color: theme.subtitle }]}>
                            {comment.authorName || 'Pengguna'}
                          </Text>
                          <Text style={[styles.commentText, { color: theme.text }]}>
                            {comment.text}
                          </Text>
                        </View>
                        {myProfile && comment.userId && comment.userId === myProfile.userId ? (
                          <TouchableOpacity
                            onPress={() => handleDeleteItemComment(comment)}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <Icon name="trash-outline" size={15} color={theme.muted} />
                          </TouchableOpacity>
                        ) : null}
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
                      placeholder="Tulis komentar hadiah..."
                      placeholderTextColor={theme.muted}
                      value={itemCommentText}
                      onChangeText={setItemCommentText}
                      onSubmitEditing={handleSendItemComment}
                    />
                    <TouchableOpacity
                      style={[styles.commentButton, { backgroundColor: theme.primary }]}
                      onPress={handleSendItemComment}
                      disabled={sendingItemComment}
                    >
                      {sendingItemComment ? (
                        <ActivityIndicator size="small" color={theme.primaryText} />
                      ) : (
                        <Icon name="send" size={16} color={theme.primaryText} />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                <Button
                  title={sheetClaimed ? 'Batalkan klaim' : 'Tandai sudah diklaim'}
                  icon={sheetClaimed ? 'close-circle-outline' : 'checkmark-circle-outline'}
                  onPress={() => toggleClaimed(sheetItem)}
                  style={styles.sheetAction}
                />

                {sheetItem.claimedByName ? (
                  <Text style={[styles.sheetSubtitle, { color: theme.subtitle }]}>
                    Diklaim oleh {sheetItem.claimedByName}
                  </Text>
                ) : null}

                {sheetItem.link ? (
                  <Button
                    variant="secondary"
                    title="Buka link produk"
                    icon="open-outline"
                    onPress={() => openLink(sheetItem.link)}
                    style={styles.sheetAction}
                  />
                ) : null}

                {isItemEditable(sheetItem) ? (
                  <Button
                    variant="secondary"
                    title="Edit item"
                    icon="create-outline"
                    onPress={() => handleEditItem(sheetItem)}
                    style={styles.sheetAction}
                  />
                ) : (
                  <Text style={[styles.sheetSubtitle, { color: theme.subtitle }]}>
                    Edit ditutup. Hadiah hanya bisa diubah dalam 1 jam setelah dibuat.
                  </Text>
                )}

                <Button
                  variant="danger"
                  title="Hapus item"
                  icon="trash-outline"
                  loading={busyItemId === sheetItem.id}
                  onPress={() => handleDeleteItem(sheetItem)}
                  style={styles.sheetAction}
                />

                <Button
                  variant="ghost"
                  title="Tutup"
                  onPress={() => setSheetItem(null)}
                  style={styles.sheetGhost}
                />
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={pollModalVisible}
        onRequestClose={closePollModal}
      >
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <View style={styles.sheetHandle} />
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={[styles.sheetTitle, { color: theme.text }]}>Buat polling hadiah</Text>
              <Text style={[styles.sheetSubtitle, { color: theme.subtitle }]}>
                Kumpulkan pendapat teman tentang hadiah yang paling cocok.
              </Text>
              <Field
                label="Judul polling"
                icon="podium-outline"
                placeholder={`Contoh: Hadiah ${wishlisttitle}`}
                value={pollTitle}
                onChangeText={setPollTitle}
              />
              <Text style={[styles.pickLabel, { color: theme.subtitle }]}>
                Pilih hadiah dari daftar ({pollPickIds.length} dipilih)
              </Text>
              {items.length < 2 ? (
                <Text style={[styles.sheetEmptyText, { color: theme.subtitle }]}>
                  Tambahkan minimal dua hadiah ke wishlist ini dulu, lalu buat polling lagi.
                </Text>
              ) : (
                <View style={[styles.pollPickList, { borderColor: theme.border }]}>
                  {items.map((item) => {
                    const active = pollPickIds.includes(item.id);
                    return (
                      <TouchableOpacity
                        key={item.id}
                        activeOpacity={0.85}
                        onPress={() => togglePollPick(item.id)}
                        style={[
                          styles.pollPickRow,
                          {
                            borderBottomColor: theme.border,
                            backgroundColor: active ? theme.primarySoft : 'transparent',
                          },
                        ]}
                      >
                        <Icon
                          name={active ? 'checkbox' : 'square-outline'}
                          size={20}
                          color={active ? theme.primary : theme.muted}
                        />
                        <View style={{ flex: 1, marginLeft: spacing.xs }}>
                          <Text
                            style={[styles.pollPickName, { color: theme.text }]}
                            numberOfLines={1}
                          >
                            {item.name}
                          </Text>
                          <Text
                            style={[styles.pollPickPrice, { color: theme.subtitle }]}
                            numberOfLines={1}
                          >
                            {formatRupiah(item.price)}
                            {item.claimedBy ? ' · sudah diklaim' : ''}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
              {pollError ? (
                <Text style={[styles.pollError, { color: theme.danger }]}>{pollError}</Text>
              ) : null}
              <Button
                title="Simpan polling"
                icon="checkmark-circle-outline"
                loading={savingPoll}
                disabled={items.length < 2}
                onPress={handleSavePoll}
              />
              <Button
                variant="ghost"
                title="Tutup"
                onPress={closePollModal}
                style={styles.sheetGhost}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={copyModalVisible}
        onRequestClose={() => setCopyModalVisible(false)}
      >
        <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <View style={styles.sheetHandle} />
            <Text style={[styles.sheetTitle, { color: theme.text }]}>
              Salin item dari wishlist lain
            </Text>
            <Text style={[styles.sheetSubtitle, { color: theme.subtitle }]}>
              Semua hadiah dari wishlist yang kamu pilih akan ditambahkan ke wishlist ini.
              Item yang sudah ada tidak dihapus.
            </Text>
            {copySources.length === 0 ? (
              <Text style={[styles.sheetEmptyText, { color: theme.subtitle }]}>
                Belum ada wishlist lain untuk disalin.
              </Text>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 320 }}>
                {copySources.map((source) => (
                  <TouchableOpacity
                    key={source.id}
                    activeOpacity={0.85}
                    disabled={Boolean(copyBusyId)}
                    onPress={() => handleCopyItems(source)}
                    style={[styles.copyRow, { borderColor: theme.border }]}
                  >
                    <View style={[styles.copyRowIcon, { backgroundColor: theme.primarySoft }]}>
                      <Icon name="albums-outline" size={16} color={theme.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[styles.copyRowTitle, { color: theme.text }]}
                        numberOfLines={1}
                      >
                        {source.title || 'Wishlist'}
                      </Text>
                      <Text
                        style={[styles.copyRowMeta, { color: theme.subtitle }]}
                        numberOfLines={1}
                      >
                        {formatDateID(source.eventDate)}
                      </Text>
                    </View>
                    {copyBusyId === source.id ? (
                      <ActivityIndicator size="small" color={theme.primary} />
                    ) : (
                      <Icon name="add-circle-outline" size={20} color={theme.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            <Button
              variant="ghost"
              title="Tutup"
              onPress={() => setCopyModalVisible(false)}
              style={styles.sheetGhost}
            />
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
  date: { fontSize: 12, marginLeft: 5, fontWeight: '600' },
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
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: 6,
  },
  progressLabel: { fontSize: 11, fontWeight: '600' },
  progressValue: { fontSize: 11, fontWeight: '800' },
  progressTrack: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '800' },
  statValueSmall: { fontSize: 13, fontWeight: '800' },
  statLabel: { fontSize: 10, marginTop: 2, fontWeight: '500' },
  statDivider: { width: 1, height: 24 },
  actionsRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  actionButton: { flex: 1, marginRight: spacing.xs },
  iconAction: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  sectionHint: { fontSize: 11, marginTop: 2 },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    marginLeft: spacing.xs,
  },
  copyButtonText: { fontSize: 12, fontWeight: '700', marginLeft: 5 },
  filterRow: { paddingBottom: spacing.xs },
  sortRow: { paddingBottom: spacing.md },
  sortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.xs,
  },
  sortText: { fontSize: 12, fontWeight: '700', marginLeft: 5 },
  gridItem: { flex: 1, marginBottom: spacing.md },
  itemCard: { overflow: 'hidden' },
  itemImageWrap: { position: 'relative' },
  itemImage: { width: '100%', height: 120 },
  itemImageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fallbackBlob: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    opacity: 0.12,
    top: -42,
    right: -24,
  },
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
  claimedBy: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 5,
    maxWidth: '90%',
    textAlign: 'center',
  },
  inviteCard: { marginBottom: spacing.lg },
  inviteRow: { flexDirection: 'row', alignItems: 'center' },
  inviteCodeBox: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    marginRight: spacing.sm,
  },
  inviteCode: { fontSize: 20, fontWeight: '800', letterSpacing: 4 },
  inviteHint: { fontSize: 11, flex: 1, lineHeight: 16 },
  manageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
  },
  manageText: { fontSize: 13, fontWeight: '700', flex: 1, marginLeft: 6 },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.xs },
  activityDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  activityText: { fontSize: 12, lineHeight: 17 },
  activityTime: { fontSize: 10, marginTop: 1 },
  commentAuthor: { fontSize: 10, fontWeight: '700', marginBottom: 1 },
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
  block: { marginTop: spacing.xs, marginBottom: spacing.md },
  blockHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  blockTitle: { fontSize: 16, fontWeight: '700', marginLeft: 6, flex: 1 },
  blockCount: { fontSize: 12, fontWeight: '600' },
  pollCard: { borderRadius: radius.md, padding: spacing.sm, marginBottom: spacing.sm },
  pollHead: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.xs },
  pollTitle: { fontSize: 14, fontWeight: '700', flex: 1, marginRight: spacing.xs },
  pollOption: {
    borderWidth: 1,
    borderRadius: radius.sm,
    marginBottom: 6,
    overflow: 'hidden',
  },
  pollFill: { ...StyleSheet.absoluteFillObject },
  pollOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: spacing.xs,
  },
  pollOptionText: { fontSize: 13, fontWeight: '600', flex: 1, marginLeft: 6 },
  pollPercent: { fontSize: 12, fontWeight: '700' },
  pollInfo: { paddingVertical: 2, paddingHorizontal: 4, marginRight: 4 },
  pollWinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    marginRight: spacing.xs,
  },
  pollWinText: { fontSize: 9, fontWeight: '800', marginLeft: 3 },
  pollMeta: { fontSize: 10, marginTop: 2 },
  pollWinner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
    marginTop: spacing.xs,
  },
  pollWinnerText: { fontSize: 11, fontWeight: '700', marginLeft: 5, flex: 1 },
  pollAction: { marginTop: spacing.xs },
  pollHelp: { fontSize: 11, lineHeight: 16, marginBottom: spacing.xs },
  pollFinishButton: { marginBottom: spacing.xs },
  pollDone: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
    marginTop: spacing.xs,
  },
  pollDoneText: { fontSize: 11, fontWeight: '700', marginLeft: 5, flex: 1 },
  pickLabel: { fontSize: 13, fontWeight: '600', marginBottom: spacing.xs },
  pollPickList: {
    borderWidth: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  pollPickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
  },
  pollPickName: { fontSize: 13, fontWeight: '700' },
  pollPickPrice: { fontSize: 11, marginTop: 1 },
  pollError: { fontSize: 12, marginBottom: spacing.xs, fontWeight: '600' },
  pollButton: { marginTop: spacing.xs },
  commentsSection: { marginBottom: spacing.lg },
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
  commentInputRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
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
  sheetHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.sm },
  sheetTitle: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  sheetPrice: { fontSize: 15, fontWeight: '800', marginTop: 3 },
  sheetSubtitle: { fontSize: 13, marginTop: 4, marginBottom: spacing.md, lineHeight: 19 },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    marginBottom: spacing.sm,
  },
  detailText: { fontSize: 13, marginLeft: 6, flex: 1, lineHeight: 19 },
  detailBox: { borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.sm },
  sheetImage: {
    width: '100%',
    height: 170,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  sheetComments: { borderTopWidth: 1, paddingTop: spacing.sm, marginBottom: spacing.xs },
  sheetSectionTitle: { fontSize: 14, fontWeight: '800', marginBottom: spacing.xs },
  sheetLoader: { marginVertical: spacing.xs },
  sheetEmptyText: { fontSize: 12, lineHeight: 18, marginBottom: spacing.xs },
  sheetCommentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  receiptName: { fontSize: 13, fontWeight: '700' },
  receiptBy: { fontSize: 11, marginTop: 1 },
  receiptPrice: { fontSize: 12, fontWeight: '800', marginLeft: spacing.xs },
  receiptButton: { marginTop: spacing.xs },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.xs,
  },
  copyRowIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  copyRowTitle: { fontSize: 13, fontWeight: '700' },
  copyRowMeta: { fontSize: 11, marginTop: 1 },
  sheetAction: { marginTop: spacing.xs },
  sheetGhost: { marginTop: spacing.xs },
});

export default WishlistItemScreen;
