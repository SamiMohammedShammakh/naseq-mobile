import { Pressable, StyleSheet, ActivityIndicator, type ViewStyle } from 'react-native';
import { AppText } from './AppText';
import { colors, fonts, radius } from '../theme';

interface Props { title: string; onPress?: () => void; variant?: 'primary' | 'ghost'; disabled?: boolean; loading?: boolean; style?: ViewStyle; accessibilityHint?: string }
export function Button({ title, onPress, variant = 'primary', disabled, loading, style, accessibilityHint }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.base, primary ? styles.primary : styles.ghost, (disabled || loading) && styles.disabled, pressed && styles.pressed, style]}
    >
      {loading ? <ActivityIndicator color={primary ? colors.ivory : colors.ink} /> : <AppText style={[styles.text, { color: primary ? colors.ivory : colors.ink }]}>{title}</AppText>}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  base: { minHeight: 50, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  primary: { backgroundColor: colors.charcoal },
  ghost: { borderWidth: 1.5, borderColor: colors.charcoal, backgroundColor: 'transparent' },
  disabled: { opacity: 0.4 },
  pressed: { transform: [{ scale: 0.98 }] },
  text: { fontFamily: fonts.headBold, fontSize: 16 },
});
