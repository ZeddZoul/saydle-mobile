import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import OfflineBanner from "../../components/OfflineBanner";
import ProfileNudge from "../../components/ProfileNudge.jsx";
import FloatingChrome from "../../components/FloatingChrome.jsx";
import AffirmationFeed from "../../components/AffirmationFeed.jsx";
import StreakToast from "../../components/StreakToast.jsx";
import DeletionPendingCard from "../../components/DeletionPendingCard.jsx";
import VerifyEmailCard from "../../components/VerifyEmailCard.jsx";
import { useFeed } from "../../hooks/useFeed.js";
import { useStreak } from "../../hooks/useStreak.js";
import { useReminders } from "../../hooks/useReminders.js";
import { useProfileNudge } from "../../hooks/useProfileNudge.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useAppTheme } from "../../contexts/ThemeContext.jsx";
import { syncWidget } from "../../lib/widget.js";
import { spacing } from "../../theme/tokens.js";

/**
 * Today: the feed, with the app's controls floating over it.
 *
 * This used to be one line on a scrolling page. It is now the affirmation feed
 * itself — one line per screen, swiped — because a single line above a dead
 * bottom half read as an app that had stopped working. Whose words are in the
 * feed is the server's decision: the curated bank if they are free, a batch
 * written for them if they subscribe.
 *
 * The *daily* line has not gone anywhere, it just stopped being this screen. It
 * is still what the home-screen widget renders, what a reminder carries, and
 * what the streak counts — which is why `useFeed` is still here, doing all of
 * that while rendering none of it.
 */
const Dashboard = () => {
  const router = useRouter();
  const { entries, todayEntry, today, offline, markSeen } = useFeed();
  const { streak, refresh: refreshStreak } = useStreak();
  const { resync: resyncReminders } = useReminders();
  const nudge = useProfileNudge();
  const { theme } = useAppTheme();
  const { deletion } = useAuth();

  const [showStreak, setShowStreak] = useState(false);
  const [cardsHeight, setCardsHeight] = useState(0);
  // Opaque, unlike the same cards on other screens: these float over the bubble.
  const card = { backgroundColor: theme.card, marginTop: 0 };

  // Re-schedule reminders whenever the cached feed changes, so a queued
  // notification never carries a stale affirmation. The home-screen widget gets
  // the same treatment, and for the same reason — both render without us.
  useEffect(() => {
    if (entries.length === 0) return;
    resyncReminders();
    syncWidget({ entries, theme, today });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries.length, entries[0]?.date, theme.slug, today]);

  // Mark the day read once, when it first appears — then refresh the streak so
  // today's dot fills in without waiting for a reload.
  useEffect(() => {
    if (todayEntry && !todayEntry.seenAt) {
      markSeen()
        .then(refreshStreak)
        .then(() => setShowStreak(true));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayEntry?.date]);

  return (
    <AffirmationFeed
      reserve={cardsHeight}
      chrome={
        <>
          <StreakToast
            streak={streak}
            visible={showStreak}
            onHide={() => setShowStreak(false)}
          />

          {/* The app's controls, floating over the line rather than framing it —
              see components/FloatingChrome.jsx for what the old bars cost. */}
          <FloatingChrome
            onProfile={() => router.push("/profile")}
            onFavorites={() => router.push("/favorites")}
            onPractice={() => router.push("/practice")}
            onThemes={() => router.push("/themes")}
          />

          {/* Both used to sit below the affirmation on a scrolling page. The
              page is one line per screen now, so they float above the feed
              instead — still never covering the line, and still absent
              entirely until there is something to ask. */}
          <View
            style={styles.overlayCards}
            pointerEvents="box-none"
            onLayout={(e) => {
              const { height } = e.nativeEvent.layout;
              // Plus a gap, so the bubble's tail does not touch the card.
              setCardsHeight(height > 0 ? height + spacing.sm : 0);
            }}
          >
            <OfflineBanner visible={offline} />

            {/* Alone while it applies: an account about to be purged has one
                question worth asking, and signing back in does not answer it. */}
            {deletion.pending ? (
              <DeletionPendingCard style={card} />
            ) : (
              <>
                <VerifyEmailCard compact style={card} />

                <ProfileNudge
                  style={card}
                  suggestion={nudge.suggestion}
                  completeness={nudge.completeness}
                  onAnswer={nudge.answer}
                  onDismiss={nudge.dismiss}
                />
              </>
            )}
          </View>
        </>
      }
    />
  );
};

export default Dashboard;

const styles = StyleSheet.create({
  /**
   * Just above the bottom row. The bubble shortens by this view's height, so a
   * card never lands on the line's own controls — which it once did, with share
   * and heart showing *through* it.
   */
  overlayCards: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 108,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
});
