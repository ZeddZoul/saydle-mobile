import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useAppTheme } from "../contexts/ThemeContext.jsx";

/**
 * Saydle's mark, at any size: the speech bubble a line is said in.
 *
 * It is on the icon, the welcome screen, Today, Practice and every shared card,
 * which is what makes them look like one product. Keep it to a single flat
 * colour with no shadow or outline — it has to survive at 29 points.
 *
 * The tail hangs below the box, so leave `TAIL_HEIGHT` of room under it.
 */
export const TAIL_HEIGHT = 44;

const SpeechBubble = ({ color, radius = 44, tailScale = 1, style, children, ...rest }) => {
  const { theme } = useAppTheme();
  const fill = color ?? theme.bubble;
  const height = (TAIL_HEIGHT + 4) * tailScale;

  return (
    <View style={[{ backgroundColor: fill, borderRadius: radius }, style]} {...rest}>
      {children}
      <Svg
        width={68 * tailScale}
        height={height}
        viewBox="0 0 68 48"
        // Tucked 4 points up, under the curve of the corner it grows out of.
        style={[styles.tail, { left: radius * 0.7, bottom: -height + 4 * tailScale }]}
        pointerEvents="none"
      >
        <Path d="M0 0V40Q0 51 8 45L66 3V0Z" fill={fill} />
      </Svg>
    </View>
  );
};

export default SpeechBubble;

const styles = StyleSheet.create({
  tail: { position: "absolute" },
});
