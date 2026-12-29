import { notFound } from "next/navigation";
import Link from "next/link";

// Services
import { getGpu, getGpus } from "@/lib/data";

// Utils
import getManufacturerColor from "@/utils/getManufacturerColor";
import { mapSlugs } from "@/utils/slug";

// Components
import GpuTable from "@/components/gpu/GpuTable";

// TypeScript types
import type { Metadata } from "next";

// Generate a custom page title based on the model name
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const gpu = await getGpu(slug);

  // Guards against non-existing objects
  if (gpu) {
    return {
      title: `${gpu.model} | GPU Manager`,
    };
  } else {
    return {
      title: "GPU Manager",
    };
  }
}

// Server component
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{
    query?: string;
  }>;
}) {
  // Fetch the GPU from the database
  const { slug } = await params;
  const gpu = await getGpu(slug);

  // Handle invalid urls
  if (!gpu) notFound();

  // Extract the query search term
  const searchParamsPromise = await searchParams;
  const query = searchParamsPromise?.query?.trim() || "";

  // Fetch all available graphics cards for the arrows navigation
  let gpus = await getGpus();

  // Filter the GPU list based if there is a search query available
  if (query) {
    gpus = gpus.filter((g) => {
      return `${g.manufacturer} ${g.gpuline} ${g.model}`
        .toLowerCase()
        .includes(query.toLowerCase());
    });
  }

  // Insert a slug value inside of each GPU object
  const mappedSlugs = mapSlugs(gpus);

  // Get the index position for the current graphics card
  const currentIndex = mappedSlugs.findIndex((g) => g.id === gpu.id);

  // Determine the previous and next cards, if available
  let previous = null;
  let next = null;

  // Guards against invalid index entries
  if (currentIndex !== -1) {
    previous = mappedSlugs[currentIndex - 1] || null;
    next = mappedSlugs[currentIndex + 1] || null;
  }

  // Add the manufacturer color scheme to the data table
  const gpuClass = getManufacturerColor(
    `${gpu.manufacturer} ${gpu.gpuline} ${gpu.model}`,
  );

  return (
    <main>
      <section>
        <input type="hidden" name="id" value={gpu.id} />

        <GpuTable
          gpu={gpu}
          gpuClass={gpuClass}
          previous={previous}
          next={next}
          searchQuery={query}
        />
      </section>

      <Link
        href={query ? `/gpus?query=${encodeURIComponent(query)}` : "/gpus"}
        className="
          flex items-center justify-center
          w-[300px] h-[65px] sm:h-[50px]
          block
          mx-auto text-center
          py-2 mb-5 mt-2
          bg-black/50
          border-1 border-gray-700
          hover:bg-gray-900 active:bg-gray-900
          rounded-md
        "
      >
        Return
      </Link>
    </main>
  );
}
