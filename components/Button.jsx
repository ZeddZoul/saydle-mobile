import { useRef } from "react";
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { radius, spacing } from "../theme/tokens.js";
import { useAppTheme } from "../contexts/ThemeContext.jsx";

/**
 * A flat pill in one of three weights.
 *
 *   primary    the one thing to do here
 *   accent     its equal, side by side — takes the bubble's colour
 *   secondary  the other way out
 *
 * Presses spring the button down a touch and fire a light haptic — the small
 * tactile cues that separate a designed app from a wired-up form. Disables
 * itself while `loading` so a double tap can't submit twice.
 */
const Button = ({
  title,
  onPress,
  variant = "primary",
  icon,
  loading = false,
  disabled = false,
  style,
  // Passed through so callers can attach a testID or an explicit
  // accessibilityLabel without wrapping the button in another view.
  ...rest
}) => {
  const { theme } = useAppTheme();
  const isDisabled = disabled || loading;
  const scale = useRef(new Animated.Value(1)).current;

  const spring = (to) =>
    Animated.spring(scale, {
      toValue: to,
      useNativeDriver: true,
      speed: 40,
      bounciness: 6,
    }).start();

  const handlePress = (event) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress?.(event);
  };

  const { fill, ink } = {
    primary: { fill: theme.button, ink: theme.onButton },
    accent: { fill: theme.bubble, ink: theme.onBubble },
    secondary: { fill: theme.surfaceStrong, ink: theme.ink },
  }[variant];

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={handlePress}
        onPressIn={() => !isDisabled && spring(0.97)}
        onPressOut={() => spring(1)}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        {...rest}
      >
        <View style={[styles.base, { backgroundColor: fill }, isDisabled && styles.disabled]}>
          {loading ? (
            <ActivityIndicator color={ink} />
          ) : (
            <>
              {icon ? <Ionicons name={icon} size={18} color={ink} /> : null}
              <Text style={[styles.label, { color: ink }]}>{title}</Text>
            </>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
};

export default Button;

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    flexShrink: 1,
  },
});
