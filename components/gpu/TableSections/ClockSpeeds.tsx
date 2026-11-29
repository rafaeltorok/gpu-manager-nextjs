// Components
import Division from "../TableRows/Division";
import StandardRow from "../TableRows/StandardRow";

// TypeScript types
import type { GpuType } from "@/types/gpu";

interface ClockSpeedsProps {
  gpuData: GpuType;
  setGpuData: (data: GpuType) => void;
  editMode: boolean;
  overrideMode: boolean;
  gpuClass: string;
}

export default function ClockSpeeds({
  gpuData,
  setGpuData,
  editMode,
  overrideMode,
  gpuClass,
}: ClockSpeedsProps) {
  return (
    <div className="sm:flex sm:flex-col">
      <Division title="Clock Speeds" />
      <StandardRow
        header="Base Clock"
        data={`${gpuData.baseclock} MHz`}
        gpuClass={gpuClass}
        editMode={editMode}
        originalData={gpuData}
        name="baseclock"
        setData={setGpuData}
      />
      <StandardRow
        header="Boost Clock"
        data={`${gpuData.boostclock} MHz`}
        gpuClass={gpuClass}
        editMode={editMode}
        overrideMode={overrideMode}
        originalData={gpuData}
        name="boostclock"
        setData={setGpuData}
      />
      <StandardRow
        header="Memory Clock"
        data={`${gpuData.memclock} Gbps effective`}
        gpuClass={gpuClass}
        editMode={editMode}
        overrideMode={overrideMode}
        originalData={gpuData}
        name="memclock"
        setData={setGpuData}
        step={0.001}
      />
    </div>
  );
}
