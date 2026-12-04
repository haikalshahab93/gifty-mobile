import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { updatePaymentInDatabase } from '../Services';
import { useAuth } from '../Context/AuthContext';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import Logo from '../Components/ui/Logo';
import { radius, spacing } from '../Utils/theme';

export default function PaymentScreen() {
  const [paymentMethod, setPaymentMethod] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setloading, setUser } = useAuth();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const handleSave = async () => {
    if (
      paymentMethod.trim() === '' ||
      accountHolder.trim() === '' ||
      accountNumber.trim() === ''
    ) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const response = await updatePaymentInDatabase(
        paymentMethod,
        accountHolder,
        accountNumber,
        setloading,
        setUser
      );
      console.log(response);
      if (response && response.success) {
        navigation.replace('Profile');
      } else {
        setError((response && response.message) || 'Gagal menyimpan data pembayaran.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Logo size={42} />
        <Badge label="Langkah 2 dari 2" tone="accent" icon="card-outline" />
        <Text style={[styles.title, { color: theme.text }]}>
          Tinggal satu langkah ✨
        </Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Tambahkan info pembayaran supaya split bill bisa langsung dibagi rata.
        </Text>
      </View>

      <Card style={styles.card}>
        <Field
          label="Metode pembayaran"
          icon="wallet-outline"
          placeholder="Contoh: BCA / GoPay"
          value={paymentMethod}
          onChangeText={setPaymentMethod}
        />
        <Field
          label="Nama pemilik rekening"
          icon="person-outline"
          placeholder="Sesuai rekening"
          value={accountHolder}
          onChangeText={setAccountHolder}
        />
        <Field
          label="Nomor rekening"
          icon="keypad-outline"
          placeholder="0000000000"
          keyboardType="numeric"
          value={accountNumber}
          onChangeText={setAccountNumber}
          error={error}
        />

        <View style={[styles.stepWrapper]}>
          <View style={styles.stepBar}>
            <View style={[styles.step, { backgroundColor: theme.primary, flex: 1 }]} />
            <View style={[styles.step, { backgroundColor: theme.primary, flex: 1.4 }]} />
          </View>
        </View>

        <Button
          title="Simpan & selesai"
          icon="checkmark-circle-outline"
          onPress={handleSave}
          loading={submitting}
        />
      </Card>

      <View style={[styles.infoCard, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
        <View style={[styles.infoIcon, { backgroundColor: theme.primarySoft }]}>
          <Icon name="shield-checkmark-outline" size={18} color={theme.primary} />
        </View>
        <Text style={[styles.infoText, { color: theme.subtitle }]}>
          Info pembayaran ini otomatis dipakai saat kamu membuat sesi split bill dengan
          teman.
        </Text>
      </View>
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
  subtitle: { fontSize: 13, lineHeight: 20, marginTop: spacing.xs, maxWidth: 330 },
  card: { marginBottom: spacing.md },
  stepWrapper: { marginBottom: spacing.md },
  stepBar: { flexDirection: 'row' },
  step: { height: 6, borderRadius: radius.pill, marginRight: 6 },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  infoText: { fontSize: 12, flex: 1, lineHeight: 18 },
});
