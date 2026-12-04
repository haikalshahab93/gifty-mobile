import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../Context/ThemeContext';
import { radius, spacing } from '../../Utils/theme';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

const Button = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  compact = false,
  style,
  textStyle,
}) => {
  const { theme } = useTheme();

  const palettes = {
    primary: { bg: theme.primary, fg: theme.primaryText, border: theme.primary },
    secondary: { bg: theme.surfaceAlt, fg: theme.text, border: theme.border },
    ghost: { bg: 'transparent', fg: theme.primary, border: 'transparent' },
    danger: { bg: theme.dangerSoft, fg: theme.danger, border: 'transparent' },
  };
  const palette = palettes[variant] || palettes.primary;
  const isDisabled = disabled || loading;
  const scale = useRef(new Animated.Value(1)).current;

  const pressTo = (toValue) => {
    Animated.spring(scale, {
      toValue,
      speed: 32,
      bounciness: 5,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  return (
    <AnimatedTouchable
      activeOpacity={0.85}
      onPress={isDisabled ? undefined : onPress}
      onPressIn={() => pressTo(0.96)}
      onPressOut={() => pressTo(1)}
      style={[
        styles.base,
        compact && styles.compact,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: isDisabled ? 0.55 : 1,
        },
        variant === 'primary' && {
          shadowColor: theme.primary,
          shadowOpacity: 0.32,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 4,
        },
        { transform: [{ scale }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {icon ? (
            <Icon name={icon} size={18} color={palette.fg} style={styles.icon} />
          ) : null}
          <Text style={[styles.text, { color: palette.fg }, textStyle]}>{title}</Text>
        </View>
      )}
    </AnimatedTouchable>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  compact: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginRight: spacing.xs },
  text: { fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
});

export default Button;
