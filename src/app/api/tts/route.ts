// POST /api/tts — text to speech through Sarvam. See src/server/speech/handlers.ts.
import { handleTts } from "@/server/speech/handlers";

export async function POST(request: Request) {
  return handleTts(request);
}
