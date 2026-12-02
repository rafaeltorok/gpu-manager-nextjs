// Components
import Division from "@/components/gpu/TableRows/Division";
import ComparisonRow from "../parts/ComparisonRow";

interface CardClocks {
  baseclock: number;
  boostclock: number;
  memclock: number;
}

interface ClockSpeedsProps {
  firstGpuClockSpeeds: CardClocks;
  secondGpuClockSpeeds: CardClocks;
  firstGpuClass: string;
  secondGpuClass: string;
  editMode: boolean;
}

export default function ClockSpeeds({
  firstGpuClockSpeeds,
  secondGpuClockSpeeds,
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
        firstGpuDisplayData={`${firstGpuClockSpeeds.baseclock || "N/A"} MHz`}
        firstGpuValue={firstGpuClockSpeeds.baseclock}
        firstGpuClass={firstGpuClass}
        secondGpuDisplayData={`${secondGpuClockSpeeds.baseclock || "N/A"} MHz`}
        secondGpuValue={secondGpuClockSpeeds.baseclock}
        secondGpuClass={secondGpuClass}
        editMode={editMode}
      />

      {/* Boost Clock */}
      <ComparisonRow
        header="Boost Clock"
        firstGpuDisplayData={`${firstGpuClockSpeeds.boostclock || "N/A"} MHz`}
        firstGpuValue={firstGpuClockSpeeds.boostclock}
        firstGpuClass={firstGpuClass}
        secondGpuDisplayData={`${secondGpuClockSpeeds.boostclock || "N/A"} MHz`}
        secondGpuValue={secondGpuClockSpeeds.boostclock}
        secondGpuClass={secondGpuClass}
        editMode={editMode}
      />

      {/* Memory Clock */}
      <ComparisonRow
        header="Memory Clock"
        firstGpuDisplayData={`${firstGpuClockSpeeds.memclock || "N/A"} Gbps effective`}
        firstGpuValue={firstGpuClockSpeeds.memclock}
        firstGpuClass={firstGpuClass}
        secondGpuDisplayData={`${secondGpuClockSpeeds.memclock || "N/A"} Gbps effective`}
        secondGpuValue={secondGpuClockSpeeds.memclock}
        secondGpuClass={secondGpuClass}
        editMode={editMode}
      />
    </div>
  );
}
