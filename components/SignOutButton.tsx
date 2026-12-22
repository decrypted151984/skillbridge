"use client";

import { useRouter } from "next/navigation";
import { auth } from "@/firebase/client";
import { signOut } from "@/lib/actions/auth.action";

const SignOutButton = () => {
  const router = useRouter();

  const onSignOut = async () => {
    await signOut();       // clears the server session cookie
    await auth.signOut();  // clears the browser Firebase session
    router.push("/sign-in");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={onSignOut}
      className="btn-secondary flex items-center justify-center text-sm"
    >
      Sign out
    </button>
  );
};

export default SignOutButton;