import type { currentUser } from "@clerk/nextjs/server";
import { AtSign, CalendarDays, Clock3, Mail, Phone, UserRound } from "lucide-react";
import { SavedShippingDetails } from "@/components/profile/saved-shipping-details";

type ClerkUser = Awaited<ReturnType<typeof currentUser>>;

function formatDate(value: number | null | undefined, includeTime = false): string {
  if (!value) {
    return "Not available";
  }

  return includeTime
    ? new Date(value).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
    : new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function PersonalDetails({ user }: { user: ClerkUser }) {
  const details = [
    { label: "First name", value: user?.firstName ?? "Not set", icon: UserRound },
    { label: "Last name", value: user?.lastName ?? "Not set", icon: UserRound },
    { label: "Username", value: user?.username ? `@${user.username}` : "Not set", icon: AtSign },
    { label: "Primary email", value: user?.primaryEmailAddress?.emailAddress ?? "Not added", icon: Mail },
    { label: "Primary phone", value: user?.primaryPhoneNumber?.phoneNumber ?? "Not added", icon: Phone },
    { label: "Account created", value: formatDate(user?.createdAt), icon: CalendarDays },
    { label: "Last sign-in", value: formatDate(user?.lastSignInAt, true), icon: Clock3 },
  ];

  return (
    <section className="rounded-3xl border border-primary/10 bg-gradient-to-br from-white via-white to-leaf/35 p-5 shadow-md shadow-primary/5 sm:p-7">
      <div className="border-b border-primary/10 pb-5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-white shadow-sm">
            <UserRound className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Your Clerk account</p>
            <h2 className="mt-1 font-serif text-2xl text-text">Personal details</h2>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">These details are read from your signed-in Clerk account.</p>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        {details.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl bg-cream/70 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
              <Icon className="h-4 w-4 text-primary" />
              {label}
            </dt>
            <dd className="mt-2 break-words text-sm font-medium text-text">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 rounded-xl border border-primary/5 bg-white/70 px-4 py-3 text-xs leading-5 text-muted">
        To update your name, username, email, or phone, use <span className="font-semibold text-text">Manage account</span> in the Clerk profile menu.
      </p>

      <SavedShippingDetails />
    </section>
  );
}
