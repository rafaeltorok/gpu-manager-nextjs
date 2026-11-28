import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";

// Mongoose model
import Gpu from "@/lib/models/gpu";

// Clear all data from the test database
export async function POST() {
  try {
    // Check if the server is running on test mode first
    if (process.env.TEST === "true" || process.env.E2E === "true") {
      // Connect to the MongoDB database
      await connectToDatabase();

      // Remove all items from the database
      await Gpu.deleteMany({});

      // Send a response status code
      // 204 status code does not allow a null response body when using NextResponse.json
      return new Response(null, { status: 204 });
    } else {
      // Send a response status code
      return NextResponse.json(
        { error: "Route available only during test mode" },
        { status: 404 },
      );
    }
  } catch (err: unknown) {
    if (err instanceof Error) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: String(err) }, { status: 400 });
  }
}
