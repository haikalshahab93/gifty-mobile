import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../Context/ThemeContext';
import Button from '../Components/ui/Button';
import { radius, spacing } from '../Utils/theme';

const PAGES = [
  {
    key: 'one',
    badge: 'Langkah 1',
    title: 'Wishlist di mana saja',
    subtitle: 'Kumpulkan semua barang impian dalam satu tempat yang rapi.',
    image: require('./../../assets/images/Brazuca_Planning.png'),
  },
  {
    key: 'two',
    badge: 'Langkah 2',
    title: 'Ajak komunitasmu',
    subtitle: 'Bagikan wishlist dan biarkan teman ikut menandai hadiah.',
    image: require('./../../assets/images/Hands_Procrastinating.png'),
  },
  {
    key: 'three',
    badge: 'Langkah 3',
    title: 'Sebarkan kebahagiaan',
    subtitle: 'Rayakan momen spesial tanpa kebingungan memilih hadiah.',
    image: require('./../../assets/images/Hands_Procrastinating.png'),
  },
];

export default function ScroolScreen() {
  const [activePage, setActivePage] = useState(1);
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width);
  const navigation = useNavigation();
  const scrollViewRef = useRef(null);
  const { theme } = useTheme();

  const scrollToPage = (pageNumber) => {
    setActivePage(pageNumber);
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: (pageNumber - 1) * screenWidth, animated: true });
    }
  };

  useEffect(() => {
    const updateScreenWidth = () => {
      setScreenWidth(Dimensions.get('window').width);
    };

    const subscription = Dimensions.addEventListener('change', updateScreenWidth);

    return () => {
      if (subscription && subscription.remove) {
        subscription.remove();
      } else {
        Dimensions.removeEventListener('change', updateScreenWidth);
      }
    };
  }, []);

  const handleGetStarted = () => {
    navigation.navigate('SignUp');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topBar}>
        <Text style={[styles.brand, { color: theme.text }]}>
          Gifty<Text style={{ color: theme.primary }}>.</Text>
        </Text>
        <TouchableOpacity onPress={handleGetStarted}>
          <Text style={[styles.skip, { color: theme.subtitle }]}>Lewati</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const page = Math.round(e.nativeEvent.contentOffset.x / screenWidth) + 1;
          setActivePage(page);
        }}
        onContentSizeChange={() =>
          scrollViewRef.current &&
          scrollViewRef.current.scrollTo({
            x: (activePage - 1) * screenWidth,
            animated: false,
          })
        }
      >
        {PAGES.map((page, index) => {
          const isLast = index === PAGES.length - 1;
          return (
            <View key={page.key} style={[styles.page, { width: screenWidth }]}>
              <View
                style={[
                  styles.imageCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    shadowColor: theme.shadow,
                  },
                ]}
              >
                <Image source={page.image} style={styles.image} resizeMode="contain" />
              </View>

              <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
                <Text style={[styles.badgeText, { color: theme.primary }]}>{page.badge}</Text>
              </View>
              <Text style={[styles.title, { color: theme.text }]}>{page.title}</Text>
              <Text style={[styles.subtitle, { color: theme.subtitle }]}>{page.subtitle}</Text>

              <Button
                title={isLast ? 'Mulai Sekarang' : 'Lanjut'}
                icon={isLast ? 'sparkles-outline' : 'arrow-forward-outline'}
                onPress={isLast ? handleGetStarted : () => scrollToPage(index + 2)}
                style={styles.button}
              />
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.pagination}>
        {PAGES.map((page, index) => {
          const isActive = index + 1 === activePage;
          return (
            <TouchableOpacity
              key={page.key}
              onPress={() => scrollToPage(index + 1)}
              style={[
                styles.paginationDot,
                {
                  backgroundColor: isActive ? theme.primary : theme.border,
                  width: isActive ? 26 : 8,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  brand: { fontSize: 22, fontWeight: '800', letterSpacing: -0.8 },
  skip: { fontSize: 13, fontWeight: '600' },
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  imageCard: {
    width: '100%',
    aspectRatio: 1.15,
    borderRadius: radius.xl,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    shadowOpacity: 0.1,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 4,
  },
  image: { width: '88%', height: '88%' },
  badge: {
    paddingVertical: 5,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    marginBottom: spacing.sm,
  },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
    lineHeight: 33,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: spacing.xs,
    maxWidth: 300,
  },
  button: { width: 200, marginTop: spacing.lg },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: spacing.xl,
    marginTop: -spacing.xl,
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
});
