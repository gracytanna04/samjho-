// POST /api/stt — speech to text through Sarvam. See src/server/speech/handlers.ts.
import { handleStt } from "@/server/speech/handlers";

export async function POST(request: Request) {
  return handleStt(request);
}
