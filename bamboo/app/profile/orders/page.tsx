import { SiteShell } from "@/components/layout/site-shell";
import { CustomerOrders } from "@/components/profile/customer-orders";
import { ProfileLayout } from "@/components/profile/profile-layout";

export default function ProfileOrdersPage() {
  return (
    <SiteShell>
      <ProfileLayout active="orders">
        <CustomerOrders mode="all" />
      </ProfileLayout>
    </SiteShell>
  );
}
