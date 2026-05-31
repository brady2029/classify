import { ClassifyDesign } from "@/components/ClassifyDesign";
import { DesignScaler } from "@/components/DesignScaler";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full justify-center overflow-x-hidden bg-[#9E6238]">
      <DesignScaler>
        <ClassifyDesign />
      </DesignScaler>
    </main>
  );
}
