import "server-only";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// Adapted from Sandeep's ReadX project:
// - 6-digit OTP, valid 10 minutes (ReadX forgot-password flow)
// - Gmail via nodemailer with EMAIL_USER / EMAIL_PASS
// - Branded HTML email template (ReadX template.hbs, SkillBridge colours)
// Hardened for SkillBridge: OTP stored hashed, 5 attempts, 60s resend cooldown.

function adminApp() {
  if (getApps().length) return getApps()[0];
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

export const adminAuth = () => getAuth(adminApp());
export const adminDb = () => getFirestore(adminApp());

export const OTP_TTL_MS = 10 * 60 * 1000;
export const OTP_COOLDOWN_MS = 60 * 1000;
export const OTP_MAX_ATTEMPTS = 5;

export function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashOtp(email: string, otp: string) {
  const secret = process.env.OTP_SECRET || process.env.EMAIL_PASS || "skillbridge-otp";
  return crypto.createHash("sha256").update(`${email.toLowerCase()}:${otp}:${secret}`).digest("hex");
}

export async function sendOtpMail(email: string, otp: string, name?: string) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

  const html = `<!DOCTYPE html><html><body style="margin:0;padding:40px 20px;background:linear-gradient(135deg,#3eabe4,#1463e6 55%,#0b2a6b);font-family:'Segoe UI',Tahoma,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 25px 50px -12px rgba(11,42,107,.35)">
    <div style="background:linear-gradient(135deg,#3eabe4,#1463e6 55%,#0b2a6b);padding:44px 40px;text-align:center">
      <div style="font-size:40px">🤖</div>
      <h1 style="color:#fff;margin:10px 0 6px;font-size:28px">SkillBridge</h1>
      <p style="color:rgba(255,255,255,.9);margin:0">Your next interview starts here</p>
    </div>
    <div style="padding:44px 40px;text-align:center">
      <h2 style="color:#0b2a6b;margin:0 0 14px">Hello${name ? `, ${name}` : ""}! 👋</h2>
      <p style="color:#4a6899;line-height:1.7;margin:0 0 28px">Use this one-time code to verify your SkillBridge email address.</p>
      <div style="display:inline-block;background:#eaf3ff;border:2px dashed #1463e6;border-radius:16px;padding:18px 42px;font-size:36px;font-weight:800;letter-spacing:10px;color:#0b2a6b">${otp}</div>
      <p style="margin:26px 0 0"><span style="background:#fef3c7;color:#92400e;font-weight:600;font-size:14px;border-radius:12px;padding:10px 18px">⏰ This code expires in 10 minutes</span></p>
      <p style="color:#94a3b8;font-size:14px;line-height:1.6;margin:28px 0 0">If you didn't create a SkillBridge account, you can safely ignore this email.</p>
    </div>
    <div style="background:#f4f9ff;padding:24px 40px;text-align:center;color:#94a3b8;font-size:13px">© SkillBridge — AI Mock Interviews</div>
  </div></body></html>`;

  await transporter.sendMail({
    from: `"SkillBridge" <${process.env.EMAIL_USER}>`,
    replyTo: process.env.EMAIL_USER,
    to: email,
    subject: "Your SkillBridge verification code",
    text: `Your SkillBridge verification code is ${otp}. It is valid for 10 minutes.`,
    html,
  });
}
