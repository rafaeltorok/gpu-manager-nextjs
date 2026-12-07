import type { GpuType } from "@/types/gpu";

interface TitleProps {
  gpuData: GpuType;
  setGpuData: (data: GpuType) => void;
  editMode: boolean;
  gpuClass: string;
}

export default function Title({
  gpuData,
  setGpuData,
  editMode,
  gpuClass,
}: TitleProps) {
  return (
    <div
      aria-label="Data table title"
      className={`
        bg-black/25
        p-5
        text-2xl font-extrabold
        ${gpuClass}
        rounded-tl-xl rounded-tr-xl
        text-center
      `}
    >
      {editMode ? (
        <div
          className={`
            flex flex-col sm:flex-row
            w-full
            mx-auto my-0
            text-white
          `}
        >
          <input
            name="manufacturer"
            className="bg-black/50 text-center sm:w-1/3 border-1 border-gray-600 rounded h-[50px] sm:h-[40px]"
            type="text"
            value={gpuData.manufacturer || ""}
            onChange={(e) => {
              if (e.target.value.trim() !== "") {
                setGpuData({
                  ...gpuData,
                  manufacturer: e.target.value.trimStart(),
                });
              }
            }}
          />
          <input
            name="gpuline"
            className="bg-black/50 text-center sm:w-1/3 border-1 border-gray-600 rounded h-[50px] sm:h-[40px]"
            type="text"
            value={gpuData.gpuline || ""}
            onChange={(e) =>
              setGpuData({ ...gpuData, gpuline: e.target.value.trimStart() })
            }
          />
          <input
            name="model"
            className="bg-black/50 text-center sm:w-1/3 border-1 border-gray-600 rounded h-[50px] sm:h-[40px]"
            type="text"
            value={gpuData.model || ""}
            onChange={(e) => {
              if (e.target.value.trim() !== "") {
                setGpuData({ ...gpuData, model: e.target.value.trimStart() });
              }
            }}
          />
        </div>
      ) : (
        <div className="text-3xl">
          {gpuData.manufacturer} {gpuData.gpuline} {gpuData.model}
        </div>
      )}
    </div>
  );
}
