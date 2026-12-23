import { NextResponse } from "next/server";
import { adminAuth, adminDb, generateOtp, hashOtp, sendOtpMail, OTP_TTL_MS, OTP_COOLDOWN_MS } from "@/lib/email-otp";

export async function POST(req: Request) {
  try {
    const { email, name } = await req.json();
    if (!email || typeof email !== "string") {
      return NextResponse.json({ success: false, message: "Email is required" }, { status: 400 });
    }
    const cleanEmail = email.trim().toLowerCase();

    let user;
    try {
      user = await adminAuth().getUserByEmail(cleanEmail);
    } catch {
      // Do not reveal whether the account exists.
      return NextResponse.json({ success: true, message: "If the account exists, a code has been sent." });
    }
    if (user.emailVerified) {
      return NextResponse.json({ success: true, alreadyVerified: true, message: "Email already verified. Please sign in." });
    }

    const ref = adminDb().collection("emailOtps").doc(user.uid);
    const existing = await ref.get();
    const lastSent = existing.data()?.lastSentAt as number | undefined;
    if (lastSent && Date.now() - lastSent < OTP_COOLDOWN_MS) {
      const wait = Math.ceil((OTP_COOLDOWN_MS - (Date.now() - lastSent)) / 1000);
      return NextResponse.json({ success: false, message: `Please wait ${wait}s before requesting a new code.` }, { status: 429 });
    }

    const otp = generateOtp();
    await ref.set({
      email: cleanEmail,
      otpHash: hashOtp(cleanEmail, otp),
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
      lastSentAt: Date.now(),
    });
    await sendOtpMail(cleanEmail, otp, name || user.displayName || undefined);

    return NextResponse.json({ success: true, message: "Verification code sent to your email." });
  } catch (error: any) {
    console.error("send-otp error", error);
    return NextResponse.json({ success: false, message: `Could not send verification code: ${error?.code || error?.message || "unknown error"}` }, { status: 500 });
  }
}
