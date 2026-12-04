import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { loginUser } from '../Services';
import { useAuth } from '../Context/AuthContext';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Logo from '../Components/ui/Logo';
import { radius, spacing } from '../Utils/theme';

const HIGHLIGHTS = [
  { icon: 'gift-outline', label: 'Wishlist' },
  { icon: 'people-outline', label: 'Kolaborasi' },
  { icon: 'notifications-outline', label: 'Pengingat' },
];

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberPassword, setRememberPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigation = useNavigation();
  const { setIsLoggedIn, setloading, setUser } = useAuth();
  const { theme } = useTheme();

  const handleSignIn = async () => {
    if (email.trim() === '' || password.trim() === '') {
      setError('Email dan password wajib diisi.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const response = await loginUser(email, password, setloading, setUser);
      if (response && response.success) {
        setIsLoggedIn(true);
      } else {
        console.log(response && response.message);
        setError('Gagal masuk. Periksa email dan password kamu.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Logo size={46} />
        <Text style={[styles.title, { color: theme.text }]}>Selamat datang{'\n'}kembali 👋</Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Masuk untuk lanjut mengelola wishlist dan hadiah kamu.
        </Text>
      </View>

      <Card style={styles.card}>
        <Field
          label="Email"
          icon="mail-outline"
          placeholder="nama@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <Field
          label="Password"
          icon="lock-closed-outline"
          placeholder="Password kamu"
          secure
          value={password}
          onChangeText={setPassword}
          error={error}
        />

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.rememberRow}
          onPress={() => setRememberPassword(!rememberPassword)}
        >
          <View
            style={[
              styles.checkbox,
              {
                borderColor: rememberPassword ? theme.primary : theme.border,
                backgroundColor: rememberPassword ? theme.primary : 'transparent',
              },
            ]}
          >
            {rememberPassword ? (
              <Icon name="checkmark" size={14} color={theme.primaryText} />
            ) : null}
          </View>
          <Text style={[styles.rememberText, { color: theme.subtitle }]}>
            Ingat password saya
          </Text>
          <Text style={[styles.forgotText, { color: theme.primary }]}>Lupa?</Text>
        </TouchableOpacity>

        <Button
          title="Masuk"
          icon="log-in-outline"
          onPress={handleSignIn}
          loading={submitting}
          style={styles.submit}
        />
      </Card>

      <View style={styles.highlights}>
        {HIGHLIGHTS.map((item) => (
          <View
            key={item.label}
            style={[styles.highlight, { backgroundColor: theme.chipBg }]}
          >
            <Icon name={item.icon} size={16} color={theme.primary} />
            <Text style={[styles.highlightText, { color: theme.chipText }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.subtitle }]}>
          Belum punya akun?
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate('Scrool')}>
          <Text style={[styles.footerLink, { color: theme.primary }]}> Daftar sekarang</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center', paddingVertical: spacing.xl },
  hero: { marginBottom: spacing.xl },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.8, marginTop: spacing.lg },
  subtitle: { fontSize: 14, lineHeight: 21, marginTop: spacing.xs, maxWidth: 320 },
  card: { marginBottom: spacing.lg },
  rememberRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  rememberText: { fontSize: 13, flex: 1 },
  forgotText: { fontSize: 13, fontWeight: '600' },
  submit: { marginTop: spacing.xxs },
  highlights: { flexDirection: 'row', justifyContent: 'space-between' },
  highlight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    marginHorizontal: 3,
  },
  highlightText: { fontSize: 11, fontWeight: '600', marginLeft: 5 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  footerText: { fontSize: 13 },
  footerLink: { fontSize: 13, fontWeight: '700' },
});
