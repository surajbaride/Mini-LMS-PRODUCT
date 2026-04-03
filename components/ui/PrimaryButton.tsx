import type { PropsWithChildren } from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";

import { colors, sizes } from "../../constants/theme";

type Props = PropsWithChildren<{
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}>;

export function PrimaryButton({ onPress, disabled, loading, children }: Props) {
  const active = !disabled && !loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={!active}
      className={`items-center justify-center shadow-sm ${active ? "bg-brand-600" : "bg-neutral-300"}`}
      style={{ height: sizes.primaryButtonHeight, borderRadius: sizes.primaryButtonRadius }}
    >
      {loading ? (
        <ActivityIndicator color={colors.white} size={sizes.primaryButtonSpinner} />
      ) : (
        <Text className="text-base font-semibold text-white">{children}</Text>
      )}
    </Pressable>
  );
}
