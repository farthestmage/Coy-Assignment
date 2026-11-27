import { NextRequest } from "next/server";
import {
  handleCreateItem,
  handleGetItems,
} from "@backend/controllers/itemsController";

export async function GET() {
  return handleGetItems();
}

export async function POST(request: NextRequest) {
  return handleCreateItem(request);
}
