import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/actions/auth.action";
import { getProfileStats } from "@/lib/actions/profile.action";
import ProfileForms from "@/components/ProfileForms";
import AvatarPicker from "@/components/AvatarPicker";
import UserAvatar from "@/components/UserAvatar";
import CountUp from "@/components/CountUp";

const Page = async () => {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const stats = await getProfileStats(user.id);

  const items = [
    { label: "Interviews created", value: stats.interviewsCreated },
    { label: "Interviews taken", value: stats.interviewsCompleted },
    { label: "Average score", value: stats.averageScore },
    { label: "Best score", value: stats.bestScore },
  ];

  return (
    <section className="flex flex-col gap-8 max-w-3xl w-full mx-auto">
      <div className="flex items-center gap-5">
        <UserAvatar name={user.name} avatar={user.avatar} size={80} />
        <div>
          <h2 className="capitalize">{user.name}</h2>
          <p>{user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((item, i) => (
          <div
            key={item.label}
            className="stat-card dark-gradient rounded-2xl p-5 flex flex-col gap-1 border border-input transition-transform duration-300 hover:-translate-y-1"
            style={{ animationDelay: `${0.2 + i * 0.1}s` }}
          >
            <p className="text-sm">{item.label}</p>
            <h3 className="text-primary-200">
              {item.value === null ? "—" : <CountUp value={item.value} />}
            </h3>
          </div>
        ))}
      </div>

      <AvatarPicker current={user.avatar} />

      <ProfileForms name={user.name} email={user.email} />
    </section>
  );
};

export default Page;