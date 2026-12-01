import Image from "next/image";
import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const highlights = [
  { title: "Thoughtful materials", detail: "Bamboo and natural textures, chosen with care.", icon: "leaf" },
  { title: "Made for everyday", detail: "Considered pieces for the rituals of home.", icon: "home" },
  { title: "Rewards that give back", detail: "A little VANA Coins thank-you with every order.", icon: "coin" },
] as const;

function FeatureIcon({ icon }: { icon: (typeof highlights)[number]["icon"] }) {
  const paths = {
    leaf: <><path d="M19 4C11 4 5 6.5 5 13a6 6 0 0 0 6 6c6.5 0 8-7 8-15Z"/><path d="M4 21c3-5 6-8 12-12"/></>,
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10Z"/><path d="M9 21v-7h6v7"/></>,
    coin: <><circle cx="12" cy="12" r="9"/><path d="M15 8.5c-.7-.8-1.7-1.2-3-1.2-1.7 0-2.8.8-2.8 2 0 3.5 5.8 1.2 5.8 4.8 0 1.4-1.2 2.4-3.1 2.4-1.4 0-2.5-.5-3.3-1.4M12 5.5v13"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">{paths[icon]}</svg>;
}

export default async function AdminAccessPage() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <main className="grid min-h-screen bg-[#f5f5ef] lg:grid-cols-[minmax(0,1fr)_minmax(480px,.96fr)]">
      <section className="relative isolate flex min-h-[640px] flex-col justify-between overflow-hidden bg-[#244936] px-6 py-8 text-white sm:px-10 sm:py-10 lg:min-h-screen lg:px-12 lg:py-12 xl:px-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_14%,rgba(117,157,116,.35),transparent_38%),radial-gradient(ellipse_at_90%_90%,rgba(190,137,87,.22),transparent_34%),linear-gradient(145deg,#315a45_0%,#244936_58%,#1c3a2d_100%)]" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-28 top-1/4 -z-10 h-80 w-80 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-[29%] -z-10 h-56 w-56 rounded-full border border-white/10" />
        <header className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex h-[70px] w-[190px] items-center justify-center rounded-2xl bg-[#fbfaf6] px-4 shadow-[0_10px_30px_rgba(10,30,20,.18)]"><Image src="/logo2.png" alt="VANA — Better Living, Naturally" width={460} height={195} priority className="h-auto w-full object-contain"/></div>
          <span className="rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[.16em] text-white/80">Admin portal</span>
        </header>
        <div className="relative z-10 mx-auto w-full max-w-2xl py-12 lg:py-14">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[.19em] text-[#e7d6bb]"><span className="h-1.5 w-1.5 rounded-full bg-[#d0a56c]"/>Thoughtful living, thoughtfully managed</p>
          <h1 className="mt-6 max-w-xl font-serif text-4xl font-normal leading-[1.08] tracking-[-.035em] text-white sm:text-5xl xl:text-[3.5rem]">A more thoughtful way to care for your store.</h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-white/70 sm:text-base">Welcome to the VANA workspace. Manage the pieces, people, and small details that make a more considered home possible.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">{highlights.map((item)=><article key={item.title} className="rounded-2xl border border-white/12 bg-white/7 p-4 backdrop-blur-sm transition hover:border-white/20 hover:bg-white/10"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-[#e1c69c]"><FeatureIcon icon={item.icon}/></span><h2 className="mt-4 text-xs font-semibold text-white">{item.title}</h2><p className="mt-1.5 text-[10px] leading-5 text-white/60">{item.detail}</p></article>)}</div>
        </div>
        <footer className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/12 pt-5 text-[10px] text-white/45"><span>VANA HOMEWARE · MADE WITH INTENTION</span><span>Better living, naturally.</span></footer>
      </section>

      <section className="relative flex min-h-[650px] items-center justify-center overflow-hidden px-5 py-12 sm:px-9 lg:min-h-screen lg:px-10 xl:px-14">
        <Image src="/admin.png" alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" priority className="pointer-events-none object-cover opacity-65" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#f7f7f1]/55 via-[#f5f5ef]/45 to-[#e8eee5]/60" />
        <div className="relative z-10 w-full max-w-[520px]">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dbe5d8] bg-white/75 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[.17em] text-[#52745a]"><span className="h-1.5 w-1.5 rounded-full bg-[#bd8957]"/>Secure administrator access</p>
          <div className="mx-auto flex w-full justify-center">
            <SignIn routing="hash" forceRedirectUrl="/dashboard" appearance={{ variables: { colorPrimary: "#315a45" }, elements: { rootBox: { display: "flex", width: "100%", maxWidth: "100%", margin: "0 auto", justifyContent: "center" }, card: { width: "100%", maxWidth: "100%", minWidth: 0, margin: "0 auto" } } }} />
          </div>
          <p className="mt-5 text-center text-[10px] leading-5 text-[#879188]">New accounts can request admin access after signing in. The super administrator reviews each request.</p>
        </div>
        <span className="absolute bottom-5 right-6 text-[9px] tracking-[.14em] text-[#a0a99f] sm:right-10">VANA ADMIN · 2026</span>
      </section>
    </main>
  );
}




