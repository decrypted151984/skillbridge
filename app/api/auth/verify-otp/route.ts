import { NextResponse } from "next/server";
import crypto from "crypto";
import { adminAuth, adminDb, hashOtp, OTP_MAX_ATTEMPTS } from "@/lib/email-otp";

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();
    if (!email || !otp) {
      return NextResponse.json({ success: false, message: "Email and OTP are required" }, { status: 400 });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    let user;
    try {
      user = await adminAuth().getUserByEmail(cleanEmail);
    } catch {
      return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });
    }
    if (user.emailVerified) {
      return NextResponse.json({ success: true, message: "Email already verified. Please sign in." });
    }

    const ref = adminDb().collection("emailOtps").doc(user.uid);
    const snap = await ref.get();
    const data = snap.data();
    if (!data) {
      return NextResponse.json({ success: false, message: "No OTP request found. Please request a new code." }, { status: 400 });
    }
    if (Date.now() > data.expiresAt) {
      await ref.delete();
      return NextResponse.json({ success: false, message: "OTP expired. Please request a new code." }, { status: 400 });
    }
    if ((data.attempts ?? 0) >= OTP_MAX_ATTEMPTS) {
      await ref.delete();
      return NextResponse.json({ success: false, message: "Too many wrong attempts. Please request a new code." }, { status: 429 });
    }

    const expected = Buffer.from(data.otpHash, "hex");
    const actual = Buffer.from(hashOtp(cleanEmail, cleanOtp), "hex");
    const matches = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);

    if (!matches) {
      await ref.update({ attempts: (data.attempts ?? 0) + 1 });
      return NextResponse.json({ success: false, message: "Invalid OTP. Please check and try again." }, { status: 400 });
    }

    await adminAuth().updateUser(user.uid, { emailVerified: true });
    await ref.delete();

    return NextResponse.json({ success: true, message: "Email verified successfully. Please sign in." });
  } catch (error: any) {
    console.error("verify-otp error", error);
    return NextResponse.json({ success: false, message: "Verification failed. Please try again." }, { status: 500 });
  }
}
