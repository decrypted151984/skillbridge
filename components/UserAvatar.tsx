import RobotAvatar from "@/components/RobotAvatar";
import { isValidAvatar } from "@/lib/avatars";

interface UserAvatarProps {
    name: string;
    avatar?: string | null;
    size?: number;
}

const UserAvatar = ({ name, avatar, size = 120 }: UserAvatarProps) => {
    if (isValidAvatar(avatar)) {
        return <RobotAvatar id={avatar} size={size} />;
    }

    return (
        <div
            className="rounded-full blue-gradient flex shrink-0 items-center justify-center font-semibold text-dark-100"
            style={{ width: size, height: size, fontSize: size / 3 }}
        >
            {name.charAt(0).toUpperCase()}
        </div>
    );
};

export default UserAvatar;