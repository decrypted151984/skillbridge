"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";


export default function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const otp = digits.join("");
    if (otp.length !== 6) return toast.error("Enter the 6-digit code from your email.");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return toast.error(data.message ?? "Verification failed.");
      toast.success(data.message);
      router.push("/sign-in");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (cooldown) return;
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) return toast.error(data.message ?? "Could not resend code.");
      toast.success("New code sent. Check your inbox.");
      setCooldown(60);
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  }

  return (
    <section className="liquid-auth liquid-auth--sign-in">
      <aside className="liquid-auth__panel">
        <div className="liquid-auth__panel-copy">
          <p className="liquid-auth__eyebrow">Almost there</p>
          <h2>Verify your email.</h2>
          <p>We sent a 6-digit code to {email || "your email"}. It expires in 10 minutes.</p>
          <Link href="/sign-in" className="liquid-auth__switch">Back to sign in</Link>
        </div>
        <div className="liquid-auth__orb liquid-auth__orb--one" aria-hidden="true" />
        <div className="liquid-auth__orb liquid-auth__orb--two" aria-hidden="true" />
      </aside>
      <div className="liquid-auth__form-wrap">
        <h1>Enter verification code</h1>
        <p className="liquid-auth__subtitle">Check your inbox{email ? ` for ${email}` : ""} and enter the code below.</p>
        <form onSubmit={verify} className="liquid-auth__form form">
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            {digits.map((digit, i) => (
              <input
                key={i}
                id={`otp-${i}`}
                value={digit}
                inputMode="numeric"
                autoComplete={i === 0 ? "one-time-code" : "off"}
                maxLength={1}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(-1);
                  const next = [...digits];
                  next[i] = value;
                  setDigits(next);
                  if (value && i < 5) document.getElementById(`otp-${i + 1}`)?.focus();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !digits[i] && i > 0) {
                    document.getElementById(`otp-${i - 1}`)?.focus();
                  }
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
                  if (!pasted) return;
                  const next = Array(6).fill("");
                  pasted.split("").forEach((d, idx) => (next[idx] = d));
                  setDigits(next);
                  document.getElementById(`otp-${Math.min(pasted.length, 5)}`)?.focus();
                }}
                style={{
                  width: 52, height: 62, textAlign: "center", fontSize: 26, fontWeight: 800,
                  color: "#0b2a6b", background: "linear-gradient(180deg,#ffffff,#eaf3ff)",
                  border: "2px solid rgba(20,99,230,.35)", borderRadius: 14,
                  boxShadow: "inset 0 2px 0 #fff, 0 8px 18px rgba(20,99,230,.16)", outline: "none",
                }}
              />
            ))}
          </div>
          <Button className="liquid-auth__submit" type="submit" disabled={loading}>
            {loading ? "Verifying…" : "Verify email"}
          </Button>
        </form>
        <p className="liquid-auth__alternate">
          Didn't get the code?
          <button type="button" onClick={resend} disabled={!!cooldown} style={{ marginLeft: 6, fontWeight: 700 }}>
            {cooldown ? `Resend in ${cooldown}s` : "Resend code"}
          </button>
        </p>
      </div>
    </section>
  );
}
