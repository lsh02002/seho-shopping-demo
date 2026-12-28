export type StoreMenuItem = {
  label: string;
  path: string;
  children: StoreMenuItem[];
};

export function parseStoreMenuItems(items: string): StoreMenuItem[] {
  const menus: StoreMenuItem[] = [];

  let parent: StoreMenuItem | null = null;

  items.split(/\r?\n/).forEach((line) => {
    const text = line.trim();

    if (!text) {
      return;
    }

    const isChild = text.startsWith("-");
    const content = isChild ? text.slice(1).trim() : text;
    const [rawLabel, rawPath] = content.split("|");
    const label = rawLabel?.trim() ?? "";
    const path = rawPath?.trim() ?? "";

    if (!label || !path) {
      return;
    }

    const menu: StoreMenuItem = {
      label,
      path,
      children: [],
    };

    if (isChild) {
      parent?.children.push(menu);
    } else {
      menus.push(menu);
      parent = menu;
    }
  });

  return menus;
}

export function getMenuLabelKey(
  menu: StoreMenuItem,
  parent?: StoreMenuItem,
): string {
  return JSON.stringify([
    parent?.label ?? "",
    parent?.path ?? "",
    menu.label,
    menu.path,
  ]);
}

export function parseMenuLabelHtml(value?: string): Record<string, string> {
  try {
    const parsed = JSON.parse(value || "{}");

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string",
      ),
    );
  } catch {
    return {};
  }
}

export function escapeMenuLabel(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
