import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { PrimaryButton } from "../components/ui/PrimaryButton";
import { Screen } from "../components/ui/Screen";
import { TextField } from "../components/ui/TextField";
import { STRINGS } from "../constants/strings";
import { colors, sizes } from "../constants/theme";
import { loginFormSchema, type LoginFormValues } from "../schemas/authForms";
import { useAuth } from "../store/auth/AuthContext";

function paramString(v: string | string[] | undefined) {
  if (typeof v === "string") return v;
  if (Array.isArray(v) && typeof v[0] === "string") return v[0];
  return "";
}

export function LoginScreen() {
  const params = useLocalSearchParams<{ email?: string; registered?: string }>();
  const { login } = useAuth();
  const registeredOk = paramString(params.registered) === "1";
  const prefilledEmail = paramString(params.email);

  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isValid },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    mode: "onChange",
    defaultValues: { emailOrUsername: prefilledEmail, password: "" },
  });

  useEffect(() => {
    if (prefilledEmail.length > 0) {
      setValue("emailOrUsername", prefilledEmail, { shouldValidate: true });
    }
  }, [prefilledEmail, setValue]);

  const onValid = async (data: LoginFormValues) => {
    setSubmitting(true);
    clearErrors("root");
    try {
      await login({ emailOrUsername: data.emailOrUsername, password: data.password });
    } catch (e) {
      setError("root", {
        message: e instanceof Error ? e.message : STRINGS.auth.errorLoginFailed,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingVertical: 32,
          }}
        >
          <View>
            <View
              className="mb-3 self-center rounded-full bg-brand-600"
              style={{ width: sizes.authAccentWidth, height: sizes.authAccentHeight }}
            />
            <Text className="text-center text-3xl font-bold text-neutral-900">
              {STRINGS.auth.welcomeBack}
            </Text>
            <Text className="mt-3 text-center text-base leading-6 text-neutral-600">
              {STRINGS.auth.signInPrompt}
            </Text>

            {registeredOk ? (
              <View className="mt-5 flex-row items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <Ionicons
                  name="checkmark-circle"
                  size={22}
                  color={colors.emerald600}
                  style={{ marginTop: 2 }}
                />
                <View className="flex-1">
                  <Text className="text-sm font-bold text-emerald-900">{STRINGS.auth.accountCreated}</Text>
                  <Text className="mt-1 text-sm leading-5 text-emerald-800">
                    {STRINGS.auth.accountCreatedSubtitle}
                  </Text>
                </View>
              </View>
            ) : null}

            <View className="mt-8 gap-5">
              <Controller
                control={control}
                name="emailOrUsername"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label={STRINGS.auth.emailOrUsernameLabel}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    placeholder={STRINGS.auth.emailOrUsernamePlaceholder}
                    error={errors.emailOrUsername?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label={STRINGS.auth.passwordLabel}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    passwordAdornments
                    placeholder={STRINGS.auth.passwordPlaceholder}
                    error={errors.password?.message}
                  />
                )}
              />

              {errors.root?.message ? (
                <Text className="text-center text-sm font-medium text-red-600">{errors.root.message}</Text>
              ) : null}

              <PrimaryButton
                onPress={() => void handleSubmit(onValid)()}
                disabled={!isValid || submitting}
                loading={submitting}
              >
                {STRINGS.auth.signIn}
              </PrimaryButton>

              <Text className="text-center text-neutral-600">
                {STRINGS.auth.newHerePrefix}{" "}
                <Link href="/(auth)/register" className="font-bold text-brand-700">
                  {STRINGS.auth.createAccount}
                </Link>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
