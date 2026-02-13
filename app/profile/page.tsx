import { MiniAppGuard } from "@/src/components/miniapp-guard";
import { ProfileForm } from "@/src/components/profile-form";

export default function ProfilePage() {
  return (
    <MiniAppGuard>
      <ProfileForm />
    </MiniAppGuard>
  );
}
