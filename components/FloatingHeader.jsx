import { StyleSheet, Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView, initialWindowMetrics } from "react-native-safe-area-context";
import DisplayText from "./DisplayText.jsx";
import { useAppTheme } from "../contexts/ThemeContext.jsx";
import { useT } from "../lib/i18n.js";
import { spacing, type } from "../theme/tokens.js";

/**
 * A title and a way back, for the screens that are not Today.
 *
 * The navigator used to draw both. Now that it draws nothing, every screen
 * reached from the floating controls would otherwise be a dead end with no
 * label — which is a worse failure than the header bar ever was.
 *
 * Same language as FloatingChrome: a bare icon on the page rather than a bar
 * carved out of it.
 */
/**
 * How much room the header needs above scrolling content.
 *
 * Exported rather than repeated: the header overlays rather than occupies, so
 * every screen under it has to reserve the same space, and four copies of a
 * magic number drift apart the first time the button size changes. It is the
 * status-bar inset plus the button and its padding.
 *
 * Measured rather than assumed. A flat 116 was right for a notch, and left
 * content touching the header on phones with a Dynamic Island, whose inset is
 * around 60. A constant is enough because the app only runs in portrait.
 */
export const STATUS_BAR_INSET = initialWindowMetrics?.insets?.top ?? 0;
export const FLOATING_HEADER_INSET = Math.max(116, STATUS_BAR_INSET + 76);

const BUTTON = 44;

const FloatingHeader = ({ title, onBack, trailing = null }) => {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useT();

  const back = () => {
    if (onBack) return onBack();
    // `canGoBack` matters: these screens are also reachable directly, and
    // `back()` on an empty stack does nothing at all — a button that silently
    // fails is worse than one that always lands somewhere sensible.
    if (router.canGoBack()) router.back();
    else router.replace("/dashboard");
  };

  return (
    <SafeAreaView style={styles.wrap} pointerEvents="box-none" edges={["top"]}>
      <View style={styles.row} pointerEvents="box-none">
        <Pressable
          onPress={back}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          hitSlop={12}
          testID="floating-back"
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Ionicons name="chevron-back" size={26} color={theme.ink} />
        </Pressable>

        {title ? (
          <DisplayText weight="bold" style={[styles.title, { color: theme.ink }]}>
            {title}
          </DisplayText>
        ) : null}

        {/* The right side either carries a real control or reserves the back
            button's width, so the title stays optically centred either way. */}
        {trailing ?? <View style={styles.spacer} pointerEvents="none" />}
      </View>
    </SafeAreaView>
  );
};

export default FloatingHeader;

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: spacing.lg,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacing.md,
  },
  button: {
    width: BUTTON,
    height: BUTTON,
    alignItems: "center",
    justifyContent: "center",
  },
  spacer: { width: BUTTON, height: BUTTON },
  title: { ...type.sectionTitle, fontSize: 20 },
  pressed: { opacity: 0.7 },
});
