import { Hero } from "@/components/sections/Hero";
import { Projects } from "@/components/sections/Projects";
import { Journal } from "@/components/sections/Journal";
import { Contact } from "@/components/sections/Contact";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Hero />
      <Projects />
      <Journal />
      <Contact />
    </div>
  );
}
