import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppTheme } from "../contexts/ThemeContext.jsx";
import { radius, spacing, type } from "../theme/tokens.js";

/**
 * Label + input + inline error, with an optional leading icon and a focus state
 * (the border takes the button colour). A password field grows a show/hide toggle.
 *
 * `error` takes the message the API returned for this field, so server-side
 * validation surfaces in the same place as anything checked locally.
 *
 * Painted from the theme throughout. It used to be white everywhere, which on
 * Dusk and Midnight put two glaring boxes on a dark page.
 */
const FormField = ({ label, error, icon, secureTextEntry, style, ...inputProps }) => {
  const { theme } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(Boolean(secureTextEntry));

  return (
    <View style={styles.group}>
      <Text style={[styles.label, { color: theme.sub }]}>{label}</Text>

      <View
        style={[
          styles.field,
          { backgroundColor: theme.card },
          focused && { borderColor: theme.button },
          error && { borderColor: theme.danger },
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={focused ? theme.ink : theme.sub}
            style={styles.icon}
          />
        ) : null}

        <TextInput
          style={[styles.input, { color: theme.ink }, style]}
          placeholderTextColor={theme.sub}
          accessibilityLabel={label}
          accessibilityInvalid={Boolean(error)}
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...inputProps}
        />

        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={18}
              color={theme.sub}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Text style={[styles.error, { color: theme.danger }]} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
};

export default FormField;

const styles = StyleSheet.create({
  group: {
    marginBottom: spacing.lg,
  },
  label: {
    ...type.label,
    marginBottom: spacing.sm,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: "transparent",
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: spacing.md,
  },
  error: {
    marginTop: spacing.xs,
    fontSize: 12,
  },
});
