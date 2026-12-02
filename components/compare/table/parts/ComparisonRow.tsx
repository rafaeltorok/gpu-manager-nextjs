// Components
import Header from "./Header";
import DataField from "./DataField";
import PercentageDifference from "./PercentageDifference";

// TypeScript Types
interface ComparisonRowProps {
  header: string;
  firstGpuDisplayData: string;
  firstGpuValue: number | undefined;
  firstGpuClass: string;
  secondGpuDisplayData: string;
  secondGpuValue: number | undefined;
  secondGpuClass: string;
  editMode: boolean;
}

export default function ComparisonRow({
  header,
  firstGpuDisplayData,
  firstGpuValue,
  firstGpuClass,
  secondGpuDisplayData,
  secondGpuValue,
  secondGpuClass,
  editMode,
}: ComparisonRowProps) {
  return (
    <div
      aria-label="Comparison row"
      className="flex mx-auto text-center align-center"
    >
      <Header header={header} />

      {/* Control if a standard read only field or an input field, should be rendered depending on the current mode */}
      {editMode ? (
        <>
          {header === "Boost Clock" && (
            <>
              {/* if Edit mode is true, and it is the Boost Clock row, render an input field */}
              <input
                name="f-boostclock"
                type="number"
                defaultValue={firstGpuValue || ""}
                className="w-1/4 p-2"
              />
              <input
                name="s-boostclock"
                type="number"
                defaultValue={secondGpuValue || ""}
                className="w-1/4 p-2"
              />
            </>
          )}

          {header === "Memory Clock" && (
            <>
              {/* if Edit mode is true, and it is the Memory Clock row, render an input field */}
              <input
                name="f-memclock"
                type="number"
                step={0.001}
                defaultValue={firstGpuValue || ""}
                className="w-1/4 p-2"
              />
              <input
                name="s-memclock"
                type="number"
                step={0.001}
                defaultValue={secondGpuValue || ""}
                className="w-1/4 p-2"
              />
            </>
          )}

          {header !== "Boost Clock" && header !== "Memory Clock" && (
            <>
              {/* For all of the non-editable data, render a standard read only row */}
              <DataField value={firstGpuDisplayData} gpuClass={firstGpuClass} />
              <DataField
                value={secondGpuDisplayData}
                gpuClass={secondGpuClass}
              />
            </>
          )}
        </>
      ) : (
        <>
          {/* if Edit mode is false, render a standard read only data row */}
          <DataField value={firstGpuDisplayData} gpuClass={firstGpuClass} />
          <DataField value={secondGpuDisplayData} gpuClass={secondGpuClass} />
        </>
      )}

      <PercentageDifference
        firstValue={firstGpuValue || 0}
        secondValue={secondGpuValue || 0}
      />
    </div>
  );
}
