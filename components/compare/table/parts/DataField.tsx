interface DataFieldProps {
  value: string;
  gpuClass: string;
}

export default function Data({ value, gpuClass }: DataFieldProps) {
  return (
    <div
      aria-label="Comparison data field"
      className={`${gpuClass} w-1/4 p-2`}
    >
      {value}
    </div>
  );
}
