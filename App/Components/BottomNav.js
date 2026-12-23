import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../Context/ThemeContext';
import { radius, spacing } from '../Utils/theme';

const TABS = [
  { route: 'Profile', label: 'Beranda', icon: 'home-outline', activeIcon: 'home' },
  { route: 'Search', label: 'Cari', icon: 'search-outline', activeIcon: 'search' },
  { route: 'Button-Wishlist', label: 'Tambah', icon: 'add', center: true },
  { route: 'Explore', label: 'Jelajahi', icon: 'compass-outline', activeIcon: 'compass' },
  { route: 'History', label: 'Riwayat', icon: 'documents-outline', activeIcon: 'documents' },
];

const BottomNav = ({ active, onNavigate }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.wrap, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            shadowColor: theme.shadow,
          },
        ]}
      >
        {TABS.map((tab) => {
          if (tab.center) {
            return (
              <View key={tab.route} style={styles.centerSlot}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => onNavigate(tab.route)}
                  accessibilityRole="button"
                  accessibilityLabel={tab.label}
                  style={[
                    styles.centerOuter,
                    { backgroundColor: theme.background, borderColor: theme.border },
                  ]}
                >
                  <View
                    style={[
                      styles.centerButton,
                      { backgroundColor: theme.primary, shadowColor: theme.primary },
                    ]}
                  >
                    <Icon name={tab.icon} size={28} color={theme.primaryText} />
                  </View>
                </TouchableOpacity>
              </View>
            );
          }
          const focused = active === tab.route;
          const color = focused ? theme.primary : theme.subtitle;
          return (
            <TouchableOpacity
              key={tab.route}
              activeOpacity={0.8}
              style={styles.item}
              onPress={() => onNavigate(tab.route)}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
            >
              <View
                style={[
                  styles.iconWrap,
                  focused && { backgroundColor: theme.primarySoft },
                ]}
              >
                <Icon
                  name={focused ? tab.activeIcon : tab.icon}
                  size={19}
                  color={color}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  { color, fontWeight: focused ? '800' : '600' },
                ]}
                numberOfLines={1}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.sm,
    paddingTop: 20,
    paddingBottom: spacing.xs,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.xl,
    paddingVertical: 7,
    paddingHorizontal: 4,
    shadowOpacity: 0.14,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  iconWrap: {
    width: 42,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 10, marginTop: 3, letterSpacing: 0.1 },
  centerSlot: { flex: 1, alignItems: 'center' },
  centerOuter: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -27,
  },
  centerButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});

export default BottomNav;
