import { loginFormSchema, registerFormSchema } from "../schemas/authForms";

describe("loginFormSchema", () => {
  it("accepts valid credentials", () => {
    const r = loginFormSchema.safeParse({ emailOrUsername: "alice", password: "x" });
    expect(r.success).toBe(true);
  });

  it("rejects short identifier", () => {
    const r = loginFormSchema.safeParse({ emailOrUsername: "ab", password: "x" });
    expect(r.success).toBe(false);
  });
});

describe("registerFormSchema", () => {
  it("accepts valid registration", () => {
    const r = registerFormSchema.safeParse({
      email: "a@b.co",
      username: "alice",
      password: "secret",
    });
    expect(r.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const r = registerFormSchema.safeParse({
      email: "not-an-email",
      username: "alice",
      password: "secret",
    });
    expect(r.success).toBe(false);
  });
});
