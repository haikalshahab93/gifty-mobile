import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../Context/ThemeContext';
import { spacing } from '../Utils/theme';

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
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          shadowColor: theme.shadow,
        },
      ]}
    >
      {TABS.map((tab) => {
        if (tab.center) {
          return (
            <TouchableOpacity
              key={tab.route}
              activeOpacity={0.85}
              style={styles.item}
              onPress={() => onNavigate(tab.route)}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
            >
              <View
                style={[
                  styles.centerButton,
                  { backgroundColor: theme.primary, shadowColor: theme.primary },
                ]}
              >
                <Icon name={tab.icon} size={26} color={theme.primaryText} />
              </View>
            </TouchableOpacity>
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
                size={20}
                color={color}
              />
            </View>
            <Text style={[styles.label, { color }]} numberOfLines={1}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 6,
    paddingBottom: 8,
    paddingHorizontal: spacing.xs,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: -4 },
    elevation: 14,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  iconWrap: {
    width: 42,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 10, fontWeight: '700', marginTop: 3 },
  centerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -2,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});

export default BottomNav;
