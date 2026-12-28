import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import DisplayText from "./DisplayText.jsx";
import SpeechBubble from "./SpeechBubble.jsx";
import { THEMES } from "../theme/themes.js";
import { radius, spacing } from "../theme/tokens.js";
import { useAppTheme } from "../contexts/ThemeContext.jsx";

/**
 * A grid of theme swatches, each a miniature of the real thing: the page, the
 * bubble, and type in the bubble's own colour — so the choice is made on what an affirmation will actually look
 * like, not on an abstract colour chip.
 */
const ThemePicker = ({ value, onChange, disabled = false }) => {
  const { theme: active } = useAppTheme();

  return (
    <View style={styles.grid}>
      {THEMES.map((theme) => {
        const selected = theme.slug === value;

        return (
          <Pressable
            key={theme.slug}
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onChange(theme.slug);
            }}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityState={{ selected, disabled }}
            accessibilityLabel={theme.name}
            style={styles.cell}
          >
            <View
              style={[
                styles.swatch,
                { backgroundColor: theme.gradient[0] },
                selected && { borderColor: active.ink },
              ]}
            >
              <SpeechBubble
                color={theme.bubble}
                radius={13}
                tailScale={0.24}
                style={styles.bubble}
              >
                <DisplayText weight="bold" style={[styles.preview, { color: theme.onBubble }]}>
                  Saydle
                </DisplayText>
              </SpeechBubble>

              {selected ? (
                <View style={[styles.check, { backgroundColor: active.ink }]}>
                  <Ionicons name="checkmark" size={13} color={active.gradient[0]} />
                </View>
              ) : null}
            </View>

            <DisplayText style={[styles.name, { color: active.ink }]}>{theme.name}</DisplayText>
          </Pressable>
        );
      })}
    </View>
  );
};

export default ThemePicker;

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.md,
  },
  cell: {
    // Three across, accounting for the gaps between them.
    width: "30%",
    alignItems: "center",
    gap: spacing.sm,
  },
  swatch: {
    width: "100%",
    aspectRatio: 0.86,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderColor: "transparent",
  },
  bubble: {
    width: "76%",
    height: "50%",
    marginBottom: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  preview: {
    fontSize: 16,
    letterSpacing: -0.3,
  },
  check: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontSize: 14,
  },
});
