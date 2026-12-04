import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../Context/ThemeContext';

const Logo = ({ size = 44, showText = true }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.mark,
          {
            width: size,
            height: size,
            borderRadius: size / 3,
            backgroundColor: theme.primary,
            shadowColor: theme.primary,
          },
        ]}
      >
        <Icon name="gift" size={size * 0.5} color={theme.primaryText} />
      </View>
      {showText ? (
        <Text style={[styles.word, { color: theme.text, fontSize: size * 0.56 }]}>Gifty</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  word: {
    marginLeft: 10,
    fontWeight: '800',
    letterSpacing: -1,
  },
});

export default Logo;
