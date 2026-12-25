import { Alert, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../contexts/AuthContext.jsx";
import { useToast } from "../contexts/ToastContext.jsx";
import { useT } from "../lib/i18n.js";

/**
 * Flag a line that should not have been written.
 *
 * Google Play requires apps with AI-written content to offer this without
 * leaving the app. It asks first, because it sits beside controls people tap
 * without looking. Absent on the reader's own words: there is nobody to report.
 */
const ReportButton = ({ affirmation, color, size = 24, style }) => {
  const { t } = useT();
  const { client } = useAuth();
  const toast = useToast();

  if (!affirmation?.id || affirmation.source === "custom") return null;

  const send = async () => {
    try {
      await client.reportAffirmation(affirmation.id);
      toast.success(t("report.thanks"));
    } catch {
      toast.error(t("report.failed"));
    }
  };

  const confirm = () =>
    Alert.alert(t("report.title"), t("report.body"), [
      { text: t("report.cancel"), style: "cancel" },
      { text: t("report.send"), onPress: send },
    ]);

  return (
    <Pressable
      onPress={confirm}
      accessibilityRole="button"
      accessibilityLabel={t("report.label")}
      hitSlop={12}
      style={style}
      testID="report-line"
    >
      <Ionicons name="flag-outline" size={size} color={color} />
    </Pressable>
  );
};

export default ReportButton;
