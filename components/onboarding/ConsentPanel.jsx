import { Linking, StyleSheet, Text, View } from "react-native";
import { PRIVACY_URL } from "../../lib/config.js";
import { colors, radius, spacing } from "../../theme/tokens.js";
import { useT } from "../../lib/i18n.js";

/**
 * What is sent, and to whom, before anyone is asked anything personal.
 *
 * Guideline 5.1.2(i) wants two things: that sharing personal data with
 * third-party AI is clearly disclosed, and that permission comes first. So the
 * sensitive answers are named, and agreeing is a button of its own. There is no
 * way past it without agreeing; the choice can be withdrawn in Profile. The companies themselves are named in
 * the privacy policy linked here, not on the screen.
 */
const ConsentPanel = () => {
  const { t } = useT();

  return (
    <View style={styles.panel}>
      {["writing", "voice"].map((key) => (
        <View key={key} style={styles.item}>
          <Text style={styles.name}>{t(`consent.${key}.name`)}</Text>
          <Text style={styles.body}>{t(`consent.${key}.body`)}</Text>
        </View>
      ))}

      <Text style={styles.body}>{t("consent.control")}</Text>

      <Text
        style={styles.link}
        accessibilityRole="link"
        onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})}
      >
        {t("legal.privacy")}
      </Text>
    </View>
  );
};

export default ConsentPanel;

const styles = StyleSheet.create({
  panel: {
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: "rgba(255,255,255,0.42)",
  },
  item: { gap: spacing.xs },
  name: { fontSize: 16, fontWeight: "700", color: colors.ink },
  body: { fontSize: 15, lineHeight: 22, color: colors.ink },
  link: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
    color: colors.mauveDeep,
    textDecorationLine: "underline",
  },
});
