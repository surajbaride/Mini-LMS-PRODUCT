import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import type { TextInputProps } from "react-native";
import { Pressable, Text, TextInput, View } from "react-native";

import { STRINGS } from "../../constants/strings";
import { colors } from "../../constants/theme";

type Props = {
  label: string;
  /** Present to show inline validation; omit or pass a string (not `undefined` with exact optional types). */
  error?: string | undefined;
  /** Lock icon on the left + eye toggle to show/hide text (for password fields). */
  passwordAdornments?: boolean;
} & TextInputProps;

export function TextField({ label, error, className, passwordAdornments, secureTextEntry, ...rest }: Props) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const borderClass = error ? "border-red-300" : "border-neutral-200";

  const obscured = passwordAdornments ? !passwordVisible : Boolean(secureTextEntry);

  if (passwordAdornments) {
    return (
      <View>
        <Text className="mb-2 text-sm font-medium text-neutral-700">{label}</Text>
        <View
          className={`h-12 flex-row items-center rounded-2xl border-2 ${borderClass} bg-white pl-3 pr-1.5`}
        >
          <View className="pl-0.5" importantForAccessibility="no">
            <Ionicons name="lock-closed-outline" size={20} color={colors.brand600} />
          </View>
          <TextInput
            className={`min-h-[48px] flex-1 py-0 pl-2 pr-1 text-base text-neutral-900 ${className ?? ""}`}
            placeholderTextColor={colors.inputPlaceholder}
            accessibilityHint={error}
            secureTextEntry={obscured}
            textAlignVertical="center"
            {...rest}
          />
          <Pressable
            onPress={() => setPasswordVisible((v) => !v)}
            className="h-11 w-11 items-center justify-center rounded-xl active:bg-neutral-100"
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? STRINGS.auth.passwordHide : STRINGS.auth.passwordShow}
          >
            <Ionicons
              name={passwordVisible ? "eye-off-outline" : "eye-outline"}
              size={22}
              color={colors.neutral600}
            />
          </Pressable>
        </View>
        {error ? <Text className="mt-1.5 text-sm font-medium text-red-600">{error}</Text> : null}
      </View>
    );
  }

  return (
    <View>
      <Text className="mb-2 text-sm font-medium text-neutral-700">{label}</Text>
      <TextInput
        className={`h-12 rounded-2xl border-2 ${borderClass} bg-white px-4 text-base text-neutral-900 ${className ?? ""}`}
        placeholderTextColor={colors.inputPlaceholder}
        accessibilityHint={error}
        secureTextEntry={secureTextEntry}
        {...rest}
      />
      {error ? <Text className="mt-1.5 text-sm font-medium text-red-600">{error}</Text> : null}
    </View>
  );
}
