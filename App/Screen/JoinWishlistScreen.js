import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { joinWishlistByCode } from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import { radius, spacing } from '../Utils/theme';
import { countdownLabel, formatDateID } from '../Utils/format';

const JoinWishlistScreen = () => {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [joined, setJoined] = useState(null);

  const handleJoin = async () => {
    if (loading) return;
    setLoading(true);
    setFeedback(null);
    setJoined(null);
    try {
      const result = await joinWishlistByCode(code);
      setFeedback({
        ok: Boolean(result.success),
        message: result.message || (result.success ? 'Berhasil bergabung' : 'Gagal bergabung'),
      });
      if (result.success && result.wishlist) {
        setJoined(result.wishlist);
      }
    } catch (error) {
      setFeedback({ ok: false, message: 'Gagal bergabung. Coba lagi.' });
    } finally {
      setLoading(false);
    }
  };

  const openWishlist = () => {
    if (!joined) return;
    navigation.navigate('Wishlist-Item', {
      wishlistId: joined.id,
      wishlisttitle: joined.title,
      wishlistdate: joined.eventDate,
    });
  };

  return (
    <Screen scroll>
      <Card style={styles.hero}>
        <View style={[styles.heroIcon, { backgroundColor: theme.accentSoft }]}>
          <Icon name="key-outline" size={22} color={theme.accent} />
        </View>
        <Text style={[styles.heroTitle, { color: theme.text }]}>Gabung lewat kode</Text>
        <Text style={[styles.heroText, { color: theme.subtitle }]}>
          Minta kode undangan enam karakter dari pemilik wishlist. Setelah bergabung, kamu bisa
          melihat, menambah, dan mengklaim hadiah bersama.
        </Text>
      </Card>

      <Card style={styles.formCard}>
        <Field
          label="Kode undangan"
          icon="keypad-outline"
          placeholder="Contoh: K7P2QX"
          value={code}
          onChangeText={(text) => setCode(text.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={8}
        />
        <Button
          title="Gabung wishlist"
          icon="enter-outline"
          loading={loading}
          disabled={code.trim().length < 4}
          onPress={handleJoin}
        />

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
              style={[styles.feedbackText, { color: feedback.ok ? theme.primary : theme.danger }]}
            >
              {feedback.message}
            </Text>
          </View>
        ) : null}
      </Card>

      {joined ? (
        <Card style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <Text style={[styles.previewTitle, { color: theme.text }]} numberOfLines={2}>
              {joined.title || 'Wishlist'}
            </Text>
            <Badge label={joined.type === 'COLLABORATIVE' ? 'Kolaboratif' : 'Personal'} tone="accent" icon="people-outline" />
          </View>
          <View style={styles.previewMeta}>
            <Icon name="calendar-outline" size={13} color={theme.subtitle} />
            <Text style={[styles.previewMetaText, { color: theme.subtitle }]}>
              {formatDateID(joined.eventDate)} · {countdownLabel(joined.eventDate)}
            </Text>
          </View>
          {joined.description ? (
            <Text style={[styles.previewDesc, { color: theme.subtitle }]} numberOfLines={3}>
              {joined.description}
            </Text>
          ) : null}
          <Button
            compact
            variant="secondary"
            title="Buka wishlist"
            icon="arrow-forward-outline"
            onPress={openWishlist}
            style={styles.previewButton}
          />
        </Card>
      ) : null}

      <Card style={styles.tipsCard}>
        <Text style={[styles.tipsTitle, { color: theme.text }]}>Belum punya kode?</Text>
        <Text style={[styles.tipItem, { color: theme.subtitle }]}>
          • Pemilik wishlist membuka wishlist lalu menyalin kode di kartu “Kode undangan”.
        </Text>
        <Text style={[styles.tipItem, { color: theme.subtitle }]}>
          • Kode hanya berlaku untuk satu wishlist dan bisa dibagikan lewat chat mana pun.
        </Text>
        <Text style={[styles.tipItem, { color: theme.subtitle }]}>
          • Setelah bergabung, wishlist otomatis muncul di beranda dan dasbor statistikmu.
        </Text>
      </Card>

      <TouchableOpacity
        style={styles.backLink}
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <Icon name="chevron-back" size={16} color={theme.subtitle} />
        <Text style={[styles.backText, { color: theme.subtitle }]}>Kembali</Text>
      </TouchableOpacity>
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
  formCard: { marginBottom: spacing.md },
  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  feedbackText: { fontSize: 12, fontWeight: '600', marginLeft: 6, flex: 1 },
  previewCard: { marginBottom: spacing.md },
  previewHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  previewTitle: { fontSize: 17, fontWeight: '800', flex: 1, marginRight: spacing.xs },
  previewMeta: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs },
  previewMetaText: { fontSize: 12, marginLeft: 5, fontWeight: '600' },
  previewDesc: { fontSize: 12, lineHeight: 18, marginTop: spacing.xs },
  previewButton: { marginTop: spacing.sm },
  tipsCard: { marginBottom: spacing.lg },
  tipsTitle: { fontSize: 15, fontWeight: '700', marginBottom: spacing.xs },
  tipItem: { fontSize: 12, lineHeight: 19, marginBottom: 3 },
  backLink: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', padding: spacing.xs },
  backText: { fontSize: 12, fontWeight: '600', marginLeft: 2 },
});

export default JoinWishlistScreen;
