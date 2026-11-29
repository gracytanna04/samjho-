// Old name for POST /api/tts, kept so older clients and scripts keep working.
import { handleTts } from "@/server/speech/handlers";

export async function POST(request: Request) {
  return handleTts(request);
}
