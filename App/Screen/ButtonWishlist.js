import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Badge from '../Components/ui/Badge';
import { radius, shadows, spacing } from '../Utils/theme';

const OPTIONS = [
  {
    type: 'PERSONAL',
    icon: 'lock-closed-outline',
    title: 'Personal Wishlist',
    subtitle: 'Hanya untuk kamu. Simpan impian pribadi dan tandai sendiri kapan sudah terpenuhi.',
    tone: 'primary',
    badge: 'Privat',
    accentKey: 'primary',
  },
  {
    type: 'COLLABORATIVE',
    icon: 'people-outline',
    title: 'Collaborative Wishlist',
    subtitle: 'Ajak teman dan keluarga ikut melihat, mengomentari, dan mengklaim hadiah.',
    tone: 'accent',
    badge: 'Bersama',
    accentKey: 'accent',
  },
];

const WishlistScreen = () => {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const shadow = shadows(theme).card;

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Badge label="Langkah baru" tone="primary" icon="sparkles-outline" />
        <Text style={[styles.title, { color: theme.text }]}>
          Mau bikin wishlist{'\n'}yang mana?
        </Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Pilih tipe wishlist, kamu selalu bisa membuat yang lain nanti.
        </Text>
      </View>

      {OPTIONS.map((option) => {
        const accent = theme[option.accentKey];
        return (
          <TouchableOpacity
            key={option.type}
            activeOpacity={0.9}
            style={[
              styles.option,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                shadowColor: shadow.shadowColor,
                shadowOpacity: shadow.shadowOpacity,
                shadowRadius: shadow.shadowRadius,
                shadowOffset: shadow.shadowOffset,
                elevation: shadow.elevation,
              },
            ]}
            onPress={() =>
              navigation.navigate('Create-Wishlist', { type: option.type })
            }
          >
            <View style={styles.optionTop}>
              <View
                style={[
                  styles.optionIcon,
                  { backgroundColor: option.tone === 'primary' ? theme.primarySoft : theme.accentSoft },
                ]}
              >
                <Icon name={option.icon} size={24} color={accent} />
              </View>
              <Badge label={option.badge} tone={option.tone} />
            </View>

            <Text style={[styles.optionTitle, { color: theme.text }]}>
              {option.title}
            </Text>
            <Text style={[styles.optionSubtitle, { color: theme.subtitle }]}>
              {option.subtitle}
            </Text>

            <View style={styles.optionFooter}>
              <Text style={[styles.optionCta, { color: accent }]}>Pilih tipe ini</Text>
              <View style={[styles.arrow, { backgroundColor: accent }]}>
                <Icon name="arrow-forward" size={16} color={theme.primaryText} />
              </View>
            </View>
          </TouchableOpacity>
        );
      })}

      <View style={[styles.tip, { backgroundColor: theme.chipBg }]}>
        <Icon name="information-circle-outline" size={18} color={theme.subtitle} />
        <Text style={[styles.tipText, { color: theme.subtitle }]}>
          Wishlist kolaboratif cocok untuk acara ulang tahun, pernikahan, atau hadiah
          kantor.
        </Text>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  hero: { marginTop: spacing.lg, marginBottom: spacing.xl },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: spacing.sm,
    lineHeight: 37,
  },
  subtitle: { fontSize: 13, lineHeight: 20, marginTop: spacing.xs, maxWidth: 320 },
  option: {
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  optionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  optionIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTitle: { fontSize: 19, fontWeight: '800', letterSpacing: -0.3 },
  optionSubtitle: { fontSize: 13, lineHeight: 20, marginTop: spacing.xxs },
  optionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  optionCta: { fontSize: 13, fontWeight: '700' },
  arrow: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: radius.md,
    marginTop: spacing.xs,
  },
  tipText: { fontSize: 12, flex: 1, marginLeft: spacing.xs, lineHeight: 18 },
});

export default WishlistScreen;
