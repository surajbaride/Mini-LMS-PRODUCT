import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";

import { PrimaryButton } from "../components/ui/PrimaryButton";
import { Screen } from "../components/ui/Screen";
import { TextField } from "../components/ui/TextField";
import { STRINGS } from "../constants/strings";
import { sizes } from "../constants/theme";
import { registerFormSchema, type RegisterFormValues } from "../schemas/authForms";
import { useAuth } from "../store/auth/AuthContext";

export function RegisterScreen() {
  const { register } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isValid },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    mode: "onChange",
    defaultValues: { email: "", username: "", password: "" },
  });

  const onValid = async (data: RegisterFormValues) => {
    setSubmitting(true);
    clearErrors("root");
    try {
      await register({ email: data.email, username: data.username, password: data.password });
    } catch (e) {
      setError("root", {
        message: e instanceof Error ? e.message : STRINGS.register.errorRegisterFailed,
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
            <Text className="text-center text-3xl font-bold text-neutral-900">{STRINGS.register.title}</Text>
            <Text className="mt-3 text-center text-base leading-6 text-neutral-600">
              {STRINGS.register.subtitle}
            </Text>

            <View className="mt-10 gap-5">
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label={STRINGS.register.emailLabel}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder={STRINGS.register.emailPlaceholder}
                    error={errors.email?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label={STRINGS.register.usernameLabel}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    placeholder={STRINGS.register.usernamePlaceholder}
                    error={errors.username?.message}
                  />
                )}
              />
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextField
                    label={STRINGS.register.passwordLabel}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    passwordAdornments
                    placeholder={STRINGS.register.passwordPlaceholder}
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
                {STRINGS.register.submit}
              </PrimaryButton>

              <Text className="text-center text-neutral-600">
                {STRINGS.register.alreadyHave}{" "}
                <Link href="/(auth)/login" className="font-bold text-brand-700">
                  {STRINGS.register.signIn}
                </Link>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
