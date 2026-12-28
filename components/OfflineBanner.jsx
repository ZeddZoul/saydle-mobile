import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "../contexts/ThemeContext.jsx";
import { useT } from "../lib/i18n.js";
import { radius, spacing } from "../theme/tokens.js";

/**
 * Shown when the last sync failed but cached content is still on screen.
 *
 * Deliberately reassuring rather than alarming: offline is a supported state
 * here, not an error, and the affirmation below it is perfectly real.
 */
const OfflineBanner = ({ visible }) => {
  const { t } = useT();
  const { theme } = useAppTheme();
  if (!visible) return null;

  return (
    <View
      style={[styles.banner, { backgroundColor: theme.bubbleAlt }]}
      accessibilityRole="alert"
    >
      <Text style={[styles.text, { color: theme.ink }]}>{t("offline.banner")}</Text>
    </View>
  );
};

export default OfflineBanner;

const styles = StyleSheet.create({
  banner: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: "center",
  },
  text: {
    fontSize: 13,
    fontWeight: "600",
  },
});
