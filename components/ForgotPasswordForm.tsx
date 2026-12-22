"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { toast } from "sonner"
import { sendPasswordResetEmail } from "firebase/auth"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import FormField from "@/components/FormField"
import { auth } from "@/firebase/client"

const formSchema = z.object({
  email: z.string().email("Enter a valid email address"),
})

const ForgotPasswordForm = () => {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "" },
  })

  async function onSubmit({ email }: z.infer<typeof formSchema>) {
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
    } catch (error: any) {
      // Don't reveal whether an email is registered
      if (error?.code === "auth/user-not-found") {
        setSent(true);
      } else if (error?.code === "auth/too-many-requests") {
        toast.error("Too many attempts. Please try again later.");
      } else {
        toast.error("Could not send the reset email. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card-border lg:min-w-141.5">
      <div className="flex flex-col gap-6 card py-14 px-10">
        <div className="flex flex-row gap-2 justify-center">
          <Image src="/logo.svg" alt="logo" height={32} width={38} />
          <h2 className="text-primary-100">SkillBridge</h2>
        </div>

        <h3>Reset your password</h3>

        {sent ? (
          <div className="flex flex-col gap-4">
            <p>
              If an account exists for that email, we&apos;ve sent a password
              reset link. Check your inbox (and your spam folder).
            </p>
            <Link href="/sign-in" className="btn-primary text-center py-2">
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <p>Enter your email and we&apos;ll send you a link to reset your password.</p>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6 form">
                <FormField
                  control={form.control}
                  name="email"
                  label="Email"
                  placeholder="Enter your email"
                  type="email"
                />
                <Button className="btn" type="submit" disabled={loading}>
                  {loading ? "Sending..." : "Send reset link"}
                </Button>
              </form>
            </Form>
            <p className="text-center">
              Remembered it?
              <Link href="/sign-in" className="font-bold text-user-primary ml-1">
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}

export default ForgotPasswordForm