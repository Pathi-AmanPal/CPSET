import ConnectTiles from "@/components/sections/ConnectTiles";
import ContactPanel from "@/components/connect/ContactPanel";

export const metadata = {
  title: "Connect — CPSET",
  description:
    "Reach CPSET at Chandigarh University: join as a student member, partner with the centre, propose research or invite us for a workshop.",
};

export default function Page() {
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-black pt-16">
      <h1 className="sr-only">Connect with CPSET</h1>
      <ConnectTiles />
      <ContactPanel />
    </main>
  );
}
