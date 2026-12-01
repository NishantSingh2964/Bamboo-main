import { SignIn } from "@clerk/nextjs";
import { SiteShell } from "@/components/layout/site-shell";

export default function SignInPage() {
  return (
    <SiteShell minimalNav>
      <main className="flex flex-1 justify-center bg-cream px-4 py-12">
        <SignIn
          path="/sign-in"
          routing="path"
          appearance={{ elements: { footerAction: { display: "none" } } }}
        />
      </main>
    </SiteShell>
  );
}
