import { NextRequest, NextResponse } from "next/server";
import { createItem, listItems } from "@backend/services/itemService";

export function handleGetItems() {
  const items = listItems();
  return NextResponse.json({ items });
}

export async function handleCreateItem(request: NextRequest) {
  try {
    const body = (await request.json()) as { title?: unknown };
    if (typeof body.title !== "string") {
      return NextResponse.json(
        { error: "Field 'title' must be a string" },
        { status: 400 }
      );
    }

    const item = createItem({ title: body.title });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create item";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
