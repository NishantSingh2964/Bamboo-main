import { currentUser } from "@clerk/nextjs/server";
import { SiteShell } from "@/components/layout/site-shell";
import { ProfileLayout } from "@/components/profile/profile-layout";
import { PersonalDetails } from "@/components/profile/personal-details";

export default async function ProfileDetailsPage() {
  const user = await currentUser();

  return (
    <SiteShell>
      <ProfileLayout active="details" user={user}>
        <PersonalDetails user={user} />
      </ProfileLayout>
    </SiteShell>
  );
}
