import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import GradientBackground from "../../components/GradientBackground.jsx";
import FloatingHeader, { FLOATING_HEADER_INSET } from "../../components/FloatingHeader.jsx";
import SpeechBubble, { TAIL_HEIGHT } from "../../components/SpeechBubble.jsx";
import SpokenLine from "../../components/SpokenLine.jsx";
import Button from "../../components/Button";
import PracticeWave from "../../components/PracticeWave.jsx";
import PracticeWeek from "../../components/PracticeWeek.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useAppTheme } from "../../contexts/ThemeContext.jsx";
import { useFeed } from "../../hooks/useFeed.js";
import { useFavorites } from "../../hooks/useFavorites.js";
import { useCustomAffirmations } from "../../hooks/useCustomAffirmations.js";
import { usePractice } from "../../hooks/usePractice.js";
import { useLibrary } from "../../hooks/useLibrary.js";
import { useBreath } from "../../hooks/useBreath.js";
import { useVoiceNote } from "../../hooks/useVoiceNote.js";
import { usePracticeSession } from "../../hooks/usePracticeSession.js";
import { useVoicePreference } from "../../hooks/useVoicePreference.js";
import ListeningSession from "../../components/ListeningSession.jsx";
import VoiceSheet from "../../components/VoiceSheet.jsx";
import ShareSheet from "../../components/ShareSheet.jsx";
import { useT } from "../../lib/i18n.js";
import { radius, spacing, type } from "../../theme/tokens.js";

/**
 * Practice: say a line to yourself, a few times, on purpose.
 *
 * One object, not a stack of them. The line sits in its bubble, the bubble is
 * the thing you tap, and the bars under it fill like a voice as you go — so the
 * words, the progress and the tap target read as one.
 *
 * Two things here are what a widget-and-notification app structurally cannot
 * do. You choose what to work on, so practice is never a dead end waiting on
 * today's feed. And guided mode paces you — the bubble breathes, each
 * cycle counts a rep, your hands stay free.
 *
 * Still no timer, and still no way to go past the target: a ritual with an end,
 * not a score to maximise.
 */
const SOURCES = ["today", "saved", "mine"];

/** A choice that is there if you want it, and out of the way if you do not. */
const Quiet = ({ icon, label, color, ...rest }) => (
  <Pressable accessibilityRole="button" hitSlop={8} style={styles.quiet} {...rest}>
    <Ionicons name={icon} size={17} color={color} />
    <Text style={[styles.quietText, { color }]} numberOfLines={1}>
      {label}
    </Text>
  </Pressable>
);

const Practice = () => {
  const { t } = useT();
  const listenSession = usePracticeSession();
  const [listening, setListening] = useState(false);
  const [pickingVoice, setPickingVoice] = useState(false);
  const [sharingSession, setSharingSession] = useState(false);
  const voicePref = useVoicePreference();
  const { theme } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { todayEntry, loading: feedLoading } = useFeed();
  const { favorites } = useFavorites();
  const { affirmations: mine } = useCustomAffirmations();
  // The library keeps "another line" honest. Without it the Today pool is one
  // line deep, so finishing a session and asking for another handed back the
  // same sentence — which read as the screen being broken rather than done.
  const { affirmations: libraryLines } = useLibrary();

  const [source, setSource] = useState("today");
  const [index, setIndex] = useState(0);
  const [guided, setGuided] = useState(false);

  const pools = useMemo(() => {
    const daily = todayEntry?.affirmation ? [todayEntry.affirmation] : [];
    // Today first — it is the ritual — then the library behind it, deduped so
    // the daily line cannot appear twice in one session.
    const extras = libraryLines.filter((a) => a.id !== todayEntry?.affirmation?.id);
    return {
      today: [...daily, ...extras],
      saved: favorites.map((f) => f.affirmation),
      mine: mine ?? [],
    };
  }, [todayEntry, favorites, mine, libraryLines]);

  // Fall back to whatever pool actually has something: "open Today first" was a
  // dead end for anyone who already had a favourite saved.
  const effectiveSource = pools[source]?.length
    ? source
    : (SOURCES.find((key) => pools[key].length) ?? source);

  const pool = pools[effectiveSource] ?? [];
  const affirmation = pool[index % Math.max(pool.length, 1)] ?? null;

  const { session, complete, streak, history, today, rep, reset } = usePractice(affirmation);
  const voice = useVoiceNote(affirmation?.id);

  const press = useRef(new Animated.Value(1)).current;
  const done = useRef(new Animated.Value(0)).current;

  const bump = useCallback(() => {
    press.setValue(0.97);
    Animated.spring(press, {
      toValue: 1,
      useNativeDriver: true,
      speed: 18,
      bounciness: 10,
    }).start();
    rep();
  }, [press, rep]);

  const breath = useBreath(guided && !complete, bump);
  // The breath runs over a wide range; a bubble full of words only needs to
  // swell a little to be followed.
  const breathing = breath.scale.interpolate({
    inputRange: [0.72, 1],
    outputRange: guided ? [0.94, 1] : [1, 1],
  });

  useEffect(() => {
    if (!complete) return;
    setGuided(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    Animated.timing(done, {
      toValue: 1,
      duration: 520,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [complete, done]);

  const onTap = () => {
    if (complete || guided) return; // guided mode counts for you
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    bump();
  };

  const onRecord = async () => {
    Haptics.selectionAsync().catch(() => {});
    if (voice.recording) return void (await voice.stop());
    await voice.start();
  };

  const onPlay = () => {
    Haptics.selectionAsync().catch(() => {});
    voice.play();
  };

  if (feedLoading && !affirmation) {
    return (
      <GradientBackground style={styles.centered}>
        <FloatingHeader title={t("tabs.practice")} />
        <Text style={[styles.hint, { color: theme.sub }]}>{t("practice.loading")}</Text>
      </GradientBackground>
    );
  }

  if (!affirmation) {
    return (
      <GradientBackground style={styles.centered}>
        <FloatingHeader title={t("tabs.practice")} />
        <Text style={[styles.hint, { color: theme.sub }]}>{t("practice.nothing")}</Text>
      </GradientBackground>
    );
  }

  const target = session?.target ?? 0;
  const count = session?.count ?? 0;
  const sources = SOURCES.filter((key) => pools[key].length);

  /**
   * The listening session owns the screen outright while it runs.
   *
   * Not a modal over the practice screen: the whole point is that nothing
   * competes with the line, and a header, a counter and a week strip behind a
   * scrim are still things competing with it.
   */
  if (listening && listenSession.ready) {
    return (
      <GradientBackground>
        <ListeningSession
          lines={listenSession.lines}
          voice={voicePref.voice.speech}
          onClose={() => setListening(false)}
          onFinish={() => {
            // A finished session counts as practice for the day — the streak
            // has always measured "you did this today", and this is the doing.
            rep();
            setListening(false);
          }}
        />
      </GradientBackground>
    );
  }

  const share = listenSession.ready ? (
    <Pressable
      onPress={() => setSharingSession(true)}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t("practice.shareSession")}
      style={styles.share}
      testID="practice-share-session"
    >
      <Ionicons name="share-outline" size={24} color={theme.ink} />
    </Pressable>
  ) : null;

  return (
    <GradientBackground>
      <FloatingHeader title={t("tabs.practice")} trailing={share} />

      {/* Fits without scrolling on nearly every phone. A long line on a small
          one, or large system text, has to be able to go somewhere. */}
      <ScrollView
        contentContainerStyle={[
          styles.screen,
          complete && styles.screenDone,
          { paddingBottom: insets.bottom + spacing.md },
        ]}
        showsVerticalScrollIndicator={false}
        alwaysBounceVertical={false}
      >
        {sources.length > 1 && (
          <View style={styles.sources} testID="practice-sources">
            {sources.map((key) => {
              const on = key === effectiveSource;
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    setSource(key);
                    setIndex(0);
                    setGuided(false);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  hitSlop={6}
                  style={[styles.chip, on && { backgroundColor: theme.button }]}
                >
                  <Text style={[styles.chipText, { color: on ? theme.onButton : theme.ink }]}>
                    {t(`practice.source.${key}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <Pressable
          onPress={onTap}
          disabled={complete}
          accessibilityRole="button"
          accessibilityLabel={t("practice.tapLabel", { count, target })}
          accessibilityHint={complete ? undefined : t("practice.tapHint")}
          style={styles.surface}
          testID="practice-surface"
        >
          <Animated.View style={[styles.fill, { transform: [{ scale: breathing }] }]}>
            <Animated.View style={[styles.fill, { transform: [{ scale: press }] }]}>
              <SpeechBubble color={theme.card} style={styles.bubble}>
                <SpokenLine text={affirmation.text} color={theme.ink} />
                <Text style={[styles.eyebrow, { color: theme.ink }]}>
                  {t("practice.eyebrow", { count, target })}
                </Text>
              </SpeechBubble>
            </Animated.View>
          </Animated.View>
        </Pressable>

        <PracticeWave target={target} count={count} />

        {/* One thing at a time: what to do, the breath when it is pacing you,
            the result when you are done. */}
        {complete ? (
          <Animated.View style={[styles.done, { opacity: done }]} testID="practice-done">
            <Text style={[styles.doneText, { color: theme.ink }]}>
              {user?.firstName
                ? t("practice.doneNamed", { name: user.firstName })
                : t("practice.done")}
            </Text>
            {streak > 1 ? (
              <Text style={[styles.hint, { color: theme.sub }]}>
                {t("practice.streak", { count: streak })}
              </Text>
            ) : null}
            <View style={styles.buttons}>
              <Button
                title={t("practice.again")}
                variant="secondary"
                onPress={reset}
                style={styles.button}
              />
              {pool.length > 1 && (
                <Button
                  title={t("practice.next")}
                  variant="accent"
                  onPress={() => setIndex((i) => (i + 1) % pool.length)}
                  style={styles.button}
                />
              )}
            </View>
          </Animated.View>
        ) : (
          <Text style={[styles.hint, { color: theme.sub }]}>
            {breath.label ? t(breath.label) : t("practice.instruction")}
          </Text>
        )}

        {/* Listening and recording: the two ways a voice gets into this. */}
        <View style={styles.buttons}>
          {listenSession.ready ? (
            <Button
              title={t("practice.listenShort")}
              accessibilityLabel={t("practice.listen")}
              icon="play"
              onPress={() => setListening(true)}
              style={styles.button}
              testID="practice-listen"
            />
          ) : null}

          {/* Record and play are separate controls on purpose: one pill
              doing both branched on a state that lags, so the tap meant to
              play back started another take instead. */}
          {!complete ? (
            <Button
              title={
                voice.recording
                  ? `${Math.floor((voice.elapsed ?? 0) / 1000)}s`
                  : voice.hasNote
                    ? t("practice.voiceRedo")
                    : t("practice.voiceRecord")
              }
              icon={voice.recording ? "stop" : "mic-outline"}
              variant="accent"
              onPress={onRecord}
              accessibilityLabel={
                voice.recording
                  ? t("practice.voiceStop")
                  : voice.hasNote
                    ? t("practice.voiceRedo")
                    : t("practice.voiceRecord")
              }
              style={styles.button}
              testID="practice-voice"
            />
          ) : null}
        </View>

        <View style={styles.links}>
          {!complete ? (
            <Quiet
              icon={guided ? "pause" : "leaf-outline"}
              label={guided ? t("practice.guidedStop") : t("practice.guided")}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setGuided((g) => !g);
              }}
              accessibilityRole="switch"
              accessibilityState={{ checked: guided }}
              accessibilityLabel={t("practice.guided")}
              testID="practice-guided"
              color={theme.ink}
            />
          ) : null}

          {!complete && voice.hasNote && !voice.recording ? (
            <Quiet
              icon="volume-medium-outline"
              label={t("practice.voicePlay")}
              onPress={onPlay}
              onLongPress={voice.discard}
              accessibilityHint={t("practice.voiceDiscardHint")}
              testID="practice-voice-play"
              color={theme.ink}
            />
          ) : null}

          {/* Named rather than labelled "Voice", so the choice already made is
              visible without opening anything. */}
          {listenSession.ready ? (
            <Quiet
              icon="person-circle-outline"
              label={
                voicePref.pending
                  ? t("voices.pendingRow", { name: t(`voices.${voicePref.pending}.name`) })
                  : t("voices.activeRow", { name: t(`voices.${voicePref.active}.name`) })
              }
              onPress={() => setPickingVoice(true)}
              accessibilityLabel={t("voices.change")}
              testID="practice-choose-voice"
              color={theme.ink}
            />
          ) : null}
        </View>

        {voice.denied && (
          <Text style={[styles.hint, { color: theme.sub }]}>{t("practice.voiceDenied")}</Text>
        )}

        <PracticeWeek history={history} today={today} />
      </ScrollView>

      <ShareSheet
        visible={sharingSession}
        affirmation={listenSession.lines?.[0] ?? null}
        lines={listenSession.lines}
        onClose={() => setSharingSession(false)}
      />

      <VoiceSheet
        visible={pickingVoice}
        active={voicePref.active}
        pending={voicePref.pending}
        onChoose={voicePref.choose}
        onClose={() => setPickingVoice(false)}
      />
    </GradientBackground>
  );
};

export default Practice;

const styles = StyleSheet.create({
  centered: { alignItems: "center", justifyContent: "center", padding: spacing.xl },
  screen: {
    flexGrow: 1,
    alignItems: "center",
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
    // The header floats over this rather than occupying space above it, so the
    // room it needs has to be reserved here.
    paddingTop: FLOATING_HEADER_INSET,
  },
  // Finishing adds a line, a streak and two buttons to the same height.
  screenDone: { gap: spacing.md },
  share: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  sources: { flexDirection: "row", gap: spacing.xs },
  chip: { paddingHorizontal: spacing.lg, paddingVertical: 7, borderRadius: radius.pill },
  chipText: { fontSize: 14, fontWeight: "600" },
  // Takes whatever the controls leave, but never less than its own words need:
  // `flex: 1` would squash the bubble to nothing under a long line.
  surface: { flexGrow: 1, alignSelf: "stretch", marginBottom: TAIL_HEIGHT - spacing.sm },
  fill: { flexGrow: 1 },
  bubble: {
    flexGrow: 1,
    gap: spacing.lg,
    justifyContent: "space-between",
    paddingTop: 30,
    paddingHorizontal: 26,
    paddingBottom: spacing.xl,
  },
  eyebrow: { fontSize: 15, fontWeight: "600" },
  hint: { fontSize: 15, lineHeight: 21, textAlign: "center" },
  done: { alignSelf: "stretch", alignItems: "center", gap: spacing.md },
  doneText: { ...type.sectionTitle, textAlign: "center" },
  buttons: { flexDirection: "row", alignSelf: "stretch", gap: spacing.sm },
  button: { flex: 1 },
  links: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    columnGap: spacing.xl,
    rowGap: spacing.sm,
  },
  quiet: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 28 },
  quietText: { fontSize: 14, fontWeight: "600" },
});
