import { describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import type {
  ComponentRegistry,
  RegistryComponentType,
} from "../registry/componentRegistry";
import {
  canAddComponentType,
  getComponentDisplayName,
  getComponentMaxInstances,
} from "./componentDisplayName";

const createComponent = (
  overrides: Partial<LayoutComponent> = {},
): LayoutComponent =>
  ({
    id: "component-1",
    type: "button",
    name: "Button Name",
    order: 0,
    ...overrides,
  }) as LayoutComponent;

const createContainer = (
  id: string,
  children: LayoutComponent[] = [],
): LayoutComponent =>
  ({
    id,
    type: "container",
    name: id,
    order: 0,
    children,
  }) as LayoutComponent;

const createRegistry = (
  overrides: Record<string, unknown> = {},
): ComponentRegistry =>
  ({
    button: {
      label: "버튼",
      ...overrides,
    },
    container: {
      label: "컨테이너",
    },
  }) as unknown as ComponentRegistry;

describe("getComponentDisplayName", () => {
  it("getDisplayName이 있으면 해당 값을 사용한다", () => {
    const getDisplayName = vi.fn(() => "Custom Name");
    const registry = createRegistry({
      getDisplayName,
    });
    const component = createComponent({
      name: "Button Name",
    });
    expect(getComponentDisplayName(registry, component)).toBe("Custom Name");
    expect(getDisplayName).toHaveBeenCalledWith(component);
  });

  it("getDisplayName이 없으면 component name을 사용한다", () => {
    const registry = createRegistry();
    const component = createComponent({
      name: "My Button",
    });
    expect(getComponentDisplayName(registry, component)).toBe("My Button");
  });

  it("component name의 앞뒤 공백을 제거한다", () => {
    const registry = createRegistry();
    const component = createComponent({
      name: "  My Button  ",
    });
    expect(getComponentDisplayName(registry, component)).toBe("My Button");
  });

  it("component name이 없으면 registry label을 사용한다", () => {
    const registry = createRegistry();
    const component = createComponent({
      name: undefined,
    });
    expect(getComponentDisplayName(registry, component)).toBe("버튼");
  });

  it("component name이 빈 문자열이면 registry label을 사용한다", () => {
    const registry = createRegistry();
    const component = createComponent({
      name: "   ",
    });
    expect(getComponentDisplayName(registry, component)).toBe("버튼");
  });

  it("getDisplayName이 nullish 값을 반환하면 component name을 사용한다", () => {
    const registry = createRegistry({
      getDisplayName: vi.fn(() => undefined),
    });
    const component = createComponent({
      name: "Fallback",
    });
    expect(getComponentDisplayName(registry, component)).toBe("Fallback");
  });
});

describe("getComponentMaxInstances", () => {
  it("registry의 maxInstances를 반환한다", () => {
    const registry = createRegistry({
      maxInstances: 3,
    });
    expect(
      getComponentMaxInstances(registry, "button" as RegistryComponentType),
    ).toBe(3);
  });

  it("maxInstances가 없으면 undefined를 반환한다", () => {
    const registry = createRegistry();
    expect(
      getComponentMaxInstances(registry, "button" as RegistryComponentType),
    ).toBeUndefined();
  });
});

describe("canAddComponentType", () => {
  it("maxInstances가 없으면 항상 true를 반환한다", () => {
    const registry = createRegistry();
    const components = [
      createComponent({
        id: "button-1",
      }),
      createComponent({
        id: "button-2",
      }),
      createComponent({
        id: "button-3",
      }),
    ];
    expect(
      canAddComponentType(
        registry,
        components,
        "button" as RegistryComponentType,
      ),
    ).toBe(true);
  });

  it("현재 개수가 maxInstances보다 작으면 true를 반환한다", () => {
    const registry = createRegistry({
      maxInstances: 2,
    });
    const components = [
      createComponent({
        id: "button-1",
      }),
    ];
    expect(
      canAddComponentType(
        registry,
        components,
        "button" as RegistryComponentType,
      ),
    ).toBe(true);
  });

  it("현재 개수가 maxInstances와 같으면 false를 반환한다", () => {
    const registry = createRegistry({
      maxInstances: 2,
    });
    const components = [
      createComponent({
        id: "button-1",
      }),
      createComponent({
        id: "button-2",
      }),
    ];
    expect(
      canAddComponentType(
        registry,
        components,
        "button" as RegistryComponentType,
      ),
    ).toBe(false);
  });

  it("현재 개수가 maxInstances보다 많으면 false를 반환한다", () => {
    const registry = createRegistry({
      maxInstances: 1,
    });
    const components = [
      createComponent({
        id: "button-1",
      }),
      createComponent({
        id: "button-2",
      }),
    ];
    expect(
      canAddComponentType(
        registry,
        components,
        "button" as RegistryComponentType,
      ),
    ).toBe(false);
  });

  it("중첩 container 내부 component도 개수에 포함한다", () => {
    const registry = createRegistry({
      maxInstances: 2,
    });
    const components = [
      createContainer("container-1", [
        createComponent({
          id: "button-1",
        }),
        createComponent({
          id: "button-2",
        }),
      ]),
    ];
    expect(
      canAddComponentType(
        registry,
        components,
        "button" as RegistryComponentType,
      ),
    ).toBe(false);
  });

  it("여러 단계로 중첩된 component도 개수에 포함한다", () => {
    const registry = createRegistry({
      maxInstances: 1,
    });
    const components = [
      createContainer("container-1", [
        createContainer("container-2", [
          createContainer("container-3", [
            createComponent({
              id: "button-1",
            }),
          ]),
        ]),
      ]),
    ];
    expect(
      canAddComponentType(
        registry,
        components,
        "button" as RegistryComponentType,
      ),
    ).toBe(false);
  });

  it("다른 type의 component는 개수에 포함하지 않는다", () => {
    const registry = createRegistry({
      maxInstances: 2,
    });
    const components = [
      createComponent({
        id: "button-1",
      }),
      {
        id: "heading-1",
        type: "heading",
        name: "Heading",
        order: 1,
      } as LayoutComponent,
      {
        id: "image-1",
        type: "image",
        name: "Image",
        order: 2,
      } as LayoutComponent,
    ];
    expect(
      canAddComponentType(
        registry,
        components,
        "button" as RegistryComponentType,
      ),
    ).toBe(true);
  });

  it("component가 없으면 true를 반환한다", () => {
    const registry = createRegistry({
      maxInstances: 1,
    });
    expect(
      canAddComponentType(registry, [], "button" as RegistryComponentType),
    ).toBe(true);
  });

  it("maxInstances가 0이면 component가 없어도 false를 반환한다", () => {
    const registry = createRegistry({
      maxInstances: 0,
    });
    expect(
      canAddComponentType(registry, [], "button" as RegistryComponentType),
    ).toBe(false);
  });

  it("root와 nested component를 모두 합산한다", () => {
    const registry = createRegistry({
      maxInstances: 3,
    });
    const components = [
      createComponent({
        id: "button-root",
      }),
      createContainer("container-1", [
        createComponent({
          id: "button-child-1",
        }),
        createComponent({
          id: "button-child-2",
        }),
      ]),
    ];
    expect(
      canAddComponentType(
        registry,
        components,
        "button" as RegistryComponentType,
      ),
    ).toBe(false);
  });
});
