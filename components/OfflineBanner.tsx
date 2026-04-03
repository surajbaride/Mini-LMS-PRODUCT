import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import { STRINGS } from "../constants/strings";
import { colors } from "../constants/theme";
import { useNetwork } from "../store/network/NetworkContext";

export function OfflineBanner() {
  const { isOnline } = useNetwork();
  if (isOnline) return null;
  return (
    <View className="flex-row items-center justify-center gap-2 border-b border-amber-200 bg-amber-50 px-4 py-3">
      <Ionicons name="cloud-offline-outline" size={18} color={colors.neutral800} importantForAccessibility="no" />
      <Text
        accessibilityRole="alert"
        className="flex-1 text-center text-sm font-semibold text-amber-950"
      >
        {STRINGS.network.offlineBanner}
      </Text>
    </View>
  );
}
