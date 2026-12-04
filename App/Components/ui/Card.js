import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../Context/ThemeContext';
import { radius, shadows, spacing } from '../../Utils/theme';

const Card = ({ children, style, padded = true }) => {
  const { theme } = useTheme();
  const shadow = shadows(theme).card;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          shadowColor: shadow.shadowColor,
          shadowOpacity: shadow.shadowOpacity,
          shadowRadius: shadow.shadowRadius,
          shadowOffset: shadow.shadowOffset,
          elevation: shadow.elevation,
        },
        padded && styles.padded,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  padded: { padding: spacing.lg },
});

export default Card;
