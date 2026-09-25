import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cloneComponent,
  cloneComponents,
  containsComponent,
  findComponentLocation,
  findComponentRecursive,
  flattenComponents,
  hasComponentType,
  insertComponentRecursive,
  normalizeOrder,
  removeComponentRecursive,
  updateComponentRecursive,
  updateLayoutRecursive,
} from "./componentTree";
import { isLayoutContainer, type LayoutComponent } from "../../../types/types";

const createComponent = (
  id: string,
  type = "button",
  order = 0,
): LayoutComponent =>
  ({
    id,
    type,
    name: id,
    order,
  }) as LayoutComponent;

const createContainer = (
  id: string,
  children: LayoutComponent[] = [],
  order = 0,
): LayoutComponent =>
  ({
    id,
    type: "container",
    name: id,
    order,
    children,
  }) as LayoutComponent;

beforeEach(() => {
  let index = 0;
  vi.spyOn(crypto, "randomUUID").mockImplementation(
    () => `00000000-0000-4000-8000-${String(++index).padStart(12, "0")}`,
  );
});

describe("normalizeOrder", () => {
  it("배열 순서대로 order를 다시 설정한다", () => {
    const first = createComponent("first", "button", 10);
    const second = createComponent("second", "button", 20);
    const result = normalizeOrder([first, second]);
    expect(result.map((item) => item.order)).toEqual([0, 1]);
  });

  it("원본 component를 변경하지 않는다", () => {
    const component = createComponent("first", "button", 10);
    const result = normalizeOrder([component]);
    expect(component.order).toBe(10);
    expect(result[0]).not.toBe(component);
  });

  it("빈 배열을 처리한다", () => {
    expect(normalizeOrder([])).toEqual([]);
  });
});

describe("hasComponentType", () => {
  it("root에 type이 있으면 true를 반환한다", () => {
    const components = [createComponent("button-1", "button")];
    expect(hasComponentType(components, "button")).toBe(true);
  });

  it("type이 없으면 false를 반환한다", () => {
    const components = [createComponent("heading-1", "heading")];
    expect(hasComponentType(components, "button")).toBe(false);
  });

  it("중첩된 child도 검색한다", () => {
    const components = [
      createContainer("container-1", [
        createContainer("container-2", [createComponent("button-1", "button")]),
      ]),
    ];
    expect(hasComponentType(components, "button")).toBe(true);
  });

  it("빈 배열이면 false를 반환한다", () => {
    expect(hasComponentType([], "button")).toBe(false);
  });
});

describe("removeComponentRecursive", () => {
  it("root component를 제거한다", () => {
    const first = createComponent("first", "button", 5);
    const second = createComponent("second", "button", 8);
    const result = removeComponentRecursive([first, second], "first");
    expect(result.removed).toBe(first);
    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe("second");
    expect(result.items[0].order).toBe(0);
  });

  it("중첩된 component를 제거한다", () => {
    const target = createComponent("target");
    const sibling = createComponent("sibling", "button", 5);
    const container = createContainer("container", [target, sibling]);
    const result = removeComponentRecursive([container], "target");
    expect(result.removed).toBe(target);
    const nextContainer = result.items[0];
    expect(isLayoutContainer(nextContainer)).toBe(true);
    if (!isLayoutContainer(nextContainer)) {
      throw new Error("container expected");
    }
    expect(nextContainer.children.map((child) => child.id)).toEqual([
      "sibling",
    ]);
    expect(nextContainer.children[0].order).toBe(0);
  });

  it("존재하지 않는 id면 원본 배열을 반환한다", () => {
    const components = [createComponent("first")];
    const result = removeComponentRecursive(components, "missing");
    expect(result.items).toBe(components);
    expect(result.removed).toBeNull();
  });
});

describe("cloneComponents", () => {
  it("모든 component에 새로운 id를 생성한다", () => {
    const child = createComponent("child");
    const container = createContainer("container", [child]);
    const result = cloneComponents([container]);
    expect(result[0].id).not.toBe("container");
    expect(isLayoutContainer(result[0])).toBe(true);
    if (!isLayoutContainer(result[0])) {
      throw new Error("container expected");
    }
    expect(result[0].children[0].id).not.toBe("child");
  });

  it("원본 component를 변경하지 않는다", () => {
    const child = createComponent("child");
    const container = createContainer("container", [child]);
    cloneComponents([container]);
    expect(container.id).toBe("container");
    if (!isLayoutContainer(container)) {
      throw new Error("container expected");
    }
    expect(container.children[0].id).toBe("child");
  });

  it("style과 contentStyle을 복제한다", () => {
    const component = {
      ...createComponent("button"),
      style: {
        color: "red",
      },
      contentStyle: {
        fontSize: "20px",
      },
    } as LayoutComponent;
    const result = cloneComponent(component);
    expect(result.style).toEqual(component.style);
    expect(result.style).not.toBe(component.style);
    expect(result.contentStyle).toEqual(component.contentStyle);
    expect(result.contentStyle).not.toBe(component.contentStyle);
  });

  it("positionParentId를 clone된 id로 변경한다", () => {
    const parent = createContainer("parent", [
      {
        ...createComponent("child"),
        layout: {
          position: "absolute",
          positionParentId: "parent",
        },
      } as LayoutComponent,
    ]);
    const result = cloneComponent(parent);
    if (!isLayoutContainer(result)) {
      throw new Error("container expected");
    }
    expect(result.children[0].layout?.positionParentId).toBe(result.id);
  });

  it("clone 대상 밖의 positionParentId는 null로 변경한다", () => {
    const component = {
      ...createComponent("child"),
      layout: {
        position: "absolute",
        positionParentId: "external",
      },
    } as LayoutComponent;
    const result = cloneComponent(component);
    expect(result.layout?.positionParentId).toBeNull();
  });

  it("jsAction targetComponentId를 clone된 id로 변경한다", () => {
    const target = createComponent("target");
    const source = {
      ...createComponent("source"),
      jsActions: [
        {
          id: "action-1",
          event: "click",
          code: "",
          targetComponentId: "target",
        },
      ],
    } as LayoutComponent;
    const result = cloneComponents([source, target]);
    const clonedSource = result[0];
    const clonedTarget = result[1];
    expect(clonedSource.jsActions?.[0].targetComponentId).toBe(clonedTarget.id);
  });

  it("clone 대상 밖의 jsAction targetComponentId는 undefined로 변경한다", () => {
    const source = {
      ...createComponent("source"),
      jsActions: [
        {
          id: "action-1",
          event: "click",
          code: "",
          targetComponentId: "external",
        },
      ],
    } as LayoutComponent;
    const result = cloneComponent(source);
    expect(result.jsActions?.[0].targetComponentId).toBeUndefined();
  });

  it("jsAction code 내부 component id도 새로운 id로 변경한다", () => {
    const target = createComponent("target-id");
    const source = {
      ...createComponent("source-id"),
      jsActions: [
        {
          id: "action-1",
          event: "click",
          code: 'builder.get("target-id"); builder.get("source-id");',
        },
      ],
    } as LayoutComponent;
    const result = cloneComponents([source, target]);
    const clonedSource = result[0];
    const clonedTarget = result[1];
    const code = clonedSource.jsActions?.[0].code ?? "";
    expect(code).toContain(clonedTarget.id);
    expect(code).toContain(clonedSource.id);
    expect(code).not.toContain("target-id");
    expect(code).not.toContain("source-id");
  });
});

describe("cloneComponent", () => {
  it("단일 component를 clone한다", () => {
    const component = createComponent("button");
    const result = cloneComponent(component);
    expect(result.id).not.toBe(component.id);
    expect(result.type).toBe(component.type);
  });
});

describe("insertComponentRecursive", () => {
  it("root에 component를 삽입한다", () => {
    const first = createComponent("first");
    const second = createComponent("second");
    const inserted = createComponent("inserted");
    const result = insertComponentRecursive([first, second], null, 1, inserted);
    expect(result.map((item) => item.id)).toEqual([
      "first",
      "inserted",
      "second",
    ]);
    expect(result.map((item) => item.order)).toEqual([0, 1, 2]);
  });

  it("음수 index는 0으로 보정한다", () => {
    const result = insertComponentRecursive(
      [createComponent("first")],
      null,
      -10,
      createComponent("inserted"),
    );
    expect(result.map((item) => item.id)).toEqual(["inserted", "first"]);
  });

  it("범위를 넘는 index는 마지막으로 보정한다", () => {
    const result = insertComponentRecursive(
      [createComponent("first")],
      null,
      100,
      createComponent("inserted"),
    );
    expect(result.map((item) => item.id)).toEqual(["first", "inserted"]);
  });

  it("중첩 container에 component를 삽입한다", () => {
    const container = createContainer("container", [createComponent("first")]);
    const result = insertComponentRecursive(
      [container],
      "container",
      1,
      createComponent("inserted"),
    );
    const nextContainer = result[0];
    if (!isLayoutContainer(nextContainer)) {
      throw new Error("container expected");
    }
    expect(nextContainer.children.map((item) => item.id)).toEqual([
      "first",
      "inserted",
    ]);
  });

  it("깊게 중첩된 container에도 삽입한다", () => {
    const inner = createContainer("inner");
    const outer = createContainer("outer", [inner]);
    const result = insertComponentRecursive(
      [outer],
      "inner",
      0,
      createComponent("inserted"),
    );
    const nextOuter = result[0];
    if (!isLayoutContainer(nextOuter)) {
      throw new Error("outer expected");
    }
    const nextInner = nextOuter.children[0];
    if (!isLayoutContainer(nextInner)) {
      throw new Error("inner expected");
    }
    expect(nextInner.children[0].id).toBe("inserted");
  });
});

describe("findComponentLocation", () => {
  it("root component 위치를 찾는다", () => {
    const components = [createComponent("first"), createComponent("second")];
    expect(findComponentLocation(components, "second")).toEqual({
      parentId: null,
      index: 1,
    });
  });

  it("중첩 component 위치를 찾는다", () => {
    const components = [
      createContainer("container", [
        createComponent("first"),
        createComponent("target"),
      ]),
    ];
    expect(findComponentLocation(components, "target")).toEqual({
      parentId: "container",
      index: 1,
    });
  });

  it("존재하지 않으면 null을 반환한다", () => {
    expect(
      findComponentLocation([createComponent("first")], "missing"),
    ).toBeNull();
  });
});

describe("findComponentRecursive", () => {
  it("root component를 찾는다", () => {
    const target = createComponent("target");
    expect(findComponentRecursive([target], "target")).toBe(target);
  });

  it("깊게 중첩된 component를 찾는다", () => {
    const target = createComponent("target");
    const components = [
      createContainer("outer", [createContainer("inner", [target])]),
    ];
    expect(findComponentRecursive(components, "target")).toBe(target);
  });

  it("존재하지 않으면 undefined를 반환한다", () => {
    expect(findComponentRecursive([], "missing")).toBeUndefined();
  });
});

describe("containsComponent", () => {
  it("자기 자신이면 true를 반환한다", () => {
    const component = createComponent("target");
    expect(containsComponent(component, "target")).toBe(true);
  });

  it("일반 component의 다른 id면 false를 반환한다", () => {
    expect(containsComponent(createComponent("button"), "target")).toBe(false);
  });

  it("descendant가 있으면 true를 반환한다", () => {
    const component = createContainer("outer", [
      createContainer("inner", [createComponent("target")]),
    ]);
    expect(containsComponent(component, "target")).toBe(true);
  });

  it("descendant가 없으면 false를 반환한다", () => {
    const component = createContainer("container", [createComponent("button")]);
    expect(containsComponent(component, "missing")).toBe(false);
  });
});

describe("updateLayoutRecursive", () => {
  it("root component layout을 업데이트한다", () => {
    const component = {
      ...createComponent("target"),
      layout: {
        width: 100,
        height: 50,
      },
    } as LayoutComponent;
    const result = updateLayoutRecursive([component], "target", {
      width: 200,
    });
    expect(result[0].layout).toEqual({
      width: 200,
      height: 50,
    });
  });

  it("중첩 component layout을 업데이트한다", () => {
    const target = {
      ...createComponent("target"),
      layout: {
        width: 100,
      },
    } as LayoutComponent;
    const components = [createContainer("container", [target])];
    const result = updateLayoutRecursive(components, "target", {
      width: 300,
    });
    const container = result[0];
    if (!isLayoutContainer(container)) {
      throw new Error("container expected");
    }
    expect(container.children[0].layout?.width).toBe(300);
  });

  it("변경 대상이 없으면 동일한 root 배열을 반환한다", () => {
    const components = [createComponent("button")];
    const result = updateLayoutRecursive(components, "missing", {
      width: 200,
    });
    expect(result).toBe(components);
  });

  it("중첩 대상이 없으면 동일한 container 참조를 유지한다", () => {
    const container = createContainer("container", [createComponent("button")]);
    const components = [container];
    const result = updateLayoutRecursive(components, "missing", {
      width: 200,
    });
    expect(result).toBe(components);
    expect(result[0]).toBe(container);
  });
});

describe("updateComponentRecursive", () => {
  it("root component를 updater 결과로 변경한다", () => {
    const component = createComponent("target");
    const updater = vi.fn((current: LayoutComponent) => ({
      ...current,
      name: "Updated",
    }));
    const result = updateComponentRecursive([component], "target", updater);
    expect(result[0].name).toBe("Updated");
    expect(updater).toHaveBeenCalledWith(component);
  });

  it("중첩 component를 업데이트한다", () => {
    const target = createComponent("target");
    const components = [createContainer("container", [target])];
    const result = updateComponentRecursive(
      components,
      "target",
      (component) => ({
        ...component,
        name: "Updated",
      }),
    );
    const container = result[0];
    if (!isLayoutContainer(container)) {
      throw new Error("container expected");
    }
    expect(container.children[0].name).toBe("Updated");
  });

  it("대상이 아니면 updater를 호출하지 않는다", () => {
    const updater = vi.fn((component: LayoutComponent) => component);
    updateComponentRecursive([createComponent("button")], "missing", updater);
    expect(updater).not.toHaveBeenCalled();
  });
});

describe("flattenComponents", () => {
  it("모든 component를 깊이 우선 순서로 평탄화한다", () => {
    const first = createComponent("first");
    const child = createComponent("child");
    const grandchild = createComponent("grandchild");
    const inner = createContainer("inner", [grandchild]);
    const outer = createContainer("outer", [child, inner]);
    const last = createComponent("last");
    const result = flattenComponents([first, outer, last]);
    expect(result.map((component) => component.id)).toEqual([
      "first",
      "outer",
      "child",
      "inner",
      "grandchild",
      "last",
    ]);
  });

  it("빈 배열이면 빈 배열을 반환한다", () => {
    expect(flattenComponents([])).toEqual([]);
  });

  it("container 자체도 결과에 포함한다", () => {
    const container = createContainer("container", [createComponent("child")]);
    expect(
      flattenComponents([container]).map((component) => component.id),
    ).toEqual(["container", "child"]);
  });
});
