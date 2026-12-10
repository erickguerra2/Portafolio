import SmoothScroll from "@/components/providers/SmoothScroll";
import ClientExperience from "@/components/ClientExperience";
import Navbar from "@/components/ui/Navbar";
import ScrollProgress from "@/components/ui/ScrollProgress";
import ApodPanel from "@/components/ui/ApodPanel";
import WarpFlash from "@/components/ui/WarpFlash";
import LaunchAct from "@/components/sections/LaunchAct";
import OrbitAct from "@/components/sections/OrbitAct";
import WarpAct from "@/components/sections/WarpAct";
import OceanAct from "@/components/sections/OceanAct";
import HomeAct from "@/components/sections/HomeAct";
import { ACTS, type Act } from "@/lib/acts";

const SECTIONS: Record<string, (props: { act: Act }) => React.ReactNode> = {
  despegue: LaunchAct,
  orbita: OrbitAct,
  warp: WarpAct,
  oceano: OceanAct,
  hogar: HomeAct,
};

export default function Home() {
  return (
    <SmoothScroll trackSelector="#journey">
      <ClientExperience />
      <WarpFlash />
      <Navbar />

      <main id="journey" className="relative">
        {ACTS.map((act) => {
          const Section = SECTIONS[act.id];
          return <Section key={act.id} act={act} />;
        })}
      </main>

      <ApodPanel />
      <ScrollProgress />
    </SmoothScroll>
  );
}
