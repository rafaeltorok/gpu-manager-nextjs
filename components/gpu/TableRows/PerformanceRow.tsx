interface ComponentProps {
  header: string;
  data: string;
  gpuClass: string;
}

export default function PerformanceRow({
  header,
  data,
  gpuClass,
}: ComponentProps) {
  return (
    <div aria-label="Data table row" className="flex w-full sm:flex-1">
      <div
        aria-label="Data table row label"
        className="flex items-center text-left font-normal bg-[#252525]/50 border-1 border-gray-600 px-2 py-1 w-2/5 h-[50px] sm:h-full overflow-hidden"
      >
        {header}
      </div>
      <div
        aria-label="Data table row value"
        className={`flex items-center text-left font-bold bg-black/50 border-1 border-gray-600 px-2 py-1 w-3/5 h-[50px] sm:h-full overflow-hidden`}
      >
        <span className={`${gpuClass}`}>{String(data)}</span>
      </div>
    </div>
  );
}
