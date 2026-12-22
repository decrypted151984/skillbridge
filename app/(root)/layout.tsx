import { ReactNode } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/actions/auth.action'
import BackgroundFX from "@/components/BackgroundFX";
import UserAvatar from "@/components/UserAvatar";
import SignOutButton from "@/components/SignOutButton";

const RootLayout = async ({ children }: { children: ReactNode }) => {
  const user = await getCurrentUser();
  if (!user) redirect('/sign-in');

  return (
    <div className="root-layout">
      <BackgroundFX />
      <nav className="flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Image src="/logo.svg" alt="Logo" width={38} height={32} />
          <h2 className="text-primary-100">SkillBridge</h2>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href="/profile"
            aria-label="Your profile"
            className="flex items-center gap-3 rounded-full py-1 pl-4 pr-1 transition-colors hover:bg-dark-200"
          >
            <span className="max-sm:hidden font-semibold capitalize text-light-100">
              {user.name}
            </span>
            <UserAvatar name={user.name} avatar={user.avatar} size={40} />
          </Link>
          <SignOutButton />
        </div>
      </nav>
      {children}
    </div>
  )
}

export default RootLayout