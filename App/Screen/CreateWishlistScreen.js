import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { createWishlist, getAllUser } from '../Services';
import { scheduleEventReminder } from '../Services/notifications';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import { radius, spacing } from '../Utils/theme';

const PRIVACY_OPTIONS = [
  { key: 'private', label: 'Private', icon: 'lock-closed-outline' },
  { key: 'public', label: 'Public', icon: 'globe-outline' },
  { key: 'collaborators', label: 'Kolaborator', icon: 'people-outline' },
];

export default function CreateWishlistScreen() {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [privacy, setPrivacy] = useState('private');
  const [addCollaborators, setAddCollaborators] = useState([]);
  const [newCollaborator, setNewCollaborator] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const route = useRoute();
  const { type } = route.params;
  const navigation = useNavigation();
  const { theme } = useTheme();

  const handleSubmit = async () => {
    if (title.trim() === '' || date.trim() === '') {
      setError('Judul dan tanggal acara wajib diisi.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await createWishlist(title, date, description, type, addCollaborators, category, privacy);
      scheduleEventReminder(title, date);
      navigation.replace('Profile');
    } catch (err) {
      console.error('Failed to create wishlist:', err);
      setError('Gagal membuat wishlist. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = async (text) => {
    setNewCollaborator(text);
    if (text.trim() === '') {
      setSuggestions([]);
      return;
    }
    try {
      const response = await getAllUser(text);
      const filtered = (response.data || []).filter((user) => {
        const username = user.username;
        return username && username.toLowerCase().includes(text.toLowerCase());
      });
      setSuggestions(filtered);
    } catch (err) {
      console.error('Failed to fetch suggestions:', err);
    }
  };

  const handleAddCollaborator = () => {
    if (typeof newCollaborator === 'string' && newCollaborator.trim() !== '') {
      console.log('Pilih collaborator dari daftar saran');
    }
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Badge
          label={type === 'PERSONAL' ? 'Wishlist personal' : 'Wishlist kolaboratif'}
          tone={type === 'PERSONAL' ? 'primary' : 'accent'}
          icon={type === 'PERSONAL' ? 'lock-closed-outline' : 'people-outline'}
        />
        <Text style={[styles.title, { color: theme.text }]}>
          {type === 'PERSONAL' ? 'Wishlist untuk dirimu' : 'Wishlist untuk komunitas'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Isi detail acara supaya setiap hadiah punya konteks yang jelas.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Field
          label="Judul wishlist"
          icon="albums-outline"
          placeholder="Contoh: Ulang tahun Haikal"
          value={title}
          onChangeText={setTitle}
        />
        <Field
          label="Tanggal acara"
          icon="calendar-outline"
          placeholder="yyyy-mm-dd"
          value={date}
          onChangeText={setDate}
        />
        <Field
          label="Kategori"
          icon="pricetag-outline"
          placeholder="Contoh: Birthday, Wedding"
          value={category}
          onChangeText={setCategory}
        />
        <Field
          label="Deskripsi"
          placeholder="Ceritakan sedikit tentang acara ini"
          multiline
          value={description}
          onChangeText={setDescription}
          style={styles.lastField}
        />

        <Text style={[styles.fieldLabel, { color: theme.subtitle }]}>Privasi</Text>
        <View style={styles.privacyRow}>
          {PRIVACY_OPTIONS.map((option) => {
            const active = privacy === option.key;
            return (
              <TouchableOpacity
                key={option.key}
                activeOpacity={0.85}
                style={[
                  styles.privacyChip,
                  {
                    backgroundColor: active ? theme.primary : theme.chipBg,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
                onPress={() => setPrivacy(option.key)}
              >
                <Icon
                  name={option.icon}
                  size={14}
                  color={active ? theme.primaryText : theme.chipText}
                />
                <Text
                  style={[
                    styles.privacyText,
                    { color: active ? theme.primaryText : theme.chipText },
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {error ? (
          <Text style={[styles.error, { color: theme.danger }]}>{error}</Text>
        ) : null}
      </Card>

      {type !== 'PERSONAL' ? (
        <Card style={styles.formCard}>
          <View style={styles.collabHeader}>
            <View style={[styles.collabIcon, { backgroundColor: theme.accentSoft }]}>
              <Icon name="people-outline" size={18} color={theme.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.collabTitle, { color: theme.text }]}>
                Undang kolaborator
              </Text>
              <Text style={[styles.collabSubtitle, { color: theme.subtitle }]}>
                Cari username teman untuk ikut mengelola wishlist.
              </Text>
            </View>
          </View>

          <Field
            icon="search-outline"
            placeholder="Cari username"
            value={newCollaborator}
            onChangeText={handleInputChange}
            style={styles.collabField}
          />
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddCollaborator}
          >
            <Icon name="person-add-outline" size={16} color={theme.primary} />
            <Text style={[styles.addButtonText, { color: theme.primary }]}>
              Tambah kolaborator
            </Text>
          </TouchableOpacity>

          {suggestions.length > 0
            ? suggestions.map((suggestion, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.suggestion, { backgroundColor: theme.surfaceAlt }]}
                  onPress={() => {
                    setAddCollaborators((prev) => [...prev, suggestion.id]);
                    setNewCollaborator('');
                    setSuggestions([]);
                  }}
                >
                  <View style={[styles.suggestionAvatar, { backgroundColor: theme.primarySoft }]}>
                    <Icon name="person" size={16} color={theme.primary} />
                  </View>
                  <Text style={[styles.suggestionText, { color: theme.text }]}>
                    {suggestion.username}
                  </Text>
                  <Icon name="add-circle-outline" size={20} color={theme.primary} />
                </TouchableOpacity>
              ))
            : null}

          {addCollaborators.length > 0 ? (
            <View style={styles.selectedRow}>
              {addCollaborators.map((id, index) => (
                <View
                  key={`${id}-${index}`}
                  style={[styles.selectedChip, { backgroundColor: theme.accentSoft }]}
                >
                  <Icon name="person" size={12} color={theme.accent} />
                  <Text style={[styles.selectedText, { color: theme.accent }]}>
                    {index + 1}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </Card>
      ) : null}

      <Button
        title="Buat wishlist"
        icon="checkmark-circle-outline"
        onPress={handleSubmit}
        loading={submitting}
        style={styles.submit}
      />
      <Button
        variant="ghost"
        title="Batal"
        onPress={() => navigation.goBack()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  hero: { marginTop: spacing.md, marginBottom: spacing.lg },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
    marginTop: spacing.sm,
    lineHeight: 33,
  },
  subtitle: { fontSize: 13, lineHeight: 20, marginTop: spacing.xs },
  formCard: { marginBottom: spacing.md },
  lastField: { marginBottom: spacing.md },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: spacing.xs,
    letterSpacing: 0.2,
  },
  privacyRow: { flexDirection: 'row', flexWrap: 'wrap' },
  privacyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  privacyText: { fontSize: 12, fontWeight: '600', marginLeft: 5 },
  error: { fontSize: 12, marginTop: spacing.xs },
  collabHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  collabIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  collabTitle: { fontSize: 16, fontWeight: '700' },
  collabSubtitle: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  collabField: { marginBottom: spacing.xs },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  addButtonText: { fontSize: 13, fontWeight: '700', marginLeft: 6 },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.xs,
    borderRadius: radius.sm,
    marginTop: spacing.xs,
  },
  suggestionAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  suggestionText: { fontSize: 14, fontWeight: '600', flex: 1 },
  selectedRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.xs },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.pill,
    marginRight: spacing.xxs,
    marginTop: spacing.xxs,
  },
  selectedText: { fontSize: 11, fontWeight: '700', marginLeft: 3 },
  submit: { marginTop: spacing.xs },
});
