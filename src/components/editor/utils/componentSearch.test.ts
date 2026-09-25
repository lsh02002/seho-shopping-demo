import { describe, expect, it, vi } from "vitest";
import { isLayoutContainer } from "../../../types/types";
import type { LayoutComponent } from "../../../types/types";
import type { ComponentRegistry } from "../registry/componentRegistry";
import { filterLayerComponents, normalizeSearchText } from "./componentSearch";

const mocks = vi.hoisted(() => ({
  getComponentSearchText: vi.fn(),
}));

vi.mock("../registry/componentRegistry", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("../registry/componentRegistry")>();

  return {
    ...actual,
    getComponentSearchText: mocks.getComponentSearchText,
  };
});

const componentRegistry = {} as ComponentRegistry;

const createComponent = (
  id: string,
  type = "button",
  name = id,
): LayoutComponent =>
  ({
    id,
    type,
    name,
    order: 0,
  }) as LayoutComponent;

const createContainer = (
  id: string,
  children: LayoutComponent[] = [],
  name = id,
): LayoutComponent =>
  ({
    id,
    type: "container",
    name,
    order: 0,
    children,
  }) as LayoutComponent;

const setSearchText = (values: Record<string, string>) => {
  mocks.getComponentSearchText.mockImplementation(
    (_registry: ComponentRegistry, component: LayoutComponent) =>
      values[component.id] ?? "",
  );
};

describe("normalizeSearchText", () => {
  it("영문을 소문자로 변환한다", () => {
    expect(normalizeSearchText("Hello WORLD")).toBe("hello world");
  });

  it("앞뒤 공백을 제거한다", () => {
    expect(normalizeSearchText("   hello   ")).toBe("hello");
  });

  it("연속된 공백을 하나로 합친다", () => {
    expect(normalizeSearchText("hello     world")).toBe("hello world");
  });

  it("줄바꿈과 tab을 공백 하나로 합친다", () => {
    expect(normalizeSearchText("hello\n\tworld")).toBe("hello world");
  });

  it("non-breaking space를 일반 공백으로 변환한다", () => {
    expect(normalizeSearchText("hello\u00A0world")).toBe("hello world");
  });

  it("&nbsp;를 일반 공백으로 변환한다", () => {
    expect(normalizeSearchText("hello&nbsp;world")).toBe("hello world");
  });

  it("&nbsp; 대소문자를 구분하지 않는다", () => {
    expect(normalizeSearchText("hello&NBSP;world")).toBe("hello world");
  });

  it("여러 종류의 공백을 함께 정규화한다", () => {
    expect(normalizeSearchText("  Hello\u00A0&nbsp;\n WORLD  ")).toBe(
      "hello world",
    );
  });

  it("빈 문자열은 빈 문자열을 반환한다", () => {
    expect(normalizeSearchText("")).toBe("");
  });

  it("공백만 있으면 빈 문자열을 반환한다", () => {
    expect(normalizeSearchText("   \n\t   ")).toBe("");
  });
});

describe("filterLayerComponents", () => {
  it("검색어가 비어 있으면 원본 components를 그대로 반환한다", () => {
    const components = [
      createComponent("button-1"),
      createComponent("button-2"),
    ];
    const result = filterLayerComponents(componentRegistry, components, "");
    expect(result).toBe(components);
    expect(mocks.getComponentSearchText).not.toHaveBeenCalled();
  });

  it("검색어가 공백뿐이면 원본 components를 그대로 반환한다", () => {
    const components = [createComponent("button-1")];
    const result = filterLayerComponents(componentRegistry, components, "   ");
    expect(result).toBe(components);
  });

  it("일반 component가 검색어와 일치하면 반환한다", () => {
    const component = createComponent("button-1");
    setSearchText({
      "button-1": "Submit Button",
    });
    const result = filterLayerComponents(
      componentRegistry,
      [component],
      "submit",
    );
    expect(result).toEqual([component]);
  });

  it("일반 component가 검색어와 일치하지 않으면 제외한다", () => {
    const component = createComponent("button-1");
    setSearchText({
      "button-1": "Submit Button",
    });
    expect(
      filterLayerComponents(componentRegistry, [component], "image"),
    ).toEqual([]);
  });

  it("검색 시 대소문자를 구분하지 않는다", () => {
    const component = createComponent("button-1");
    setSearchText({
      "button-1": "SUBMIT BUTTON",
    });
    expect(
      filterLayerComponents(componentRegistry, [component], "submit button"),
    ).toEqual([component]);
  });

  it("검색어 자체도 정규화한다", () => {
    const component = createComponent("button-1");
    setSearchText({
      "button-1": "hello world",
    });
    expect(
      filterLayerComponents(
        componentRegistry,
        [component],
        "  HELLO   WORLD  ",
      ),
    ).toEqual([component]);
  });

  it("component 검색 텍스트도 정규화한다", () => {
    const component = createComponent("button-1");
    setSearchText({
      "button-1": "Hello\u00A0&nbsp;WORLD",
    });
    expect(
      filterLayerComponents(componentRegistry, [component], "hello world"),
    ).toEqual([component]);
  });

  it("부분 문자열이 일치하면 반환한다", () => {
    const component = createComponent("button-1");
    setSearchText({
      "button-1": "Primary Submit Button",
    });
    expect(
      filterLayerComponents(componentRegistry, [component], "submit"),
    ).toEqual([component]);
  });

  it("container 자체가 검색되면 모든 children을 유지한다", () => {
    const first = createComponent("button-1");
    const second = createComponent("image-1", "image");
    const container = createContainer("container-1", [first, second]);
    setSearchText({
      "container-1": "Main Section",
      "button-1": "Submit",
      "image-1": "Photo",
    });
    const result = filterLayerComponents(
      componentRegistry,
      [container],
      "main",
    );
    expect(result).toHaveLength(1);
    const filteredContainer = result[0];
    expect(isLayoutContainer(filteredContainer)).toBe(true);
    if (!isLayoutContainer(filteredContainer)) {
      throw new Error("container expected");
    }
    expect(filteredContainer.children).toEqual([first, second]);
  });

  it("container는 일치하지 않고 child만 일치하면 해당 child만 유지한다", () => {
    const first = createComponent("button-1");
    const second = createComponent("image-1", "image");
    const container = createContainer("container-1", [first, second]);
    setSearchText({
      "container-1": "Main Section",
      "button-1": "Submit Button",
      "image-1": "Profile Image",
    });
    const result = filterLayerComponents(
      componentRegistry,
      [container],
      "profile",
    );
    expect(result).toHaveLength(1);
    expect(isLayoutContainer(result[0])).toBe(true);
    if (!isLayoutContainer(result[0])) {
      return;
    }
    expect(result[0].children).toEqual([second]);
  });

  it("어떤 child도 일치하지 않으면 container도 제외한다", () => {
    const container = createContainer("container-1", [
      createComponent("button-1"),
    ]);
    setSearchText({
      "container-1": "Section",
      "button-1": "Button",
    });
    expect(
      filterLayerComponents(componentRegistry, [container], "image"),
    ).toEqual([]);
  });

  it("깊게 중첩된 child가 일치하면 ancestor container들을 유지한다", () => {
    const target = createComponent("target");
    const inner = createContainer("inner", [target, createComponent("other")]);
    const outer = createContainer("outer", [inner]);
    setSearchText({
      outer: "Outer",
      inner: "Inner",
      target: "Target Button",
      other: "Other Button",
    });
    const result = filterLayerComponents(componentRegistry, [outer], "target");
    expect(result).toHaveLength(1);
    const filteredOuter = result[0];
    expect(isLayoutContainer(filteredOuter)).toBe(true);
    if (!isLayoutContainer(filteredOuter)) {
      return;
    }
    expect(filteredOuter.children).toHaveLength(1);
    const filteredInner = filteredOuter.children[0];
    expect(isLayoutContainer(filteredInner)).toBe(true);
    if (!isLayoutContainer(filteredInner)) {
      return;
    }
    expect(filteredInner.children).toEqual([target]);
  });

  it("여러 root 중 일치하는 root만 반환한다", () => {
    const first = createComponent("first");
    const second = createComponent("second");
    const third = createComponent("third");
    setSearchText({
      first: "Button",
      second: "Target Image",
      third: "Heading",
    });
    expect(
      filterLayerComponents(
        componentRegistry,
        [first, second, third],
        "target",
      ),
    ).toEqual([second]);
  });

  it("검색 결과의 기존 순서를 유지한다", () => {
    const first = createComponent("first");
    const second = createComponent("second");
    const third = createComponent("third");
    setSearchText({
      first: "Target First",
      second: "Other",
      third: "Target Third",
    });
    expect(
      filterLayerComponents(
        componentRegistry,
        [first, second, third],
        "target",
      ),
    ).toEqual([first, third]);
  });

  it("필터링하면서 원본 container children을 변경하지 않는다", () => {
    const first = createComponent("first");
    const second = createComponent("second");
    const container = createContainer("container", [first, second]);
    setSearchText({
      container: "Container",
      first: "Target",
      second: "Other",
    });
    if (!isLayoutContainer(container)) {
      throw new Error("container expected");
    }
    const originalChildren = container.children;
    const result = filterLayerComponents(
      componentRegistry,
      [container],
      "target",
    );
    expect(container.children).toBe(originalChildren);
    expect(container.children).toEqual([first, second]);
    expect(result[0]).not.toBe(container);
  });

  it("getComponentSearchText에 registry와 component를 전달한다", () => {
    const component = createComponent("button-1");
    setSearchText({
      "button-1": "Button",
    });
    filterLayerComponents(componentRegistry, [component], "button");
    expect(mocks.getComponentSearchText).toHaveBeenCalledWith(
      componentRegistry,
      component,
    );
  });
});
