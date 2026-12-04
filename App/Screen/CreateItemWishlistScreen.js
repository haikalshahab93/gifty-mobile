import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { createItemWishlist } from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import { radius, spacing } from '../Utils/theme';

export default function CreateItemWishlistScreen() {
  const [productLink, setProductLink] = useState('');
  const [itemName, setItemName] = useState('');
  const [price, setPrice] = useState('');
  const [targetPrice, setTargetPrice] = useState('');
  const [detail, setDetail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const route = useRoute();
  const { wishlistId } = route.params;
  const navigation = useNavigation();
  const { theme } = useTheme();

  const handleSubmit = async () => {
    if (itemName.trim() === '' || price.trim() === '') {
      setError('Nama item dan harga wajib diisi.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await createItemWishlist(productLink, itemName, price, detail, wishlistId, targetPrice);
      navigation.goBack();
    } catch (err) {
      console.error('Failed to create item:', err);
      setError('Gagal menambah item. Coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Badge label="Item baru" tone="primary" icon="gift-outline" />
        <Text style={[styles.title, { color: theme.text }]}>
          Hadiah apa yang kamu mau?
        </Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          Simpan link produk dan kisaran harga supaya teman mudah memilih.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Field
          label="Nama item"
          icon="pricetag-outline"
          placeholder="Contoh: Headphone wireless"
          value={itemName}
          onChangeText={setItemName}
        />
        <Field
          label="Harga"
          icon="cash-outline"
          placeholder="0"
          keyboardType="numeric"
          value={price}
          onChangeText={setPrice}
        />
        <Field
          label="Target harga (opsional)"
          icon="trending-down-outline"
          placeholder="Harga ideal saat diskon"
          keyboardType="numeric"
          value={targetPrice}
          onChangeText={setTargetPrice}
        />
        <Field
          label="Link produk (opsional)"
          icon="link-outline"
          placeholder="https://..."
          autoCapitalize="none"
          value={productLink}
          onChangeText={setProductLink}
        />
        <Field
          label="Detail"
          placeholder="Warna, ukuran, atau catatan lain"
          multiline
          value={detail}
          onChangeText={setDetail}
          error={error}
        />
      </Card>

      <View style={[styles.hint, { backgroundColor: theme.primarySoft }]}>
        <Icon name="bulb-outline" size={18} color={theme.primary} />
        <Text style={[styles.hintText, { color: theme.primary }]}>
          Target harga membantu Gifty menandai item dengan label “Harga bagus”.
        </Text>
      </View>

      <Button
        title="Simpan item"
        icon="checkmark-circle-outline"
        onPress={handleSubmit}
        loading={submitting}
        style={styles.submit}
      />
      <Button variant="ghost" title="Batal" onPress={() => navigation.goBack()} />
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
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  hintText: { fontSize: 12, flex: 1, marginLeft: spacing.xs, lineHeight: 18 },
  submit: { marginTop: spacing.xxs },
});
