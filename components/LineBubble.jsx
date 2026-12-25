import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DisplayText from "./DisplayText.jsx";
import { useAppTheme } from "../contexts/ThemeContext.jsx";
import { spacing } from "../theme/tokens.js";

/**
 * A kept line, as one turn in a conversation.
 *
 * Colour and side both follow the position in the list, so a shelf of lines
 * reads as voices rather than as rows. Only the corner is squared off, not a
 * full tail: eight tails down a screen is a pattern, not a mark.
 */
const LineBubble = ({ text, index = 0, icon, onPress, accessibilityLabel, testID }) => {
  const { theme } = useAppTheme();
  const color = [theme.bubble, theme.bubbleAlt, theme.card][index % 3];
  const right = index % 2 === 1;

  return (
    <View
      style={[styles.bubble, { backgroundColor: color }, right ? styles.right : styles.left]}
    >
      <DisplayText style={[styles.text, { color: theme.onBubble }]}>{text}</DisplayText>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        hitSlop={12}
        style={styles.action}
        testID={testID}
      >
        <Ionicons name={icon} size={21} color={theme.onBubble} />
      </Pressable>
    </View>
  );
};

export default LineBubble;

const styles = StyleSheet.create({
  bubble: {
    width: "89%",
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 22,
    paddingLeft: 22,
    paddingRight: spacing.lg,
    borderRadius: 30,
  },
  left: { alignSelf: "flex-start", borderBottomLeftRadius: 6 },
  right: { alignSelf: "flex-end", borderBottomRightRadius: 6 },
  text: { flex: 1, fontSize: 23, lineHeight: 28, letterSpacing: -0.2 },
  action: { padding: spacing.xs },
});
