import { z } from "zod";

import { STRINGS } from "../constants/strings";

export const loginFormSchema = z.object({
  emailOrUsername: z.string().trim().min(3, STRINGS.validation.emailOrUsernameMin),
  password: z.string().min(1, STRINGS.validation.passwordRequired),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;

export const registerFormSchema = z.object({
  email: z.email(STRINGS.validation.emailInvalid),
  username: z.string().trim().min(3, STRINGS.validation.usernameMin),
  password: z.string().min(6, STRINGS.validation.passwordMinRegister),
});

export type RegisterFormValues = z.infer<typeof registerFormSchema>;
