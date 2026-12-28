import { forwardRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import DisplayText from "./DisplayText.jsx";
import SpeechBubble, { TAIL_HEIGHT } from "./SpeechBubble.jsx";
import { formatFriendlyDate } from "../lib/dates.js";
import { lineSize } from "../theme/lineSize.js";
import { radius } from "../theme/tokens.js";

/** Square for a feed, tall for a story. Both are what people actually post to. */
export const RATIOS = {
  square: { key: "square", ratio: 1 },
  story: { key: "story", ratio: 9 / 16 },
};

/**
 * The image people share.
 *
 * The same bubble as the app and the icon, on the theme's page colour. This is
 * where most people meet Saydle first, and someone who installs it afterwards
 * should recognise what they opened.
 *
 * A forwardRef because react-native-view-shot captures by ref: this renders as
 * an ordinary view and is photographed as-is, so what the reader previews is
 * exactly what gets sent.
 */
const ShareCard = forwardRef(
  ({ text, date, theme, ratio = RATIOS.square, width = 320, testID = "share-card" }, ref) => {
    const height = Math.round(width / ratio.ratio);
    const isStory = ratio.key === "story";

    const pad = width * 0.075;
    const tail = width / 480;

    return (
      <View ref={ref} collapsable={false} style={{ width, height }} testID={testID}>
        <View
          style={[
            styles.fill,
            { backgroundColor: theme.gradient[0], padding: pad, borderRadius: radius.xl },
          ]}
        >
          <DisplayText
            weight="bold"
            style={[styles.wordmark, { color: theme.ink, fontSize: width * 0.082 }]}
          >
            Saydle
          </DisplayText>

          <SpeechBubble
            radius={width * 0.1}
            tailScale={tail}
            color={theme.bubble}
            style={[
              styles.bubble,
              isStory ? { minHeight: height * 0.46 } : styles.fill,
              { padding: width * 0.075, marginBottom: TAIL_HEIGHT * tail },
            ]}
          >
            <DisplayText
              style={[
                { color: theme.onBubble, letterSpacing: -0.4 },
                lineSize(
                  text,
                  width - pad * 2 - width * 0.15,
                  width * (isStory ? 0.145 : 0.13),
                ),
              ]}
            >
              {text}
            </DisplayText>
          </SpeechBubble>

          {/* Only a line that belongs to a day carries one. The feed shares
              library lines, which are not "your Tuesday" — they are just a
              sentence, and dating them would be a claim about when they were
              for. */}
          <Text style={[styles.date, { color: theme.ink, fontSize: width * 0.034 }]}>
            {date ? formatFriendlyDate(date) : " "}
          </Text>
        </View>
      </View>
    );
  },
);

ShareCard.displayName = "ShareCard";

export default ShareCard;

const styles = StyleSheet.create({
  fill: { flex: 1 },
  wordmark: { textAlign: "center", letterSpacing: -0.4, marginBottom: "4%" },
  // `auto` above and below centres it on a story, where the bubble is shorter
  // than the frame. On a square it fills, and there is nothing left to share.
  bubble: { justifyContent: "center", marginTop: "auto" },
  date: { opacity: 0.45, textAlign: "right", marginTop: "auto" },
});
