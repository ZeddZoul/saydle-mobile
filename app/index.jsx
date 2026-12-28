import { ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import GradientBackground from "../components/GradientBackground.jsx";
import DisplayText from "../components/DisplayText.jsx";
import SpeechBubble, { TAIL_HEIGHT } from "../components/SpeechBubble.jsx";
import SpokenLine from "../components/SpokenLine.jsx";
import Button from "../components/Button";
import Spacer from "../components/Spacer";
import { useAppTheme } from "../contexts/ThemeContext.jsx";
import { spacing } from "../theme/tokens.js";
import { useT } from "../lib/i18n.js";

const Home = () => {
  const { t } = useT();
  const router = useRouter();
  const { theme } = useAppTheme();
  const { width } = useWindowDimensions();
  // As wide as the bubble allows, on any phone.
  const wordmark = Math.min(92, (width - 92) / 3.2);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <SpeechBubble radius={48} tailScale={1.15} style={styles.bubble}>
            <DisplayText
              weight="bold"
              style={[styles.wordmark, { color: theme.onBubble, fontSize: wordmark }]}
              maxFontSizeMultiplier={1}
            >
              Saydle
            </DisplayText>
            <SpokenLine
              text={t("landing.tagline")}
              color={theme.onBubble}
              inset={92}
              max={33}
            />
          </SpeechBubble>

          <View style={styles.actions}>
            <Button
              title={t("landing.getStarted")}
              onPress={() => router.push("/onboarding")}
            />
            <Spacer height={spacing.md} />
            <Button
              title={t("landing.haveAccount")}
              variant="secondary"
              onPress={() => router.push("/login")}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
};

export default Home;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  bubble: {
    flex: 1,
    minHeight: 270,
    maxHeight: 460,
    marginBottom: TAIL_HEIGHT * 1.15 + spacing.xl,
    paddingHorizontal: 28,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    justifyContent: "space-between",
  },
  wordmark: {
    letterSpacing: -2.4,
    marginLeft: -3,
  },
  actions: {
    marginTop: "auto",
  },
});
