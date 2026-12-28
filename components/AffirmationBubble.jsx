import { StyleSheet, View } from "react-native";
import SpeechBubble from "./SpeechBubble.jsx";
import SpokenLine from "./SpokenLine.jsx";
import { useAppTheme } from "../contexts/ThemeContext.jsx";
import { spacing } from "../theme/tokens.js";

/**
 * One line in its bubble, with what you can do to it along the bottom.
 *
 * Shared by Today and the full-screen stream, so a line looks the same wherever
 * it is met. The bubble keeps one height whatever it holds: a shape that jumped
 * about from swipe to swipe would be the thing you noticed instead of the words.
 */
const AffirmationBubble = ({ text, header = null, leading = null, children }) => {
  const { theme } = useAppTheme();

  return (
    <SpeechBubble style={styles.bubble}>
      <View>
        {header}
        <SpokenLine text={text} color={theme.onBubble} accessibilityRole="text" />
      </View>

      <View style={styles.actions}>
        <View style={styles.group}>{leading}</View>
        <View style={styles.group}>{children}</View>
      </View>
    </SpeechBubble>
  );
};

export default AffirmationBubble;

const styles = StyleSheet.create({
  bubble: {
    flex: 1,
    maxHeight: 510,
    justifyContent: "space-between",
    gap: spacing.md,
    paddingTop: spacing.xxl,
    paddingHorizontal: 26,
    paddingBottom: spacing.xl,
  },
  actions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  group: { flexDirection: "row", alignItems: "center", gap: spacing.xl, minHeight: 28 },
});
