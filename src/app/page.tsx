import { ClassifyDesign } from "@/components/ClassifyDesign";
import { DesignScaler } from "@/components/DesignScaler";

export default function Home() {
  return (
    <main className="page-shell flex min-h-screen w-full justify-center bg-[#9E6238]">
      <DesignScaler>
        <ClassifyDesign />
      </DesignScaler>
    </main>
  );
}
