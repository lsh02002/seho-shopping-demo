import { describe, expect, it } from "vitest";
import { z } from "zod";
import type { ComponentRegistry } from "../registry/componentRegistry";
import {
  componentSchema,
  componentsSchema,
  isObject,
  validateComponent,
  validateComponents,
} from "./componentValidation";

const componentRegistry = {
  button: {
    propsSchema: z.object({
      text: z.string(),
    }),
  },
  container: {
    propsSchema: z.object({}),
  },
} as unknown as ComponentRegistry;

const createButton = (overrides: Record<string, unknown> = {}) => ({
  id: "button-1",
  name: "Button",
  type: "button",
  order: 0,
  props: {
    text: "확인",
  },
  ...overrides,
});

const createContainer = (
  children: unknown[] = [],
  overrides: Record<string, unknown> = {},
) => ({
  id: "container-1",
  name: "Container",
  type: "container",
  order: 0,
  props: {},
  children,
  ...overrides,
});

describe("isObject", () => {
  it("일반 객체면 true를 반환한다", () => {
    expect(isObject({})).toBe(true);
  });

  it("배열이면 false를 반환한다", () => {
    expect(isObject([])).toBe(false);
  });

  it("null이면 false를 반환한다", () => {
    expect(isObject(null)).toBe(false);
  });

  it("문자열이면 false를 반환한다", () => {
    expect(isObject("test")).toBe(false);
  });

  it("숫자면 false를 반환한다", () => {
    expect(isObject(123)).toBe(false);
  });

  it("undefined면 false를 반환한다", () => {
    expect(isObject(undefined)).toBe(false);
  });
});

describe("validateComponent", () => {
  it("올바른 component면 null을 반환한다", () => {
    expect(validateComponent(componentRegistry, createButton())).toBeNull();
  });

  it("id가 없으면 오류를 반환한다", () => {
    const component = {
      ...createButton(),
    };
    Reflect.deleteProperty(component, "id");
    expect(validateComponent(componentRegistry, component)).toContain(
      "components.id",
    );
  });

  it("id가 빈 문자열이면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          id: "   ",
        }),
      ),
    ).toBe("components.id: id가 올바르지 않습니다.");
  });

  it("name은 없어도 허용한다", () => {
    const component = { ...createButton() };

    Reflect.deleteProperty(component, "name");
    expect(validateComponent(componentRegistry, component)).toBeNull();
  });

  it("name이 빈 문자열이면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          name: "   ",
        }),
      ),
    ).toBe("components.name: name이 올바르지 않습니다.");
  });

  it("order가 없으면 오류를 반환한다", () => {
    const component = { ...createButton() };
    Reflect.deleteProperty(component, "order");
    expect(validateComponent(componentRegistry, component)).toContain(
      "components.order",
    );
  });

  it("order가 문자열이면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          order: "0",
        }),
      ),
    ).toContain("components.order");
  });

  it("order가 Infinity면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          order: Infinity,
        }),
      ),
    ).toBe("components.order: order가 올바르지 않습니다.");
  });

  it("order가 NaN이면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          order: NaN,
        }),
      ),
    ).toBe("components.order: order가 올바르지 않습니다.");
  });

  it("type이 빈 문자열이면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          type: "",
        }),
      ),
    ).toBe("components.type: type이 올바르지 않습니다.");
  });

  it("지원하지 않는 type이면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          type: "unknown",
        }),
      ),
    ).toBe("components.type: 지원하지 않는 컴포넌트 타입입니다: unknown");
  });

  it("customCss를 허용한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          customCss: ".button { color: red; }",
        }),
      ),
    ).toBeNull();
  });

  it("style 객체를 허용한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          style: {
            color: "red",
          },
        }),
      ),
    ).toBeNull();
  });

  it("contentStyle 객체를 허용한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          contentStyle: {
            fontSize: "20px",
          },
        }),
      ),
    ).toBeNull();
  });

  it("layout 객체를 허용한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          layout: {
            width: 100,
          },
        }),
      ),
    ).toBeNull();
  });

  it("style이 배열이면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          style: [],
        }),
      ),
    ).toContain("components.style");
  });

  it("registry propsSchema를 통과하면 null을 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          props: {
            text: "저장",
          },
        }),
      ),
    ).toBeNull();
  });

  it("registry propsSchema를 통과하지 못하면 오류를 반환한다", () => {
    const result = validateComponent(
      componentRegistry,
      createButton({
        props: {
          text: 123,
        },
      }),
    );

    expect(result).toContain("components.props.text");
  });

  it("custom path를 오류 경로에 사용한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createButton({
          id: "",
        }),
        "template.component",
      ),
    ).toBe("template.component.id: id가 올바르지 않습니다.");
  });

  it("container children이 배열이면 허용한다", () => {
    expect(
      validateComponent(componentRegistry, createContainer([createButton()])),
    ).toBeNull();
  });

  it("container children이 없으면 오류를 반환한다", () => {
    const component = createContainer();
    const value: Record<string, unknown> = {
      ...component,
    };
    Reflect.deleteProperty(value, "children");
    expect(value.children).toBeUndefined();
    expect(validateComponent(componentRegistry, value)).toBe(
      "components.children: children이 배열이 아닙니다.",
    );
  });

  it("container children이 배열이 아니면 오류를 반환한다", () => {
    expect(
      validateComponent(
        componentRegistry,
        createContainer("invalid" as unknown as unknown[]),
      ),
    ).toBe("components.children: children이 배열이 아닙니다.");
  });

  it("container의 올바른 nested child를 검증한다", () => {
    const component = createContainer([
      createContainer([createButton()], {
        id: "container-2",
      }),
    ]);

    expect(validateComponent(componentRegistry, component)).toBeNull();
  });

  it("nested child의 오류 경로를 정확히 반환한다", () => {
    const component = createContainer([
      createButton({
        id: "",
      }),
    ]);

    expect(validateComponent(componentRegistry, component)).toBe(
      "components.children[0].id: id가 올바르지 않습니다.",
    );
  });

  it("깊게 중첩된 child의 오류 경로를 정확히 반환한다", () => {
    const component = createContainer([
      createContainer(
        [
          createButton({
            props: {
              text: 123,
            },
          }),
        ],
        {
          id: "container-2",
        },
      ),
    ]);

    expect(validateComponent(componentRegistry, component)).toContain(
      "components.children[0].children[0].props.text",
    );
  });

  it("여러 child 중 첫 번째 오류를 반환한다", () => {
    const component = createContainer([
      createButton({
        id: "",
      }),
      createButton({
        id: "button-2",
        props: {
          text: 123,
        },
      }),
    ]);

    expect(validateComponent(componentRegistry, component)).toBe(
      "components.children[0].id: id가 올바르지 않습니다.",
    );
  });
});

describe("validateComponents", () => {
  it("올바른 component 배열이면 null을 반환한다", () => {
    expect(
      validateComponents(componentRegistry, [
        createButton(),
        createContainer([]),
      ]),
    ).toBeNull();
  });

  it("빈 배열을 허용한다", () => {
    expect(validateComponents(componentRegistry, [])).toBeNull();
  });

  it("배열이 아니면 오류를 반환한다", () => {
    expect(validateComponents(componentRegistry, {})).toBe(
      "components: 배열이 아닙니다.",
    );
  });

  it("root component의 index를 오류 경로에 포함한다", () => {
    expect(
      validateComponents(componentRegistry, [
        createButton(),
        createButton({
          id: "",
        }),
      ]),
    ).toBe("components[1].id: id가 올바르지 않습니다.");
  });

  it("root와 nested index를 모두 오류 경로에 포함한다", () => {
    expect(
      validateComponents(componentRegistry, [
        createButton(),
        createContainer([
          createButton({
            props: {
              text: 123,
            },
          }),
        ]),
      ]),
    ).toContain("components[1].children[0].props.text");
  });

  it("첫 번째 validation 오류에서 중단한다", () => {
    expect(
      validateComponents(componentRegistry, [
        createButton({
          id: "",
        }),
        createButton({
          type: "unknown",
        }),
      ]),
    ).toBe("components[0].id: id가 올바르지 않습니다.");
  });
});

describe("componentSchema", () => {
  it("올바른 component를 parse한다", () => {
    const component = createButton();

    const result = componentSchema(componentRegistry).safeParse(component);

    expect(result.success).toBe(true);
  });

  it("올바르지 않은 component를 거부한다", () => {
    const result = componentSchema(componentRegistry).safeParse(
      createButton({
        type: "unknown",
      }),
    );

    expect(result.success).toBe(false);
  });

  it("실패 시 지정된 schema 오류 메시지를 사용한다", () => {
    const result = componentSchema(componentRegistry).safeParse(
      createButton({
        type: "unknown",
      }),
    );

    if (result.success) {
      throw new Error("validation failure expected");
    }

    expect(result.error.issues[0]?.message).toBe(
      "컴포넌트 형식이 올바르지 않습니다.",
    );
  });
});

describe("componentsSchema", () => {
  it("올바른 component 배열을 parse한다", () => {
    const result = componentsSchema(componentRegistry).safeParse([
      createButton(),
      createContainer([]),
    ]);

    expect(result.success).toBe(true);
  });

  it("배열이 아니면 거부한다", () => {
    const result = componentsSchema(componentRegistry).safeParse({});

    expect(result.success).toBe(false);
  });

  it("잘못된 component가 포함되면 거부한다", () => {
    const result = componentsSchema(componentRegistry).safeParse([
      createButton(),
      createButton({
        type: "unknown",
      }),
    ]);

    expect(result.success).toBe(false);
  });

  it("실패 시 지정된 schema 오류 메시지를 사용한다", () => {
    const result = componentsSchema(componentRegistry).safeParse({});

    if (result.success) {
      throw new Error("validation failure expected");
    }

    expect(result.error.issues[0]?.message).toBe(
      "컴포넌트 배열 형식이 올바르지 않습니다.",
    );
  });
});
