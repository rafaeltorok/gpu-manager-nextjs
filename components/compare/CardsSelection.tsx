"use client";

import { useState, useTransition } from "react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";

// Components
import SelectField from "./selection/SelectField";
import Notification from "../Notification";

// TypeScript types
import type { GpuType, MappedModel } from "@/types/gpu";

interface SelectionProps {
  gpus: GpuType[];
}

export default function Selection({ gpus }: SelectionProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  // Handle displaying a notification message while the comparison is loading
  const [isPending, startTransition] = useTransition();

  // Makes React control the value for the Combobox.Root element
  const [firstSelection, setFirstSelection] = useState(
    searchParams.get("first")?.toString() || "",
  );
  const [secondSelection, setSecondSelection] = useState(
    searchParams.get("second")?.toString() || "",
  );

  // Handle the cards selection after clicking on the "Confirm" button
  function handleSelection(formData: FormData) {
    const params = new URLSearchParams(searchParams);

    // Extract the slug values from the form
    const first = formData.get("first") as string;
    const second = formData.get("second") as string;

    // Set the params for the first card
    if (first) {
      params.set("first", first);
      setFirstSelection(first);
    }

    // Set the params for the second card
    if (second) {
      params.set("second", second);
      setSecondSelection(second);
    }

    // Add the slug values into the URL params
    startTransition(() => {
      replace(`${pathname}?${params.toString()}`);
    });
  }

  // Handle swapping the comparison cards when clicking on the "Swap" button
  function handleSwap() {
    const params = new URLSearchParams(searchParams);

    // Backs up the original values
    const firstBackup = firstSelection;
    const secondBackup = secondSelection;

    // Swaps the current selection fields values
    setFirstSelection(secondBackup);
    setSecondSelection(firstBackup);

    // Swap the params values for both cards
    params.set("first", secondBackup);
    params.set("second", firstBackup);

    // Add the slug values into the URL params
    startTransition(() => {
      replace(`${pathname}?${params.toString()}`);
    });
  }

  // Generate an array containing only the slug value and full model name
  // of each card, for the select list presentation only
  const mappedModelNames: MappedModel[] = gpus.map((g) => ({
    slug: g.slug || "",
    model: `${g.manufacturer} ${g.gpuline} ${g.model}` || "",
  }));

  return (
    <header
      className="
        max-w-[400px]
        min-w-[300px]
        mx-auto
        mt-5
        mb-10
      "
    >
      <form
        aria-label="Cards comparison selection"
        action={handleSelection}
        className="
          flex flex-col
          align-left
          gap-2
          bg-black/50
          border-2 border-gray-700 rounded-xl
          p-5
        "
      >
        {/* Wrapper for the cards selection fields */}
        <div className="my-2 flex flex-col gap-3">
          {/* First card selection */}
          <SelectField
            mappedModelNames={mappedModelNames}
            order="first"
            label="First card:"
            selectOption={firstSelection}
            setSelection={setFirstSelection}
          />

          {/* Second card selection */}
          <SelectField
            mappedModelNames={mappedModelNames}
            order="second"
            label="Second card:"
            selectOption={secondSelection}
            setSelection={setSecondSelection}
          />
        </div>

        {/* Confirm button */}
        <button
          type="submit"
          className="
            h-[70px] sm:h-[50px]
            border-2 border-gray-600 rounded-xl
            p-2
            bg-black/50 hover:bg-gray-700 active:bg-gray-700
            cursor-pointer
          "
        >
          Confirm
        </button>

        {/* Swap button */}
        <button
          type="button"
          className="
            h-[70px] sm:h-[50px]
            border-2 border-gray-600 rounded-xl
            p-1
            bg-black/50 hover:bg-gray-700 active:bg-gray-700
            cursor-pointer
          "
          onClick={() => handleSwap()}
        >
          <span className="text-2xl">⇅</span> Swap
        </button>

        <Notification
          showMessage={isPending}
          message="Loading comparison, please wait..."
        />
      </form>
    </header>
  );
}
