import Nav from "@/components/nav";
import Hero from "@/components/hero";
import TrustBar from "@/components/trust-bar";
import Engines from "@/components/engines";
import Pipeline from "@/components/pipeline";
import Detection from "@/components/detection";
import Taxonomy from "@/components/taxonomy";
import Architecture from "@/components/architecture";
import Install from "@/components/install";
import Footer from "@/components/footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 overflow-x-hidden">
      <Nav />
      <Hero />
      <TrustBar />
      <Engines />
      <Pipeline />
      <Detection />
      <Taxonomy />
      <Architecture />
      <Install />
      <Footer />
    </main>
  );
}
