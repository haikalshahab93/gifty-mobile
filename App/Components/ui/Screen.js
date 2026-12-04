import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '../../Context/ThemeContext';
import { spacing } from '../../Utils/theme';

const Aurora = ({ theme }) => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <View style={[styles.blob, styles.blobOne, { backgroundColor: theme.glowA }]} />
    <View style={[styles.blob, styles.blobTwo, { backgroundColor: theme.glowB }]} />
  </View>
);

const Screen = ({
  children,
  scroll = false,
  padded = true,
  style,
  contentStyle,
  keyboardShouldPersistTaps = 'handled',
}) => {
  const { theme } = useTheme();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }, style]}>
      <Aurora theme={theme} />
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.grow,
            padded && styles.padded,
            contentStyle,
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, padded && styles.padded, contentStyle]}>{children}</View>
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
