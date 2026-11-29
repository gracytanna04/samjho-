// Old name for POST /api/stt, kept so older clients and scripts keep working.
import { handleStt } from "@/server/speech/handlers";

export async function POST(request: Request) {
  return handleStt(request);
}
