import type { PropsWithChildren } from "react";
import { View } from "react-native";

type Props = PropsWithChildren<{
  /** light = white, muted = soft tint (lists) */
  variant?: "light" | "muted";
}>;

/** Same layout on every screen: top padding + background */
export function Screen({ children, variant = "light" }: Props) {
  const bg = variant === "muted" ? "bg-brand-50" : "bg-white";
  return <View className={`flex-1 ${bg} pt-14`}>{children}</View>;
}
