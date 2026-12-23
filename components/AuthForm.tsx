"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { z } from "zod"
import Link from "next/link"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import FormField from "@/components/FormField"
import { auth } from "@/firebase/client"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth"
import { signIn, signUp } from "@/lib/actions/auth.action"

const authFormSchema = (type: FormType) => {
  return z.object({
    name: type === 'sign-up' ? z.string().min(3) : z.string().optional(),
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters"),
  })
}

const AuthForm = ({ type }: { type: FormType }) => {
  const router = useRouter();
  const formSchema = authFormSchema(type);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      if (type === 'sign-up') {
        const { name, email, password } = values;
        const userCredentials = await createUserWithEmailAndPassword(auth, email, password);

        const result = await signUp({
          uid: userCredentials.user.uid,
          name: name!,
          email,
          password,
        })

        if (!result?.success) {
          toast.error(result?.message);
          return;
        }

        // ReadX-style email OTP verification
        const otpRes = await fetch('/api/auth/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, name }),
        });
        const otpData = await otpRes.json().catch(() => null);
        if (!otpRes.ok || !otpData?.success) {
          toast.error(otpData?.message ?? 'Account created, but verification email failed. Use Resend on the next screen.');
        } else {
          toast.success('Account created! Enter the 6-digit code sent to your email.');
        }
        router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
      } else {
        const { email, password } = values;
        const userCredentials = await signInWithEmailAndPassword(auth, email, password);

        // block sign-in until email is verified
        if (!userCredentials.user.emailVerified) {
          await fetch('/api/auth/send-otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          toast.error('Please verify your email first. We sent a 6-digit code to your inbox.');
          await auth.signOut();
          router.push(`/verify-otp?email=${encodeURIComponent(email)}`);
          return;
        }

        const idToken = await userCredentials.user.getIdToken();
        if (!idToken) {
          toast.error('Sign In failed.')
          return;
        }

        const result = await signIn({ email, idToken })
        if (!result?.success) {
          toast.error(result?.message ?? 'Sign In failed.');
          return;
        }

        toast.success('Sign in successfully.');
        router.push('/');
      }
    } catch (error: any) {
      console.log(error);
      switch (error?.code) {
        case 'auth/email-already-in-use':
          toast.error('This email is already registered. Please sign in instead.');
          break;
        case 'auth/invalid-credential':
        case 'auth/wrong-password':
        case 'auth/user-not-found':
          toast.error('Incorrect email or password.');
          break;
        case 'auth/weak-password':
          toast.error('Password is too weak. Use at least 6 characters.');
          break;
        case 'auth/too-many-requests':
          toast.error('Too many attempts. Please try again later.');
          break;
        default:
          toast.error('Something went wrong. Please try again.');
      }
    }
  }

  const isSignIn = type === 'sign-in';

  return (
    <section className={`liquid-auth ${isSignIn ? 'liquid-auth--sign-in' : 'liquid-auth--sign-up'}`}>
      <aside className="liquid-auth__panel">
        <div className="liquid-auth__brand">
          <Image src="/logo.svg" alt="SkillBridge logo" height={34} width={40} />
          <span>SkillBridge</span>
        </div>

        <div className="liquid-auth__panel-copy">
          <p className="liquid-auth__eyebrow">
            {isSignIn ? 'Welcome back' : 'Hello, friend'}
          </p>
          <h2>
            {isSignIn
              ? 'Your next interview starts here.'
              : 'Start practising with your AI interviewer.'}
          </h2>
          <p>
            {isSignIn
              ? 'Pick up your practice, review feedback, and walk in ready.'
              : 'Create your account and get instant, honest feedback after every mock interview.'}
          </p>
          <Link
            href={isSignIn ? '/sign-up' : '/sign-in'}
            className="liquid-auth__switch"
          >
            {isSignIn ? 'Create account' : 'Sign in'}
          </Link>
        </div>

        <div className="liquid-auth__orb liquid-auth__orb--one" aria-hidden="true" />
        <div className="liquid-auth__orb liquid-auth__orb--two" aria-hidden="true" />
        <svg
          className="liquid-auth__wave"
          viewBox="0 0 120 640"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0,0 C72,90 18,190 58,285 C96,375 28,470 72,640 L0,640 Z" />
        </svg>
      </aside>

      <div className="liquid-auth__form-wrap">
        <div className="liquid-auth__mobile-brand">
          <Image src="/logo.svg" alt="SkillBridge logo" height={32} width={38} />
          <span>SkillBridge</span>
        </div>

        <h1>{isSignIn ? 'Sign in' : 'Create account'}</h1>
        <p className="liquid-auth__subtitle">
          Practice job interviews with AI and get instant feedback.
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="liquid-auth__form form">
            {!isSignIn && (
              <FormField
                control={form.control}
                name="name"
                label="Full name"
                placeholder="Enter your name"
                type="text"
              />
            )}
            <FormField
              control={form.control}
              name="email"
              label="Email address"
              placeholder="Enter your email"
              type="email"
            />
            <FormField
              control={form.control}
              name="password"
              label="Password"
              placeholder="Enter your password"
              type="password"
            />

            {isSignIn && (
              <div className="liquid-auth__forgot">
                <Link href="/forgot-password">Forgot password?</Link>
              </div>
            )}

            <Button className="liquid-auth__submit" type="submit">
              {isSignIn ? 'Sign in' : 'Create account'}
            </Button>
          </form>
        </Form>

        <p className="liquid-auth__alternate">
          {isSignIn ? 'No account yet?' : 'Have an account already?'}
          <Link href={isSignIn ? '/sign-up' : '/sign-in'}>
            {isSignIn ? 'Sign up' : 'Sign in'}
          </Link>
        </p>
      </div>
    </section>
  )
}

export default AuthForm
