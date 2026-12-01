// Components
import Division from "@/components/gpu/TableRows/Division";
import ComparisonRow from "../parts/ComparisonRow";

// TypeScript types
import type { GpuType } from "@/types/gpu";

interface ClockSpeedsProps {
  firstGpuData: GpuType | undefined;
  secondGpuData: GpuType | undefined;
  firstGpuClass: string;
  secondGpuClass: string;
  editMode: boolean;
}

export default function ClockSpeeds({
  firstGpuData,
  secondGpuData,
  firstGpuClass,
  secondGpuClass,
  editMode,
}: ClockSpeedsProps) {
  return (
    <div>
      <Division title="Clock Speeds" />
      {/* Base Clock */}
      <ComparisonRow
        header="Base Clock"
        firstGpuDisplayData={`${firstGpuData?.baseclock || "N/A"} MHz`}
        firstGpuValue={firstGpuData?.baseclock}
        firstGpuClass={firstGpuClass}
        secondGpuDisplayData={`${secondGpuData?.baseclock || "N/A"} MHz`}
        secondGpuValue={secondGpuData?.baseclock}
        secondGpuClass={secondGpuClass}
        editMode={editMode}
      />

      {/* Boost Clock */}
      <ComparisonRow
        header="Boost Clock"
        firstGpuDisplayData={`${firstGpuData?.boostclock || "N/A"} MHz`}
        firstGpuValue={firstGpuData?.boostclock}
        firstGpuClass={firstGpuClass}
        secondGpuDisplayData={`${secondGpuData?.boostclock || "N/A"} MHz`}
        secondGpuValue={secondGpuData?.boostclock}
        secondGpuClass={secondGpuClass}
        editMode={editMode}
      />

      {/* Memory Clock */}
      <ComparisonRow
        header="Memory Clock"
        firstGpuDisplayData={`${firstGpuData?.memclock || "N/A"} Gbps effective`}
        firstGpuValue={firstGpuData?.memclock}
        firstGpuClass={firstGpuClass}
        secondGpuDisplayData={`${secondGpuData?.memclock || "N/A"} Gbps effective`}
        secondGpuValue={secondGpuData?.memclock}
        secondGpuClass={secondGpuClass}
        editMode={editMode}
      />
    </div>
  );
}
