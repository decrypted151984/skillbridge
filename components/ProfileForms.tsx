"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signInWithEmailAndPassword, updatePassword } from "firebase/auth";
import { auth } from "@/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfileName, deleteAccount } from "@/lib/actions/profile.action";
import { signOut } from "@/lib/actions/auth.action";

const inputClass =
  "bg-dark-200! rounded-full! min-h-12! px-5! placeholder:text-light-100!";
const labelClass = "text-light-100! font-normal!";

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="card-border w-full">
    <div className="card p-8 flex flex-col gap-5">
      <h3>{title}</h3>
      {children}
    </div>
  </div>
);

/* ---------- Edit name ---------- */
const NameSection = ({ initialName }: { initialName: string }) => {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const result = await updateProfileName(name);
    setSaving(false);

    if (result.success) {
      toast.success(result.message);
      router.refresh();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Panel title="Edit profile">
      <form onSubmit={onSave} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label className={labelClass}>Name</Label>
          <Input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
        </div>
        <Button className="btn-primary" type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </Panel>
  );
};

/* ---------- Change password ---------- */
const PasswordSection = ({ email }: { email: string }) => {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (next.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (next !== confirm) {
      toast.error("New passwords don't match.");
      return;
    }
    if (next === current) {
      toast.error("New password must be different from the current one.");
      return;
    }

    setSaving(true);
    try {
      // re-authenticate first, which Firebase requires for sensitive changes
      const cred = await signInWithEmailAndPassword(auth, email, current);
      await updatePassword(cred.user, next);
      toast.success("Password updated.");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (error: any) {
      switch (error?.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
          toast.error("Current password is incorrect.");
          break;
        case "auth/weak-password":
          toast.error("New password is too weak.");
          break;
        case "auth/too-many-requests":
          toast.error("Too many attempts. Please try again later.");
          break;
        default:
          toast.error("Could not update your password.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel title="Change password">
      <form onSubmit={onSave} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label className={labelClass}>Current password</Label>
          <Input type="password" className={inputClass} value={current}
            onChange={(e) => setCurrent(e.target.value)} placeholder="Current password" />
        </div>
        <div className="flex flex-col gap-2">
          <Label className={labelClass}>New password</Label>
          <Input type="password" className={inputClass} value={next}
            onChange={(e) => setNext(e.target.value)} placeholder="At least 6 characters" />
        </div>
        <div className="flex flex-col gap-2">
          <Label className={labelClass}>Confirm new password</Label>
          <Input type="password" className={inputClass} value={confirm}
            onChange={(e) => setConfirm(e.target.value)} placeholder="Repeat new password" />
        </div>
        <Button className="btn-primary" type="submit" disabled={saving}>
          {saving ? "Updating..." : "Update password"}
        </Button>
      </form>
    </Panel>
  );
};

/* ---------- Delete account ---------- */
const DeleteSection = ({ email }: { email: string }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const onDelete = async () => {
    setDeleting(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await cred.user.getIdToken(true);

      const result = await deleteAccount(idToken);
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      await auth.signOut();
      toast.success("Your account has been deleted.");
      router.push("/sign-up");
    } catch (error: any) {
      if (
        error?.code === "auth/invalid-credential" ||
        error?.code === "auth/wrong-password"
      ) {
        toast.error("Password is incorrect.");
      } else {
        toast.error("Could not delete your account.");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Panel title="Delete account">
      <p>
        This permanently deletes your login, your profile, the interviews you
        created and your feedback reports. It can&apos;t be undone.
      </p>

      {!open ? (
        <Button
          className="btn-disconnect w-fit"
          type="button"
          onClick={() => setOpen(true)}
        >
          Delete my account
        </Button>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label className={labelClass}>Your password</Label>
            <Input type="password" className={inputClass} value={password}
              onChange={(e) => setPassword(e.target.value)} placeholder="Confirm with your password" />
          </div>
          <div className="flex flex-col gap-2">
            <Label className={labelClass}>Type DELETE to confirm</Label>
            <Input className={inputClass} value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)} placeholder="DELETE" />
          </div>
          <div className="flex gap-3">
            <Button
              className="btn-disconnect"
              type="button"
              disabled={deleting || !password || confirmText !== "DELETE"}
              onClick={onDelete}
            >
              {deleting ? "Deleting..." : "Permanently delete"}
            </Button>
            <Button
              className="btn-secondary"
              type="button"
              onClick={() => { setOpen(false); setPassword(""); setConfirmText(""); }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </Panel>
  );
};

/* ---------- Sign out ---------- */
const SignOutButton = () => {
  const router = useRouter();

  const onSignOut = async () => {
    await signOut();
    await auth.signOut();
    router.push("/sign-in");
  };

  return (
    <Button className="btn-secondary w-fit" type="button" onClick={onSignOut}>
      Sign out
    </Button>
  );
};

const ProfileForms = ({ name, email }: { name: string; email: string }) => (
  <div className="flex flex-col gap-8">
    <NameSection initialName={name} />
    <PasswordSection email={email} />
    <DeleteSection email={email} />
    <SignOutButton />
  </div>
);

export default ProfileForms;