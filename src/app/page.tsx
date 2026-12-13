import { Hero } from "@/components/home/Hero";
import { BuildOrder } from "@/components/home/BuildOrder";
import { AllProducts } from "@/components/home/AllProducts";
import { RangeSection } from "@/components/home/RangeSection";

export default function Home() {
  return (
    <>
      <Hero />
      <BuildOrder />
      <AllProducts />
      <RangeSection />
    </>
  );
}
