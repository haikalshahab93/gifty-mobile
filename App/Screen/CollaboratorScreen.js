import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import {
  addCollaboratorByUsername,
  getAllUser,
  getCollaborators,
  removeCollaborator,
} from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import { radius, spacing } from '../Utils/theme';

const CollaboratorScreen = () => {
  const route = useRoute();
  const { wishlistId, wishlistTitle } = route.params || {};
  const { theme } = useTheme();

  const [owner, setOwner] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const load = async () => {
    try {
      const result = await getCollaborators(wishlistId);
      setOwner(result.owner || null);
      setMembers(result.data || []);
    } catch (error) {
      console.error('Failed to load collaborators:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [wishlistId]);

  const memberIds = members.map((member) => member.userId);

  const handleSearch = async (text) => {
    setUsername(text);
    if (text.trim() === '') {
      setSuggestions([]);
      return;
    }
    try {
      const response = await getAllUser(text);
      const q = text.trim().toLowerCase().replace(/^@/, '');
      const filtered = (response.data || []).filter((user) => {
        const name = user.username || '';
        return (
          name.toLowerCase().includes(q) &&
          !memberIds.includes(user.id) &&
          (!owner || owner.userId !== user.id)
        );
      });
      setSuggestions(filtered);
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    }
  };

  const handleAdd = async (rawUsername) => {
    const value = (rawUsername !== undefined ? rawUsername : username).trim();
    if (!value || adding) return;
    setAdding(true);
    setFeedback(null);
    try {
      const result = await addCollaboratorByUsername(wishlistId, value);
      if (result.success && result.user) {
        setMembers((prev) => [...prev, result.user]);
        setFeedback({ ok: true, message: result.message });
        setUsername('');
        setSuggestions([]);
      } else {
        setFeedback({ ok: false, message: result.message || 'Gagal menambah kolaborator' });
      }
    } catch (error) {
      setFeedback({ ok: false, message: 'Gagal menambah kolaborator. Coba lagi.' });
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (member) => {
    if (busyId) return;
    setBusyId(member.userId);
    setFeedback(null);
    try {
      const result = await removeCollaborator(wishlistId, member.userId);
      if (result.success) {
        setMembers((prev) => prev.filter((entry) => entry.userId !== member.userId));
        setFeedback({
          ok: true,
          message: `${member.name || member.username || 'Kolaborator'} dihapus`,
        });
      } else {
        setFeedback({ ok: false, message: result.message || 'Gagal menghapus kolaborator' });
      }
    } catch (error) {
      setFeedback({ ok: false, message: 'Gagal menghapus kolaborator' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen scroll>
      <Card style={styles.hero}>
        <View style={[styles.heroIcon, { backgroundColor: theme.accentSoft }]}>
          <Icon name="people-outline" size={22} color={theme.accent} />
        </View>
        <Text style={[styles.heroTitle, { color: theme.text }]} numberOfLines={2}>
          {wishlistTitle || 'Kolaborator'}
        </Text>
        <Text style={[styles.heroText, { color: theme.subtitle }]}>
          Tambahkan teman lewat username supaya mereka bisa melihat, menambah, dan mengklaim
          hadiah di wishlist ini.
        </Text>
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Anggota wishlist</Text>
        {loading ? (
          <ActivityIndicator color={theme.primary} style={styles.loader} />
        ) : (
          <>
            {owner ? (
              <View style={[styles.memberRow, { borderBottomColor: theme.border }]}>
                <View style={[styles.avatar, { backgroundColor: theme.primarySoft }]}>
                  <Icon name="star" size={15} color={theme.primary} />
                </View>
                <View style={styles.memberBody}>
                  <Text style={[styles.memberName, { color: theme.text }]} numberOfLines={1}>
                    {owner.name || 'Pemilik'}
                  </Text>
                  <Text style={[styles.memberMeta, { color: theme.subtitle }]} numberOfLines={1}>
                    {owner.username ? `@${owner.username}` : 'Tanpa username'}
                  </Text>
                </View>
                <Badge label="Pemilik" tone="primary" icon="shield-checkmark-outline" />
              </View>
            ) : null}

            {members.length === 0 ? (
              <Text style={[styles.emptyText, { color: theme.subtitle }]}>
                Belum ada kolaborator. Cari username di bawah untuk mengundang teman.
              </Text>
            ) : (
              members.map((member) => (
                <View
                  key={member.userId}
                  style={[styles.memberRow, { borderBottomColor: theme.border }]}
                >
                  <View style={[styles.avatar, { backgroundColor: theme.accentSoft }]}>
                    <Icon name="person" size={15} color={theme.accent} />
                  </View>
                  <View style={styles.memberBody}>
                    <Text style={[styles.memberName, { color: theme.text }]} numberOfLines={1}>
                      {member.name || 'Pengguna'}
                    </Text>
                    <Text style={[styles.memberMeta, { color: theme.subtitle }]} numberOfLines={1}>
                      {member.username ? `@${member.username}` : 'Tanpa username'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleRemove(member)}
                    disabled={busyId === member.userId}
                    style={[styles.removeButton, { backgroundColor: theme.dangerSoft }]}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  >
                    {busyId === member.userId ? (
                      <ActivityIndicator size="small" color={theme.danger} />
                    ) : (
                      <Icon name="person-remove-outline" size={16} color={theme.danger} />
                    )}
                  </TouchableOpacity>
                </View>
              ))
            )}
          </>
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Tambah kolaborator</Text>
        <Field
          icon="at-outline"
          placeholder="Cari atau ketik username"
          autoCapitalize="none"
          autoCorrect={false}
          value={username}
          onChangeText={handleSearch}
        />
        <Button
          title="Tambah kolaborator"
          icon="person-add-outline"
          loading={adding}
          disabled={username.trim() === ''}
          onPress={() => handleAdd()}
        />

        {suggestions.length > 0
          ? suggestions.map((suggestion) => (
              <TouchableOpacity
                key={suggestion.id}
                activeOpacity={0.85}
                style={[styles.suggestion, { backgroundColor: theme.surfaceAlt }]}
                onPress={() => handleAdd(suggestion.username)}
              >
                <View style={[styles.avatar, { backgroundColor: theme.primarySoft }]}>
                  <Icon name="person" size={15} color={theme.primary} />
                </View>
                <View style={styles.memberBody}>
                  <Text style={[styles.memberName, { color: theme.text }]} numberOfLines={1}>
                    {suggestion.name || suggestion.username}
                  </Text>
                  <Text style={[styles.memberMeta, { color: theme.subtitle }]} numberOfLines={1}>
                    @{suggestion.username}
                  </Text>
                </View>
                <Icon name="add-circle-outline" size={20} color={theme.primary} />
              </TouchableOpacity>
            ))
          : null}

        {feedback ? (
          <View
            style={[
              styles.feedback,
              {
                backgroundColor: feedback.ok ? theme.primarySoft : theme.dangerSoft,
                borderColor: feedback.ok ? theme.primary : theme.danger,
              },
            ]}
          >
            <Icon
              name={feedback.ok ? 'checkmark-circle' : 'alert-circle'}
              size={16}
              color={feedback.ok ? theme.primary : theme.danger}
            />
            <Text
              style={[
                styles.feedbackText,
                { color: feedback.ok ? theme.primary : theme.danger },
              ]}
            >
              {feedback.message}
            </Text>
          </View>
        ) : null}
      </Card>

      <Text style={[styles.tip, { color: theme.subtitle }]}>
        Tips: minta teman membuka Gifty → Gabung wishlist untuk memakai kode undangan, atau
        tambahkan langsung username mereka di sini.
      </Text>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { marginTop: spacing.md, marginBottom: spacing.md },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  heroTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  heroText: { fontSize: 13, lineHeight: 20, marginTop: spacing.xxs },
  card: { marginBottom: spacing.md },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: spacing.sm },
  loader: { marginVertical: spacing.md },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberBody: { flex: 1, marginHorizontal: spacing.sm },
  memberName: { fontSize: 14, fontWeight: '700' },
  memberMeta: { fontSize: 11, marginTop: 1 },
  removeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xs,
    borderRadius: radius.sm,
    marginTop: spacing.xs,
  },
  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  feedbackText: { fontSize: 12, fontWeight: '600', marginLeft: 6, flex: 1 },
  emptyText: { fontSize: 12, lineHeight: 18, marginBottom: spacing.xs },
  tip: { fontSize: 11, lineHeight: 17, marginBottom: spacing.lg },
});

export default CollaboratorScreen;
