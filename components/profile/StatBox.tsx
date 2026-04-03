import { Text, View } from "react-native";

type Props = {
  label: string;
  value: string | number;
};

export function StatBox({ label, value }: Props) {
  return (
    <View className="flex-1 rounded-2xl border border-brand-100 bg-white p-4 shadow-sm">
      <Text className="text-xs font-semibold uppercase tracking-wide text-brand-700">{label}</Text>
      <Text className="mt-2 text-3xl font-bold text-neutral-900">{value}</Text>
    </View>
  );
}
