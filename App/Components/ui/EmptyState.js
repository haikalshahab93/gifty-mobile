import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../Context/ThemeContext';
import { spacing } from '../../Utils/theme';

const EmptyState = ({ icon = 'sparkles-outline', title, message, action, style }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.wrap, style]}>
      <View style={[styles.iconWrap, { backgroundColor: theme.primarySoft }]}>
        <Icon name={icon} size={30} color={theme.primary} />
      </View>
      {title ? <Text style={[styles.title, { color: theme.text }]}>{title}</Text> : null}
      {message ? (
        <Text style={[styles.message, { color: theme.subtitle }]}>{message}</Text>
      ) : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  message: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: spacing.xs,
    lineHeight: 19,
    maxWidth: 280,
  },
  action: { marginTop: spacing.lg },
});

export default EmptyState;
