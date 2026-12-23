import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { updateUsernameInDatabase, logoutUser } from '../Services';
import { useAuth } from '../Context/AuthContext';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import Logo from '../Components/ui/Logo';
import { radius, spacing } from '../Utils/theme';

const StepBar = ({ active, theme }) => (
  <View style={styles.stepBar}>
    {[1, 2].map((step) => (
      <View
        key={step}
        style={[
          styles.step,
          {
            backgroundColor: step <= active ? theme.primary : theme.border,
            flex: step <= active ? 1.4 : 1,
          },
        ]}
      />
    ))}
  </View>
);

export default function SetupProfileScreen() {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setloading, setUser, setIsLoggedIn } = useAuth();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const handleNext = async () => {
    if (username.trim() === '') {
      setError('Username wajib diisi.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const response = await updateUsernameInDatabase(username, setloading, setUser);
      if (response && response.success) {
        navigation.navigate('SetupPayment');
      } else {
        setError((response && response.message) || 'Username gagal disimpan.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    const response = await logoutUser(setIsLoggedIn, setloading, setUser);
    if (!response.success) {
      console.log(response.message);
    }
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Logo size={42} />
        <Badge label="Langkah 1 dari 2" tone="primary" icon="sparkles-outline" />
        <Text style={[styles.title, { color: theme.text }]}>
          Yuk, kenalan dulu 👋
        </Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Tentukan username supaya teman bisa menemukan dan mengundang kamu.
        </Text>
      </View>

      <Card style={styles.card}>
        <View style={styles.avatarRow}>
          <View style={[styles.avatarRing, { borderColor: theme.primarySoft }]}>
            <View
              style={[
                styles.avatar,
                styles.avatarIcon,
                { backgroundColor: theme.primarySoft },
              ]}
            >
              <Icon name="person" size={26} color={theme.primary} />
            </View>
          </View>
          <View style={styles.avatarText}>
            <Text style={[styles.avatarTitle, { color: theme.text }]}>
              Foto profil
            </Text>
            <Text style={[styles.avatarHint, { color: theme.subtitle }]}>
              Kamu bisa menggantinya nanti dari halaman profil.
            </Text>
          </View>
          <Icon name="camera-outline" size={18} color={theme.muted} />
        </View>

        <Field
          label="Username"
          icon="at-outline"
          placeholder="username_kamu"
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
          error={error}
        />

        <View style={styles.stepWrapper}>
          <StepBar active={1} theme={theme} />
        </View>

        <Button
          title="Lanjut"
          icon="arrow-forward-outline"
          onPress={handleNext}
          loading={submitting}
        />
      </Card>

      <Button
        variant="ghost"
        title="Keluar dari akun"
        icon="log-out-outline"
        onPress={handleLogout}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', paddingBottom: spacing.xxl },
  hero: { marginBottom: spacing.lg },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.7,
    marginTop: spacing.sm,
    lineHeight: 35,
  },
  subtitle: { fontSize: 13, lineHeight: 20, marginTop: spacing.xs, maxWidth: 320 },
  card: { marginBottom: spacing.md },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  avatarIcon: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { flex: 1, marginLeft: spacing.sm },
  avatarTitle: { fontSize: 14, fontWeight: '700' },
  avatarHint: { fontSize: 11, marginTop: 2, lineHeight: 16 },
  stepWrapper: { marginBottom: spacing.md },
  stepBar: { flexDirection: 'row' },
  step: { height: 6, borderRadius: radius.pill, marginRight: 6 },
});
