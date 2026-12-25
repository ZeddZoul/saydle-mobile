import { StyleSheet, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DisplayText from "./DisplayText.jsx";
import { useAppTheme } from "../contexts/ThemeContext.jsx";
import { useT } from "../lib/i18n.js";
import { spacing } from "../theme/tokens.js";

/** What the two rows occupy, for the page that has to sit between them. */
export const CHROME_TOP = 68;
export const CHROME_BOTTOM = 76;

/**
 * Today's controls: the name at the top, three places to go at the bottom.
 *
 * They float over the feed rather than framing it, so a swipe that starts
 * anywhere still turns the page. Bare icons, no pills: the bubble is the only
 * shape on this screen, and anything outlined next to it competes.
 */
const Item = ({ icon, label, onPress, testID, theme }) => (
  <Pressable
    onPress={() => {
      Haptics.selectionAsync().catch(() => {});
      onPress?.();
    }}
    accessibilityRole="button"
    accessibilityLabel={label}
    testID={testID}
    style={({ pressed }) => [styles.item, pressed && styles.pressed]}
  >
    <Ionicons name={icon} size={24} color={theme.ink} />
    <Text
      style={[styles.itemText, { color: theme.ink }]}
      numberOfLines={1}
      maxFontSizeMultiplier={1.3}
    >
      {label}
    </Text>
  </Pressable>
);

const FloatingChrome = ({ onProfile, onFavorites, onPractice, onThemes }) => {
  const { t } = useT();
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    /**
     * A plain View with the insets applied by hand, NOT a SafeAreaView.
     *
     * `pointerEvents` is the load-bearing prop here: this overlay covers the
     * whole screen, so anything it swallows is a gesture the affirmation
     * underneath never receives. SafeAreaView does not reliably forward
     * `pointerEvents` to its native view, and when it does not, the result is a
     * screen that renders perfectly and cannot be scrolled at all — which is
     * exactly what happened. `useSafeAreaInsets` gives the same spacing with no
     * wrapper to lose the prop.
     */
    <View
      style={[styles.overlay, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
      pointerEvents="box-none"
    >
      <View style={styles.top} pointerEvents="box-none">
        <Pressable
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            onProfile?.();
          }}
          accessibilityRole="button"
          accessibilityLabel={t("tabs.profile")}
          testID="chrome-profile"
          style={({ pressed }) => [styles.corner, pressed && styles.pressed]}
        >
          <Ionicons name="person-outline" size={24} color={theme.ink} />
        </Pressable>

        <DisplayText weight="bold" style={[styles.wordmark, { color: theme.ink }]}>
          Saydle
        </DisplayText>

        {/* Balances the corner button, so the name stays centred. */}
        <View style={styles.corner} pointerEvents="none" />
      </View>

      <View style={styles.bottom} pointerEvents="box-none">
        <Item
          icon="heart-outline"
          label={t("tabs.favorites")}
          onPress={onFavorites}
          testID="chrome-favorites"
          theme={theme}
        />
        <Item
          icon="chatbubble-outline"
          label={t("tabs.practice")}
          onPress={onPractice}
          testID="chrome-practice"
          theme={theme}
        />
        <Item
          icon="contrast-outline"
          label={t("profile.theme")}
          onPress={onThemes}
          testID="chrome-themes"
          theme={theme}
        />
      </View>
    </View>
  );
};

export default FloatingChrome;

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
  },
  top: {
    height: CHROME_TOP,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  corner: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  wordmark: { fontSize: 25, letterSpacing: -0.4 },
  bottom: {
    height: CHROME_BOTTOM,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  item: { width: 104, height: 56, alignItems: "center", justifyContent: "center", gap: 4 },
  itemText: { fontSize: 12, fontWeight: "600" },
  pressed: { opacity: 0.6 },
});
