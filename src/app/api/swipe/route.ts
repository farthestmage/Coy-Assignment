import { handle } from "@/backend/utils/http";
import { postSwipe } from "@/backend/controllers/swipe.controller";

export const POST = handle(postSwipe);
