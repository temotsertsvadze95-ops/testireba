"use client";

import { useActionState } from "react";
import { Field } from "@/components/field";
import { authClient } from "@/lib/auth-client";
import { MIN_PASSWORD } from "@/lib/shop";

const errors: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "ელფოსტა ან პაროლი არასწორია.",
  INVALID_EMAIL: "შეიყვანეთ სწორი ელფოსტის მისამართი.",
  USER_ALREADY_EXISTS: "ამ ელფოსტით ანგარიში უკვე არსებობს. შედით ანგარიშში.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "ამ ელფოსტით ანგარიში უკვე არსებობს. შედით ანგარიშში.",
  PASSWORD_TOO_SHORT: `პაროლი უნდა შეიცავდეს მინიმუმ ${MIN_PASSWORD} სიმბოლოს.`,
  PASSWORD_TOO_LONG: "პაროლი ძალიან გრძელია.",
  INVALID_TOKEN: "ბმულს ვადა გაუვიდა. მოითხოვეთ ახალი.",
};

const submitLabels = {
  "sign-in": "შესვლა",
  register: "რეგისტრაცია",
  forgot: "ბმულის გაგზავნა",
  reset: "პაროლის შეცვლა",
};

type Props = { mode: keyof typeof submitLabels; next?: string; token?: string };
type State = { error?: string; sent?: boolean; name?: string; email?: string };

export function AuthForm({ mode, next = "/account", token }: Props) {
  const [state, submit, pending] = useActionState(async (_: State, form: FormData): Promise<State> => {
    const [name, email, password] = ["name", "email", "password"].map((key) => String(form.get(key) ?? ""));
    const send = {
      "sign-in": () => authClient.signIn.email({ email, password }),
      register: () => authClient.signUp.email({ name, email, password }),
      forgot: () => authClient.requestPasswordReset({ email, redirectTo: "/reset-password" }),
      reset: () => authClient.resetPassword({ newPassword: password, token }),
    }[mode];

    const { error } = await send().catch(() => ({ error: { status: 0, code: undefined } }));
    if (error) {
      const message =
        error.status === 429
          ? "ძალიან ბევრი მცდელობა. სცადეთ ცოტა ხანში."
          : (errors[error.code ?? ""] ?? "ვერ მოხერხდა. სცადეთ თავიდან.");
      return { error: message, name, email };
    }
    if (mode === "forgot") return { sent: true };
    // A full page load, so no page prepared for the signed-out visitor is reused.
    window.location.assign(mode === "reset" ? "/sign-in" : next);
    return { name, email };
  }, {});

  if (state.sent)
    return (
      <p role="status" className="text-lg">
        თუ ამ ელფოსტით ანგარიში არსებობს, მიიღებთ ბმულს პაროლის შესაცვლელად. ბმული 1 საათი მოქმედებს.
      </p>
    );

  return (
    <form action={submit} className="space-y-5">
      {mode === "register" && <Field label="სახელი და გვარი" name="name" autoComplete="name" defaultValue={state.name} />}
      {mode !== "reset" && <Field label="ელფოსტა" name="email" type="email" autoComplete="email" defaultValue={state.email} />}
      {mode !== "forgot" && (
        <Field
          label={mode === "reset" ? "ახალი პაროლი" : "პაროლი"}
          name="password"
          type="password"
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
          minLength={mode === "sign-in" ? undefined : MIN_PASSWORD}
          maxLength={128}
          hint={mode === "sign-in" ? undefined : `მინიმუმ ${MIN_PASSWORD} სიმბოლო`}
        />
      )}
      <p role="alert" className="text-red-700">{state.error}</p>
      <button disabled={pending} className="button w-full">{pending ? "იგზავნება…" : submitLabels[mode]}</button>
    </form>
  );
}
