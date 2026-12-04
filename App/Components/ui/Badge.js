import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../Context/ThemeContext';
import { radius, spacing } from '../../Utils/theme';

const Badge = ({ label, tone = 'primary', icon, style }) => {
  const { theme } = useTheme();

  const tones = {
    primary: { bg: theme.primarySoft, fg: theme.primary },
    accent: { bg: theme.accentSoft, fg: theme.accent },
    warning: { bg: theme.warningSoft, fg: theme.warning },
    danger: { bg: theme.dangerSoft, fg: theme.danger },
    neutral: { bg: theme.chipBg, fg: theme.chipText },
  };
  const palette = tones[tone] || tones.primary;

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }, style]}>
      {icon ? (
        <Icon name={icon} size={12} color={palette.fg} style={styles.icon} />
      ) : null}
      <Text style={[styles.text, { color: palette.fg }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  icon: { marginRight: 4 },
  text: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
});

export default Badge;
