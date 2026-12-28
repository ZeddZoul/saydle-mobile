import { Text, useWindowDimensions } from "react-native";
import DisplayText from "./DisplayText.jsx";
import { lineSize } from "../theme/lineSize.js";

/**
 * A line set to fill its bubble, lighting up word by word as it is said.
 *
 * `progress` runs 0 to 1. Left out, the whole line is lit: a voice that cannot
 * report where it has got to should show the sentence, not a greyed-out one.
 *
 * `inset` is everything between the text and the edges of the screen.
 */
const SpokenLine = ({
  text = "",
  color,
  progress = null,
  inset = 84,
  max = 47,
  style,
  ...rest
}) => {
  const { width } = useWindowDimensions();
  // Sized for a 390pt phone: a smaller one gets proportionally smaller type.
  const size = lineSize(text, width - inset, max * Math.min(1, width / 390));
  const base = [{ color, letterSpacing: -0.6, ...size }, style];

  if (progress === null) {
    return (
      <DisplayText style={base} maxFontSizeMultiplier={1.15} {...rest}>
        {text}
      </DisplayText>
    );
  }

  const spoken = progress * text.length;
  let at = 0;

  return (
    <DisplayText
      style={base}
      maxFontSizeMultiplier={1.15}
      accessible
      accessibilityLabel={text}
      {...rest}
    >
      {text.split(/(\s+)/).map((part, i) => {
        const start = at;
        at += part.length;
        // Alpha on the theme's own colour, so it dims correctly on every bubble.
        return (
          <Text key={i} style={{ color: start < spoken ? color : `${color}66` }}>
            {part}
          </Text>
        );
      })}
    </DisplayText>
  );
};

export default SpokenLine;
