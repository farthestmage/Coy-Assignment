import { handle } from "@/backend/utils/http";
import { getFeed } from "@/backend/controllers/feed.controller";

export const GET = handle(getFeed);
