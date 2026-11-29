import WispHero from "@/components/WispHero";
import AssetVault from "@/components/AssetVault";
import WorkList from "@/components/WorkList";
import Process from "@/components/Process";
import HomeEnding from "@/components/HomeEnding";
import { ServiceCards, Statement, HomeWorkHead } from "@/components/HomeSections";
import { getAllProjects, getYearRange } from "@/lib/projects";
import { getHomeSettings } from "@/lib/home";

export default function HomePage() {
  const projects = getAllProjects();
  const home = getHomeSettings();

  return (
    <>
      <WispHero />
      <ServiceCards />
      <Statement />
      <Process image={home.image} imageAlt={home.alt} />

      <section id="work" className="container-studio sec scroll-mt-20">
        <HomeWorkHead count={projects.length} yearRange={getYearRange(projects)} />
        <WorkList projects={projects} />
      </section>

      <AssetVault num={2} />

      <HomeEnding />
    </>
  );
}
