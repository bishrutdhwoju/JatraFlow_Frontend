"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { classValidatorResolver } from "@hookform/resolvers/class-validator";
import { schemas, type Registration } from "../credentials";

const copy = {
  login: [
    "Organizer log in",
    "Manage your festival and watch the live crowd.",
    "Log in",
    "You’re logged in.",
  ],
  register: [
    "Create organizer account",
    "Sign up to manage your festival.",
    "Create account",
    "Account created. You can now log in.",
  ],
  "forgot-password": [
    "Forgot password?",
    "Enter your email and we’ll send you a reset link.",
    "Send reset link",
    "If an account exists, check your email for a reset link.",
  ],
};

type Fields = Partial<Registration> & { email: string };

export default function AuthForm({ mode }: { mode: keyof typeof schemas }) {
  const [title, description, button, success] = copy[mode];
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Fields>({
    resolver: classValidatorResolver<Fields>(schemas[mode], {
      validator: { whitelist: true },
    }),
    mode: "onTouched",
  });

  async function submit(values: Fields) {
    try {
      const response = await fetch("/api/users/" + mode, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (
        response.ok &&
        response.headers.get("content-type")?.includes("application/json")
      ) {
        setDone(true);
        return;
      }
      if (response.status === 409 && mode === "register") {
        setError(
          "email",
          { message: "This email is already registered." },
          { shouldFocus: true },
        );
        return;
      }
      if (response.status === 401 && mode === "login") {
        setError("root", { message: "Incorrect email or password." });
        return;
      }
    } catch {
      // Connection failures and unavailable endpoints share a retry message.
    }
    setError("root", {
      message: button + " is currently unavailable. Please try again later.",
    });
  }

  function field(
    key: keyof Fields,
    label: string,
    autoComplete: string,
    placeholder = label,
  ) {
    const error = errors[key];
    return (
      <div>
        <label htmlFor={key}>{label}</label>
        <input
          id={key}
          type={key === "name" ? "text" : key}
          required
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? key + "-error" : undefined}
          {...register(key)}
        />
        {error && (
          <small id={key + "-error"} role="alert">
            {error.message}
          </small>
        )}
      </div>
    );
  }

  return (
    <main>
      <aside>
        <Image src="/logo.svg" width={260} height={202} alt="JatraFlow" />
        <strong>Know which gali is calm.</strong>
      </aside>
      <section>
        <div className="panel">
          <h1>{title}</h1>
          {done ? (
            <p role="status">{success}</p>
          ) : (
            <>
              <p>{description}</p>
              <form noValidate onSubmit={handleSubmit(submit)}>
                {mode === "register" && field("name", "Full name", "name")}
                {field("email", "Email", "email", "name@example.com")}
                {mode !== "forgot-password" &&
                  field(
                    "password",
                    "Password",
                    mode === "login" ? "current-password" : "new-password",
                    mode === "login" ? "Password" : "At least 8 characters",
                  )}
                {mode === "login" && (
                  <Link className="forgot" href="/forgot-password">
                    Forgot password?
                  </Link>
                )}
                {errors.root && (
                  <small role="alert">{errors.root.message}</small>
                )}
                <button disabled={isSubmitting}>
                  {isSubmitting ? "Please wait…" : button}
                </button>
              </form>
            </>
          )}
          <footer>
            {mode === "login" ? (
              <>
                {!done && (
                  <>
                    New to JatraFlow? <Link href="/register">Register</Link>
                  </>
                )}
                <p>Volunteers and visitors use the mobile app.</p>
              </>
            ) : (
              <Link href="/login">Back to log in</Link>
            )}
          </footer>
        </div>
      </section>
    </main>
  );
}
