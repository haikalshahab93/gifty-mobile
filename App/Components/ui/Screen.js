import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useTheme } from '../../Context/ThemeContext';
import { spacing } from '../../Utils/theme';

const Aurora = ({ theme }) => {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 4200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 4200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const breathe = {
    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1] }),
  };

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, breathe]}>
      <View style={[styles.blob, styles.blobOne, { backgroundColor: theme.glowA }]} />
      <View style={[styles.blob, styles.blobTwo, { backgroundColor: theme.glowB }]} />
    </Animated.View>
  );
};

const Screen = ({
  children,
  scroll = false,
  padded = true,
  style,
  contentStyle,
  keyboardShouldPersistTaps = 'handled',
}) => {
  const { theme } = useTheme();
  const appear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(appear, {
      toValue: 1,
      duration: 340,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [appear]);

  const motion = {
    opacity: appear,
    transform: [
      {
        translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }),
      },
    ],
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }, style]}>
      <Aurora theme={theme} />
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.grow}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        >
          <Animated.View
            style={[styles.grow, padded && styles.padded, contentStyle, motion]}
          >
            {children}
          </Animated.View>
        </ScrollView>
      ) : (
        <Animated.View
          style={[styles.flex, padded && styles.padded, contentStyle, motion]}
        >
          {children}
        </Animated.View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grow: { flexGrow: 1 },
  padded: { padding: spacing.lg },
  blob: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    opacity: 0.16,
  },
  blobOne: { top: -160, right: -120 },
  blobTwo: { bottom: -180, left: -140, opacity: 0.12 },
});

export default Screen;
