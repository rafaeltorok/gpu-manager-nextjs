// Components
import Division from "../TableRows/Division";
import StandardRow from "../TableRows/StandardRow";

// TypeScript types
import type { GpuType } from "@/types/gpu";

interface SpecificationsProps {
  gpuData: GpuType;
  setGpuData: (data: GpuType) => void;
  editMode: boolean;
  gpuClass: string;
}

export default function Specifications({
  gpuData,
  setGpuData,
  editMode,
  gpuClass,
}: SpecificationsProps) {
  // Format the VRAM suffix in either MB or GB
  const vramToDisplay =
    gpuData.vram < 1 ? `${gpuData.vram * 1000}MB` : `${gpuData.vram}GB`;

  return (
    <div className="sm:flex sm:flex-col">
      <Division title="Specifications" />
      <StandardRow
        header="Cores"
        data={gpuData.cores}
        gpuClass={gpuClass}
        editMode={editMode}
        originalData={gpuData}
        name="cores"
        setData={setGpuData}
      />
      <StandardRow
        header="TMUs"
        data={gpuData.tmus}
        gpuClass={gpuClass}
        editMode={editMode}
        originalData={gpuData}
        name="tmus"
        setData={setGpuData}
      />
      <StandardRow
        header="ROPs"
        data={gpuData.rops}
        gpuClass={gpuClass}
        editMode={editMode}
        originalData={gpuData}
        name="rops"
        setData={setGpuData}
      />
      <StandardRow
        header="VRAM"
        data={`${vramToDisplay} ${gpuData.memtype}`}
        gpuClass={gpuClass}
        editMode={editMode}
        originalData={gpuData}
        name="vram"
        setData={setGpuData}
        step={0.001}
      />
      <StandardRow
        header="Bus Width"
        data={`${gpuData.bus} bit`}
        gpuClass={gpuClass}
        editMode={editMode}
        originalData={gpuData}
        name="bus"
        setData={setGpuData}
      />
    </div>
  );
}
