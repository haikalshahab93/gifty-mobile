import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { useRoute, useNavigation } from '@react-navigation/native';
import { createItemWishlist, updateItemWishlist } from '../Services';
import { useTheme } from '../Context/ThemeContext';
import Screen from '../Components/ui/Screen';
import Card from '../Components/ui/Card';
import Button from '../Components/ui/Button';
import Field from '../Components/ui/Field';
import Badge from '../Components/ui/Badge';
import { radius, spacing } from '../Utils/theme';
import { isItemEditable, itemEditRemainingMs } from '../Utils/format';

export default function CreateItemWishlistScreen() {
  const route = useRoute();
  const { wishlistId, item } = route.params || {};
  const editing = Boolean(item && item.id);
  const editExpired = editing && !isItemEditable(item);
  const remainingMinutes = editing
    ? Math.max(1, Math.ceil(itemEditRemainingMs(item) / 60000))
    : 0;
  const [productLink, setProductLink] = useState(item && item.link ? item.link : '');
  const [itemName, setItemName] = useState(item && item.name ? item.name : '');
  const [price, setPrice] = useState(
    item && item.price !== undefined && item.price !== null ? String(item.price) : ''
  );
  const [targetPrice, setTargetPrice] = useState(
    item && item.targetPrice ? String(item.targetPrice) : ''
  );
  const [detail, setDetail] = useState(item && item.details ? item.details : '');
  const [image, setImage] = useState(item && item.image ? item.image : '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigation = useNavigation();
  const { theme } = useTheme();

  useEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit Item' : 'Tambah Item' });
  }, [editing, navigation]);

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Izin galeri diperlukan untuk memilih foto.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.35,
        base64: true,
      });
      if (result.canceled || !result.assets || !result.assets.length) return;
      const asset = result.assets[0];
      if (!asset.base64) {
        setError('Foto tidak bisa dibaca. Coba foto lain.');
        return;
      }
      if (asset.base64.length > 600000) {
        setError('Foto terlalu besar. Pilih foto lain atau perkecil dulu.');
        return;
      }
      setError('');
      const mime = asset.mimeType || 'image/jpeg';
      setImage(`data:${mime};base64,${asset.base64}`);
    } catch (e) {
      console.error('Failed to pick item image:', e);
      setError('Gagal memilih foto. Coba lagi.');
    }
  };

  const handleSubmit = async () => {
    if (editing && editExpired) {
      setError('Batas edit 1 jam sudah lewat. Hadiah ini tidak bisa diubah lagi.');
      return;
    }
    if (itemName.trim() === '' || price.trim() === '') {
      setError('Nama item dan harga wajib diisi.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      if (editing) {
        await updateItemWishlist(wishlistId, item.id, {
          link: productLink,
          name: itemName,
          price,
          details: detail,
          targetPrice,
          image,
        });
      } else {
        await createItemWishlist(
          productLink,
          itemName,
          price,
          detail,
          wishlistId,
          targetPrice,
          image
        );
      }
      navigation.goBack();
    } catch (err) {
      console.error('Failed to save item:', err);
      if (err && err.message === 'ITEM_EDIT_EXPIRED') {
        setError('Batas edit 1 jam sudah lewat. Hadiah ini tidak bisa diubah lagi.');
      } else if (err && err.message === 'ITEM_NOT_FOUND') {
        setError('Hadiah tidak ditemukan. Mungkin sudah dihapus.');
      } else {
        setError(editing ? 'Gagal menyimpan perubahan. Coba lagi.' : 'Gagal menambah item. Coba lagi.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.hero}>
        <Badge
          label={editing ? 'Edit hadiah' : 'Item baru'}
          tone="primary"
          icon={editing ? 'create-outline' : 'gift-outline'}
        />
        <Text style={[styles.title, { color: theme.text }]}>
          {editing ? 'Perbarui detail hadiah' : 'Hadiah apa yang kamu mau?'}
        </Text>
        <Text style={[styles.subtitle, { color: theme.subtitle }]}>
          {editing
            ? editExpired
              ? 'Batas edit 1 jam sudah lewat. Hadiah ini tidak bisa diubah lagi.'
              : `Ubah nama, harga, link, catatan, atau foto. Sisa waktu edit ${remainingMinutes} menit.`
            : 'Simpan link produk dan kisaran harga supaya teman mudah memilih.'}
        </Text>
      </View>

      {editing && editExpired ? (
        <View style={[styles.hint, { backgroundColor: theme.primarySoft }]}>
          <Icon name="lock-closed-outline" size={18} color={theme.danger} />
          <Text style={[styles.hintText, { color: theme.danger }]}>
            Hadiah hanya bisa diubah dalam 1 jam setelah dibuat. Item ini sekarang terkunci.
          </Text>
        </View>
      ) : null}

      <Card style={styles.formCard}>
        <Field
          label="Nama item"
          icon="pricetag-outline"
          placeholder="Contoh: Headphone wireless"
          editable={!editExpired}
          value={itemName}
          onChangeText={setItemName}
        />
        <Field
          label="Harga"
          icon="cash-outline"
          placeholder="0"
          keyboardType="numeric"
          editable={!editExpired}
          value={price}
          onChangeText={setPrice}
        />
        <Field
          label="Target harga (opsional)"
          icon="trending-down-outline"
          placeholder="Harga ideal saat diskon"
          keyboardType="numeric"
          editable={!editExpired}
          value={targetPrice}
          onChangeText={setTargetPrice}
        />
        <Field
          label="Link produk (opsional)"
          icon="link-outline"
          placeholder="https://..."
          autoCapitalize="none"
          editable={!editExpired}
          value={productLink}
          onChangeText={setProductLink}
        />
        <Field
          label="Detail"
          placeholder="Warna, ukuran, atau catatan lain"
          multiline
          editable={!editExpired}
          value={detail}
          onChangeText={setDetail}
        />

        <Text style={[styles.fieldLabel, { color: theme.subtitle }]}>
          Foto produk (opsional)
        </Text>
        {image ? (
          <View style={styles.imageWrap}>
            <Image source={{ uri: image }} style={styles.imagePreview} resizeMode="cover" />
            {editExpired ? null : (
              <TouchableOpacity
                style={[styles.removeImage, { backgroundColor: theme.danger }]}
                onPress={() => setImage('')}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Icon name="close" size={14} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </View>
        ) : editExpired ? null : (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={pickImage}
            style={[
              styles.pickButton,
              { borderColor: theme.border, backgroundColor: theme.surfaceAlt },
            ]}
          >
            <Icon name="image-outline" size={20} color={theme.primary} />
            <Text style={[styles.pickText, { color: theme.text }]}>
              Pilih foto dari galeri
            </Text>
          </TouchableOpacity>
        )}
        {error ? <Text style={[styles.error, { color: theme.danger }]}>{error}</Text> : null}
      </Card>

      <View style={[styles.hint, { backgroundColor: theme.primarySoft }]}>
        <Icon name="bulb-outline" size={18} color={theme.primary} />
        <Text style={[styles.hintText, { color: theme.primary }]}>
          Target harga membantu Gifty menandai item dengan label “Harga bagus”.
        </Text>
      </View>

      <Button
        title={editing ? 'Simpan perubahan' : 'Simpan item'}
        icon="checkmark-circle-outline"
        onPress={handleSubmit}
        loading={submitting}
        disabled={editing && editExpired}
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
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: spacing.xs,
    letterSpacing: 0.2,
  },
  imageWrap: { marginBottom: spacing.md },
  imagePreview: {
    width: '100%',
    height: 170,
    borderRadius: radius.md,
  },
  removeImage: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.md,
    minHeight: 52,
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.md,
  },
  pickText: { fontSize: 14, fontWeight: '600', marginLeft: spacing.xs },
  error: { fontSize: 12, marginTop: -spacing.xs, marginBottom: spacing.sm },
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
