import { redirect } from "next/navigation";

// Services
import { getGpus } from "@/lib/data";

// Components
import SearchBar from "@/components/SearchBar";
import ListContainer from "@/components/ListContainer";
import Limit from "@/components/Limit";

// TypeScript types
import type { GpuType } from "@/types/gpu";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GPUs | GPU Manager",
};

export default async function Page(props: {
  searchParams?: Promise<{
    query?: string;
    page?: string;
    limit?: string;
  }>;
}) {
  // Fetch all graphics cards from the database
  const gpus: GpuType[] = await getGpus();
  let filteredGpus: GpuType[] = gpus;

  // Extract the query search term
  const searchParams = await props.searchParams;
  const query = searchParams?.query;
  const itemsPerPage = Number(searchParams?.limit) || 8;

  // Guards against invalid limit params values
  if (itemsPerPage < 3 || itemsPerPage > 10) {
    // Insert the default limit value into the url
    redirect("/gpus?page=1&limit=8");
  }

  // If the database is empty, display a proper message
  if (gpus.length === 0 && !query) {
    return (
      <h3 className="text-center text-xl font-bold mt-10">
        No graphics cards are available
      </h3>
    );
  }

  // Filter the list if there is a search term
  if (query) {
    filteredGpus = gpus.filter((g) => {
      return `${g.manufacturer} ${g.gpuline} ${g.model}`
        .toLowerCase()
        .includes(query.toLowerCase());
    });
  }

  // Define the amount of pages to be displayed
  const totalPages = Math.ceil(filteredGpus.length / itemsPerPage);

  // Get the current page number
  const requestedPage = Number(searchParams?.page);
  const currentPage =
    Number.isInteger(requestedPage) &&
    requestedPage > 0 &&
    requestedPage <= totalPages
      ? requestedPage
      : 1;

  // Define the offset
  const offset = (currentPage - 1) * itemsPerPage;
  const endIndex = offset + itemsPerPage;

  // Divide the amount of cards based on the pagination number
  const paginatedGpus = filteredGpus.slice(offset, endIndex);

  return (
    <main className="my-2 text-center">
      {/* Cards per page selector */}
      <Limit />

      <SearchBar />

      {/* Graphics cards counter / Search results found */}
      <div className="max-w-[350px] mx-auto my-2">
        {query?.trim() ? (
          <p>Search results: {filteredGpus.length}</p>
        ) : (
          <p>Available graphics cards: {gpus.length}</p>
        )}
      </div>

      {/* Displays the list container, or an UI message when no cards are available */}
      {filteredGpus.length === 0 ? (
        <h3 className="text-center text-xl font-bold mt-10">
          No graphics cards were found...
        </h3>
      ) : (
        <ListContainer
          paginatedGpus={paginatedGpus}
          currentPage={currentPage}
          totalPages={totalPages}
          searchQuery={query}
        />
      )}
    </main>
  );
}
