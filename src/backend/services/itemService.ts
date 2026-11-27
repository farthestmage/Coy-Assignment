import { CreateItemInput, Item } from "@backend/types";

// In-memory store for starter template; replace with a database repository when scaling.
const itemsStore: Item[] = [
  {
    id: "1",
    title: "Sample item from backend service",
    createdAt: new Date().toISOString(),
  },
];

export function listItems(): Item[] {
  return [...itemsStore];
}

export function createItem(input: CreateItemInput): Item {
  const trimmedTitle = input.title.trim();
  if (!trimmedTitle) {
    throw new Error("Item title is required");
  }

  const newItem: Item = {
    id: crypto.randomUUID(),
    title: trimmedTitle,
    createdAt: new Date().toISOString(),
  };

  itemsStore.unshift(newItem);
  return newItem;
}
