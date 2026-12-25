import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import ScroolScreen from '../Screen/ScroolScreen';
import ProfileScreen from '../Screen/ProfileScreen';
import HistoryScreen from '../Screen/HistoryScreen';
import SignIn from '../Screen/SignIn';
import SignUp from '../Screen/SignUp';
import SetupProfileScreen from '../Screen/SetupProfileScreen';
import PaymentScreen from '../Screen/PaymentScreen';
import CreateWishlistScreen from '../Screen/CreateWishlistScreen';
import WishlistItemScreen from '../Screen/WishlistItemScreen';
import { useAuth } from '../Context/AuthContext';
import { useTheme } from '../Context/ThemeContext';
import CreateItemWishlistScreen from '../Screen/CreateItemWishlistScreen';
import WishlistScreen from '../Screen/ButtonWishlist';
import JoinWishlistScreen from '../Screen/JoinWishlistScreen';
import StatsScreen from '../Screen/StatsScreen';
import SearchScreen from '../Screen/SearchScreen';
import CollaboratorScreen from '../Screen/CollaboratorScreen';
import ExploreScreen from '../Screen/ExploreScreen';
import Logo from '../Components/ui/Logo';
import BottomNav from '../Components/BottomNav';
import { spacing } from '../Utils/theme';

const Stack = createStackNavigator();
const TAB_ROUTES = ['Profile', 'Search', 'Button-Wishlist', 'Explore', 'History'];
const AUTH_ROUTES = ['SignIn', 'Scrool', 'SignUp', 'SetupProfile'];

const MainNavigator = () => {
  const { user, isLoggedIn, isLoading } = useAuth();
  const { theme, isDark } = useTheme();
  const navigationRef = useRef(createNavigationContainerRef()).current;
  const [activeTab, setActiveTab] = useState('Profile');
  const [currentRoute, setCurrentRoute] = useState('Profile');

  const syncNavState = useCallback(() => {
    if (!navigationRef.isReady()) return;
    const route = navigationRef.getCurrentRoute();
    setCurrentRoute(route ? route.name : 'Profile');
    const state = navigationRef.getRootState();
    const routes = (state && state.routes) || [];
    for (let i = routes.length - 1; i >= 0; i -= 1) {
      if (TAB_ROUTES.includes(routes[i].name)) {
        setActiveTab(routes[i].name);
        break;
      }
    }
  }, [navigationRef]);

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: theme.background,
      card: theme.background,
      text: theme.text,
      border: theme.border,
      primary: theme.primary,
      notification: theme.primary,
    },
  };

  if (isLoading) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.background }]}>
        <Logo size={56} />
        <ActivityIndicator
          size="small"
          color={theme.primary}
          style={styles.loadingSpinner}
        />
        <Text style={[styles.loadingText, { color: theme.subtitle }]}>
          Menyiapkan Gifty...
        </Text>
      </View>
    );
  }

  const headerOptions = {
    headerStyle: {
      backgroundColor: theme.background,
      elevation: 0,
      shadowOpacity: 0,
      borderBottomWidth: 0,
    },
    headerTintColor: theme.text,
    headerTitleStyle: { fontWeight: '700', color: theme.text },
    headerBackTitle: ' ',
    headerShown: true,
  };

  const showBottomNav =
    isLoggedIn &&
    user &&
    user.hasSetUsername &&
    user.hasSetPayment &&
    !AUTH_ROUTES.includes(currentRoute);

  return (
    <NavigationContainer
      theme={navTheme}
      ref={navigationRef}
      onReady={syncNavState}
      onStateChange={syncNavState}
    >
      <View style={[styles.root, { backgroundColor: theme.background }]}>
      <Stack.Navigator screenOptions={headerOptions}>
        {isLoggedIn && user.hasSetUsername && user.hasSetPayment ? (
          <>
            <Stack.Screen
              options={{ headerShown: false }}
              name="Profile"
              component={ProfileScreen}
            />
            <Stack.Screen
              options={{ headerShown: false }}
              name="SetupProfile"
              component={SetupProfileScreen}
            />
            <Stack.Screen
              options={{ title: 'Riwayat' }}
              name="History"
              component={HistoryScreen}
            />
            <Stack.Screen
              options={{ title: 'Pilih Tipe Wishlist' }}
              name="Button-Wishlist"
              component={WishlistScreen}
            />
            <Stack.Screen
              options={{ title: 'Buat Wishlist' }}
              name="Create-Wishlist"
              component={CreateWishlistScreen}
            />
            <Stack.Screen
              options={{ title: 'Wishlist' }}
              name="Wishlist-Item"
              component={WishlistItemScreen}
            />
            <Stack.Screen
              options={{ title: 'Tambah Item' }}
              name="CreateItem-Wishlist"
              component={CreateItemWishlistScreen}
            />
            <Stack.Screen
              options={{ title: 'Gabung Wishlist' }}
              name="Join-Wishlist"
              component={JoinWishlistScreen}
            />
            <Stack.Screen
              options={{ title: 'Statistik' }}
              name="Stats"
              component={StatsScreen}
            />
            <Stack.Screen
              options={{ title: 'Cari Hadiah' }}
              name="Search"
              component={SearchScreen}
            />
            <Stack.Screen
              options={{ title: 'Kolaborator' }}
              name="Collaborators"
              component={CollaboratorScreen}
            />
            <Stack.Screen
              options={{ title: 'Wishlist Publik' }}
              name="Explore"
              component={ExploreScreen}
            />
            <Stack.Screen
              options={{ title: 'Info Pembayaran' }}
              name="SetupPayment"
              component={PaymentScreen}
            />
          </>
        ) : isLoggedIn && user.hasSetUsername ? (
          <>
            <Stack.Screen
              options={{ headerShown: false }}
              name="SetupPayment"
              component={PaymentScreen}
            />
          </>
        ) : isLoggedIn ? (
          <>
            <Stack.Screen
              options={{ headerShown: false }}
              name="SetupProfile"
              component={SetupProfileScreen}
            />
            <Stack.Screen
              options={{ headerShown: false }}
              name="SetupPayment"
              component={PaymentScreen}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              options={{ headerShown: false }}
              name="SignIn"
              component={SignIn}
            />
            <Stack.Screen
              options={{ headerShown: false }}
              name="Scrool"
              component={ScroolScreen}
            />
            <Stack.Screen
              options={{ headerShown: false }}
              name="SignUp"
              component={SignUp}
            />
          </>
        )}
      </Stack.Navigator>
      {showBottomNav ? (
        <BottomNav
          active={activeTab}
          onNavigate={(name) => {
            if (navigationRef.isReady()) navigationRef.navigate(name);
          }}
        />
      ) : null}
      </View>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingSpinner: { marginTop: spacing.lg },
  loadingText: { marginTop: spacing.xs, fontSize: 13 },
});

export default MainNavigator;
