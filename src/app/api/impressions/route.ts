import { handle } from "@/backend/utils/http";
import { postImpressions } from "@/backend/controllers/impressions.controller";

export const POST = handle(postImpressions);
