import type { StorefrontContent, LayoutComponent } from "../types/types";

export function parseStorefrontContent(
  contentJson: string | null | undefined,
): StorefrontContent {
  if (!contentJson) {
    return {
      schemaVersion: 1,
      components: [],
    };
  }

  try {
    const parsed = JSON.parse(contentJson) as Partial<StorefrontContent>;

    return {
      schemaVersion: parsed.schemaVersion ?? 1,
      components: parsed.components ?? [],
    };
  } catch {
    return {
      schemaVersion: 1,
      components: [],
    };
  }
}

export function serializeStorefrontContent(
  components: LayoutComponent[],
): string {
  return JSON.stringify({
    schemaVersion: 1,
    components,
  });
}
