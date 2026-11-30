import WispHero from "@/components/WispHero";
import AssetVault from "@/components/AssetVault";
import WorkList from "@/components/WorkList";
import Process from "@/components/Process";
import HomeEnding from "@/components/HomeEnding";
import { ServiceCards, Statement, HomeWorkHead, AllWorksLink } from "@/components/HomeSections";
import { getAllProjects } from "@/lib/projects";
import { getHomeSettings } from "@/lib/home";

export default function HomePage() {
  const projects = getAllProjects().filter((p) => p.stage !== "soon");
  const home = getHomeSettings();

  return (
    <>
      <WispHero />
      <ServiceCards />
      <Statement />
      <Process image={home.image} imageAlt={home.alt} />

      <section id="work" className="container-studio sec scroll-mt-20">
        <HomeWorkHead count={projects.length} />
        <WorkList projects={projects} view="rows" />
        <AllWorksLink />
      </section>

      <AssetVault num={2} />

      <HomeEnding />
    </>
  );
}
