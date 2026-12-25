import { StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAppTheme } from "../contexts/ThemeContext.jsx";

/**
 * The standard page surface: the active theme's page colour, edge to edge.
 *
 * Nothing is drawn on it. The speech bubble is the picture on every screen that
 * has one, and it only reads as a shape against a flat page.
 *
 * Pass `colors` to override (previews, swatches). It is still a gradient
 * underneath so that an override can be one.
 */
const GradientBackground = ({ colors, style, children, ...props }) => {
  const { theme } = useAppTheme();

  return (
    <LinearGradient colors={colors ?? theme.gradient} style={[styles.fill, style]} {...props}>
      {children}
    </LinearGradient>
  );
};

export default GradientBackground;

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
});
