"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import RobotAvatar from "@/components/RobotAvatar";
import { ROBOT_AVATARS, isValidAvatar } from "@/lib/avatars";
import { updateAvatar } from "@/lib/actions/profile.action";

const AvatarPicker = ({ current }: { current?: string | null }) => {
  const router = useRouter();
  const initial = isValidAvatar(current) ? current : null;

  const [selected, setSelected] = useState<string>(initial ?? ROBOT_AVATARS[0].id);
  const [savedId, setSavedId] = useState<string | null>(initial);
  const [saving, setSaving] = useState(false);

  const preset = ROBOT_AVATARS.find((a) => a.id === selected) ?? ROBOT_AVATARS[0];

  const onSave = async () => {
    setSaving(true);
    const result = await updateAvatar(selected);
    setSaving(false);

    if (result.success) {
      setSavedId(selected);
      toast.success(result.message);
      router.refresh(); // updates the navbar avatar too
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="card-border w-full">
      <div className="card p-8 flex flex-col gap-6">
        <h3>Choose your avatar</h3>

        <div className="flex flex-col sm:flex-row items-center gap-8">
          <div className="flex flex-col items-center gap-2">
            <RobotAvatar id={selected} size={112} />
            <p className="text-sm">{preset.name}</p>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
            {ROBOT_AVATARS.map((a) => (
              <button
                key={a.id}
                type="button"
                title={a.name}
                aria-label={`Select ${a.name}`}
                aria-pressed={selected === a.id}
                onClick={() => setSelected(a.id)}
                className={`cursor-pointer rounded-full p-1 transition-transform hover:scale-110 ${
                  selected === a.id
                    ? "ring-2 ring-primary-200 scale-105"
                    : "ring-1 ring-transparent"
                }`}
              >
                <RobotAvatar id={a.id} size={56} />
              </button>
            ))}
          </div>
        </div>

        <Button
          className="btn-primary"
          type="button"
          onClick={onSave}
          disabled={saving || selected === savedId}
        >
          {saving ? "Saving..." : "Save avatar"}
        </Button>
      </div>
    </div>
  );
};

export default AvatarPicker;