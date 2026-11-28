import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "GPU Manager",
};

export default function Home() {
  return (
    <div className="mx-auto text-center">
      <header>
        <h1 className="text-2xl font-bold p-10">GPU Manager</h1>
      </header>

      <main>
        <section className="w-[80%] min-w-[300px] max-w-[400px] mx-auto">
          Full-stack Next.js + MongoDB web application
          <p className="font-bold text-left mt-6">Features:</p>
          <ul className="list-disc mx-auto text-left">
            <li>Add your favorite graphics cards to the list</li>
            <li>Edit and remove any card you want</li>
            <li>
              Calculate the Theoretical performance for any modern graphics card
              (FP32(float), Texture rate, Pixel rate and Memory bandwidth)
            </li>
            <li>Compare two graphics cards against each other</li>
          </ul>
        </section>

        <br />

        <footer>
          <p>
            <em className="text-gray-500">
              Developed by Rafael G. Torok (2026).{" "}
              <Link target="_blank" href={"https://github.com/rafaeltorok"}>
                Github profile⇗
              </Link>
            </em>
          </p>
        </footer>
      </main>
    </div>
  );
}
