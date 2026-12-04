import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { registerUser } from '../Services';
import { useAuth } from '../Context/AuthContext';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Logo from '../Components/ui/Logo';
import { spacing } from '../Utils/theme';

export default function SignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setloading } = useAuth();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const handleSignUp = async () => {
    if (name.trim() === '' || email.trim() === '' || password.trim() === '') {
      setError('Nama, email, dan password wajib diisi.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const response = await registerUser(name, email, password, setloading);
      if (response && response.data) {
        navigation.navigate('SignIn');
      } else {
        console.log(response && response.message);
        setError('Gagal membuat akun. Coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Logo size={46} />
        <Text style={[styles.title, { color: theme.text }]}>Buat akun baru</Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Simpan semua impian dalam satu wishlist yang rapi dan mudah dibagikan.
        </Text>
      </View>

      <Card style={styles.card}>
        <Field
          label="Nama lengkap"
          icon="person-outline"
          placeholder="Nama kamu"
          value={name}
          onChangeText={setName}
        />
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
          placeholder="Minimal 6 karakter"
          secure
          value={password}
          onChangeText={setPassword}
          error={error}
        />

        <Button
          title="Daftar"
          icon="sparkles-outline"
          onPress={handleSignUp}
          loading={submitting}
        />
      </Card>

      <Text style={[styles.terms, { color: theme.muted }]}>
        Dengan melanjutkan kamu menyetujui syarat layanan dan kebijakan privasi Gifty.
      </Text>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.subtitle }]}>Sudah punya akun?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
          <Text style={[styles.footerLink, { color: theme.primary }]}> Masuk</Text>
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
  card: { marginBottom: spacing.md },
  terms: { fontSize: 11, textAlign: 'center', lineHeight: 17, paddingHorizontal: spacing.md },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  footerText: { fontSize: 13 },
  footerLink: { fontSize: 13, fontWeight: '700' },
});
