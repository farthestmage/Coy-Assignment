import { handle } from "@/backend/utils/http";
import { getMatches } from "@/backend/controllers/matches.controller";

export const GET = handle(getMatches);
