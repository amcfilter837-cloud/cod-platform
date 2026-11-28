import type { APIRoute } from "astro";
import { forwardStoreRma } from "@/theme/sdk";

export const POST: APIRoute = ({ request }) => forwardStoreRma("/lookup", request);
