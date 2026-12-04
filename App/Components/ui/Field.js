import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../Context/ThemeContext';
import { radius, spacing } from '../../Utils/theme';

const Field = ({
  label,
  icon,
  error,
  secure = false,
  multiline = false,
  style,
  inputStyle,
  ...rest
}) => {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={[styles.label, { color: theme.subtitle }]}>{label}</Text> : null}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: theme.inputBg,
            borderColor: error ? theme.danger : focused ? theme.primary : theme.border,
          },
          multiline && styles.multilineWrap,
        ]}
      >
        {icon ? (
          <Icon
            name={icon}
            size={18}
            color={focused ? theme.primary : theme.muted}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          {...rest}
          secureTextEntry={secure}
          multiline={multiline}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={theme.muted}
          style={[
            styles.input,
            { color: theme.text },
            multiline && styles.multiline,
            inputStyle,
          ]}
        />
      </View>
      {error ? <Text style={[styles.error, { color: theme.danger }]}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: spacing.xs,
    letterSpacing: 0.2,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    minHeight: 52,
  },
  multilineWrap: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  icon: { marginRight: spacing.xs },
  input: { flex: 1, fontSize: 15, paddingVertical: 10 },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
  error: { fontSize: 12, marginTop: spacing.xxs },
});

export default Field;
