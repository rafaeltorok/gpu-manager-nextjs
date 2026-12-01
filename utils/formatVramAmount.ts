import type { NewGpu, GpuType } from "@/types/gpu";

// Format the VRAM suffix in either MB or GB
export default function formatVramAmount(gpu: NewGpu | GpuType) {
  return gpu.vram < 1 ? `${gpu.vram * 1000}MB` : `${gpu.vram}GB`;
}
