import { StyleSheet, View } from "react-native";
import { useAppTheme } from "../contexts/ThemeContext.jsx";

/**
 * Practice progress, drawn as a voice.
 *
 * One bar for each time the line is said, filling left to right. The heights
 * are fixed rather than measured from a microphone — this counts, and drawing
 * it as if it were listening would be a small lie.
 */
const HEIGHTS = [22, 38, 30, 52, 34, 44, 24];

const PracticeWave = ({ target = 7, count = 0 }) => {
  const { theme } = useAppTheme();

  return (
    <View style={styles.row} pointerEvents="none">
      {Array.from({ length: target }).map((_, i) => {
        const filled = i < count;
        return (
          <View
            key={i}
            style={[
              styles.bar,
              {
                height: HEIGHTS[i % HEIGHTS.length],
                backgroundColor: filled ? theme.ink : theme.border,
                opacity: filled ? 1 : 0.6,
              },
            ]}
            testID={filled ? "practice-dot-filled" : "practice-dot"}
          />
        );
      })}
    </View>
  );
};

export default PracticeWave;

const styles = StyleSheet.create({
  row: { height: 54, flexDirection: "row", alignItems: "center", gap: 10 },
  bar: { width: 9, borderRadius: 5 },
});
