import { Suspense } from "react";
import { BrandChooser } from "@/components/home/BrandChooser";
import { Configurator } from "@/components/configurator/Configurator";
import { MarginTable } from "@/components/home/MarginTable";

export default function Home() {
  return (
    <>
      <BrandChooser />
      <Suspense fallback={<div id="configurator" className="mx-auto min-h-[600px] max-w-7xl px-4 py-14 sm:px-6" />}>
        <Configurator />
      </Suspense>
      <MarginTable />
    </>
  );
}
