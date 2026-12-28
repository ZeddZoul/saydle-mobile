import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import GradientBackground from "../../components/GradientBackground.jsx";
import LineArt from "../../components/LineArt.jsx";
import FloatingHeader, { FLOATING_HEADER_INSET } from "../../components/FloatingHeader.jsx";
import LineBubble from "../../components/LineBubble.jsx";
import OfflineBanner from "../../components/OfflineBanner";
import { useFavorites } from "../../hooks/useFavorites.js";
import { spacing, type } from "../../theme/tokens.js";
import { useT } from "../../lib/i18n.js";
import { useAppTheme } from "../../contexts/ThemeContext.jsx";

const Favorites = () => {
  const { t } = useT();
  const { favorites, loading, offline, toggle } = useFavorites();
  const { theme } = useAppTheme();
  const router = useRouter();

  // The shelf lives one tap from here: hearts and bookmarks are siblings, and
  // this is the only place the app puts them side by side.
  const shelf = (
    <Pressable
      onPress={() => router.push("/saved")}
      accessibilityRole="button"
      accessibilityLabel={t("saved.title")}
      hitSlop={12}
      testID="favorites-shelf"
      style={({ pressed }) => [styles.shelfButton, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name="bookmark-outline" size={24} color={theme.ink} />
    </Pressable>
  );

  if (loading) {
    return (
      <GradientBackground style={styles.centered} testID="favorites-loading">
        <FloatingHeader title={t("tabs.favorites")} trailing={shelf} />

        <ActivityIndicator size="large" color={theme.accent} />
      </GradientBackground>
    );
  }

  const remove = (affirmation) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    toggle(affirmation);
  };

  return (
    <GradientBackground>
      <FloatingHeader title={t("tabs.favorites")} trailing={shelf} />

      <FlatList
        ListHeaderComponent={offline ? <OfflineBanner visible /> : null}
        data={favorites}
        keyExtractor={(item) => item.affirmation.id}
        contentContainerStyle={favorites.length === 0 ? styles.emptyList : styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            {/* The heart drawn in dots — there to be filled in, with the first
                small one already arriving. An empty state should promise. */}
            <LineArt name="favoritesEmpty" size={128} />
            <Text style={[styles.emptyText, { color: theme.sub }]}>{t("favorites.empty")}</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <LineBubble
            text={item.affirmation.text}
            index={index}
            icon="heart"
            onPress={() => remove(item.affirmation)}
            accessibilityLabel={t("favorites.remove", { text: item.affirmation.text })}
          />
        )}
      />
    </GradientBackground>
  );
};

export default Favorites;

const styles = StyleSheet.create({
  shelfButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  centered: {
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    // Clears the floating header, which overlays rather than occupies.
    // Declared after any `padding` shorthand: that shorthand resets
    // paddingTop, so ordering here is load-bearing.
    paddingTop: FLOATING_HEADER_INSET,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  empty: {
    alignItems: "center",
    gap: spacing.lg,
  },
  emptyText: {
    ...type.subtitle,
    textAlign: "center",
    maxWidth: 280,
  },
});
