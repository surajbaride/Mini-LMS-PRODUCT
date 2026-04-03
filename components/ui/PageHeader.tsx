import { Text, View } from "react-native";

import { sizes } from "../../constants/theme";

type Props = {
  title: string;
  subtitle?: string;
};

export function PageHeader({ title, subtitle }: Props) {
  return (
    <View className="px-5">
      <View
        className="mb-2 rounded-full bg-brand-600"
        style={{ width: sizes.pageHeaderAccentWidth, height: sizes.pageHeaderAccentHeight }}
      />
      <Text className="text-2xl font-bold tracking-tight text-neutral-900">{title}</Text>
      {subtitle ? <Text className="mt-2 text-base leading-6 text-neutral-600">{subtitle}</Text> : null}
    </View>
  );
}
