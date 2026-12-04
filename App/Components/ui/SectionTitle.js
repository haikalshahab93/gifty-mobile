import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../Context/ThemeContext';

const SectionTitle = ({ title, subtitle, action, style }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.row, style]}>
      <View style={styles.left}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.subtitle }]}>{subtitle}</Text>
        ) : null}
      </View>
      {action || null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  left: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: 12, marginTop: 2 },
});

export default SectionTitle;
