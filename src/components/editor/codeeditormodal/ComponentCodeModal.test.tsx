import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentJsAction, LayoutComponent } from "../../../types/types";
import ComponentCodeModal from "./ComponentCodeModal";

const mocks = vi.hoisted(() => ({
  componentRegistry: {},
}));

vi.mock("../../../context/usehooks", () => ({
  useEditorConfig: () => ({
    components: mocks.componentRegistry,
  }),
}));

vi.mock("../utils/componentDisplayName", () => ({
  getComponentDisplayName: (_registry: unknown, component: LayoutComponent) =>
    `Display ${component.id}`,
}));

vi.mock("../utils/codeEditor", () => ({
  default: ({
    data,
    setData,
    height,
    language,
  }: {
    data: string;
    setData: (value: string | undefined) => void;
    height: string;
    language: string;
  }) => (
    <div
      data-testid="code-editor"
      data-value={data}
      data-height={height}
      data-language={language}
    >
      <button type="button" onClick={() => setData("console.log('changed')")}>
        change-code
      </button>

      <button type="button" onClick={() => setData(undefined)}>
        clear-code
      </button>
    </div>
  ),
}));

vi.mock("../utils/componentTree", () => ({
  flattenComponents: (components: LayoutComponent[]): LayoutComponent[] => {
    const result: LayoutComponent[] = [];
    const visit = (component: LayoutComponent) => {
      result.push(component);

      if ("children" in component && Array.isArray(component.children)) {
        component.children.forEach(visit);
      }
    };
    components.forEach(visit);
    return result;
  },

  containsComponent: (
    component: LayoutComponent,
    componentId: string,
  ): boolean => {
    if (component.id === componentId) {
      return true;
    }
    if ("children" in component && Array.isArray(component.children)) {
      return component.children.some((child) =>
        child.id === componentId
          ? true
          : "children" in child && Array.isArray(child.children)
            ? child.children.some(
                (nestedChild) => nestedChild.id === componentId,
              )
            : false,
      );
    }
    return false;
  },

  updateComponentRecursive: (
    components: LayoutComponent[],
    id: string,
    updater: (component: LayoutComponent) => LayoutComponent,
  ): LayoutComponent[] =>
    components.map((component) => {
      if (component.id === id) {
        return updater(component);
      }
      if ("children" in component && Array.isArray(component.children)) {
        return {
          ...component,
          children: component.children.map((child) => {
            if (child.id === id) {
              return updater(child);
            }
            return child;
          }),
        } as LayoutComponent;
      }
      return component;
    }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createHeading = (
  id: string,
  jsActions: LayoutComponent["jsActions"] = [],
) =>
  ({
    id,
    type: "heading",
    name: id,
    order: 0,
    props: {
      text: id,
      level: 2,
    },
    layout: {},
    style: {},
    contentStyle: {},
    jsActions,
  }) as LayoutComponent;

const createContainer = (id: string, children: LayoutComponent[]) =>
  ({
    id,
    type: "container",
    name: id,
    order: 0,
    props: {
      direction: "column",
      gap: 8,
    },
    layout: {},
    style: {},
    children,
  }) as LayoutComponent;

const createClickAction = (overrides: Record<string, unknown> = {}) =>
  ({
    id: "action-1",
    event: "click",
    code: "console.log('hello')",
    enabled: true,
    stopPropagation: false,
    preventDefault: false,
    ...overrides,
  }) as NonNullable<LayoutComponent["jsActions"]>[number];

const createProps = (components: LayoutComponent[] = []) => ({
  show: true,
  components,
  selectedComponentIds: [],
  setSelectedComponentIds: vi.fn(),
  scrollToCanvasComponent: vi.fn(),
  setComponents: vi.fn(),
  onClose: vi.fn(),
});

describe("ComponentCodeModal", () => {
  it("show가 false이면 렌더링하지 않는다", () => {
    const props = createProps();
    const { container } = render(
      <ComponentCodeModal {...props} show={false} />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByText("Component Code")).not.toBeInTheDocument();
  });

  it("show가 true이면 모달을 렌더링한다", () => {
    const props = createProps();
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("Component Code")).toBeInTheDocument();
    expect(screen.getByText("0 components")).toBeInTheDocument();
  });

  it("jsActions가 없으면 등록된 코드가 없습니다를 표시한다", () => {
    const props = createProps([createHeading("heading-1")]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("등록된 코드가 없습니다.")).toBeInTheDocument();
  });

  it("jsActions가 빈 배열이면 코드 컴포넌트에 포함하지 않는다", () => {
    const props = createProps([createHeading("heading-1", [])]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("0 components")).toBeInTheDocument();
  });

  it("jsActions가 있는 컴포넌트만 표시한다", () => {
    const props = createProps([
      createHeading("without-code"),
      createHeading("with-code", [createClickAction()]),
    ]);

    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("1 components")).toBeInTheDocument();
    expect(screen.getByText("Display with-code")).toBeInTheDocument();
    expect(screen.queryByText("Display without-code")).not.toBeInTheDocument();
  });

  it("중첩된 컴포넌트의 jsActions도 표시한다", () => {
    const child = createHeading("child-1", [createClickAction()]);
    const parent = createContainer("container-1", [child]);
    const props = createProps([parent]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("1 components")).toBeInTheDocument();
    expect(screen.getByText("Display child-1")).toBeInTheDocument();
  });

  it("컴포넌트 type을 표시한다", () => {
    const props = createProps([
      createHeading("heading-1", [createClickAction()]),
    ]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("heading")).toBeInTheDocument();
  });

  it("컴포넌트 id를 표시한다", () => {
    const props = createProps([
      createHeading("heading-123", [createClickAction()]),
    ]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("heading-123")).toBeInTheDocument();
  });

  it("action event를 표시한다", () => {
    const props = createProps([
      createHeading("heading-1", [
        createClickAction({
          event: "dblclick",
        }),
      ]),
    ]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("dblclick")).toBeInTheDocument();
  });

  it("enabled action은 enabled badge를 표시한다", () => {
    const props = createProps([
      createHeading("heading-1", [
        createClickAction({
          enabled: true,
        }),
      ]),
    ]);
    render(<ComponentCodeModal {...props} />);
    const badge = screen.getByText("enabled");
    expect(badge).toHaveClass("badge", "text-bg-success");
  });

  it("disabled action은 disabled badge를 표시한다", () => {
    const props = createProps([
      createHeading("heading-1", [
        createClickAction({
          enabled: false,
        }),
      ]),
    ]);
    render(<ComponentCodeModal {...props} />);
    const badge = screen.getByText("disabled");
    expect(badge).toHaveClass("badge", "text-bg-secondary");
  });

  it("action id를 표시한다", () => {
    const props = createProps([
      createHeading("heading-1", [
        createClickAction({
          id: "action-123",
        }),
      ]),
    ]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("action-123")).toBeInTheDocument();
  });

  it("여러 action을 모두 렌더링한다", () => {
    const props = createProps([
      createHeading("heading-1", [
        createClickAction({
          id: "action-1",
          event: "click",
        }),
        createClickAction({
          id: "action-2",
          event: "change",
        }),
      ]),
    ]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getAllByTestId("code-editor")).toHaveLength(2);
    expect(screen.getByText("click")).toBeInTheDocument();
    expect(screen.getByText("change")).toBeInTheDocument();
  });

  it("CodeEditor에 action code를 전달한다", () => {
    const props = createProps([
      createHeading("heading-1", [
        createClickAction({
          code: "builder.nextSlide();",
        }),
      ]),
    ]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByTestId("code-editor")).toHaveAttribute(
      "data-value",
      "builder.nextSlide();",
    );
  });

  it("CodeEditor에 javascript와 120px 높이를 전달한다", () => {
    const props = createProps([
      createHeading("heading-1", [createClickAction()]),
    ]);
    render(<ComponentCodeModal {...props} />);
    const editor = screen.getByTestId("code-editor");
    expect(editor).toHaveAttribute("data-language", "javascript");
    expect(editor).toHaveAttribute("data-height", "120px");
  });

  it("CodeEditor 값을 변경하면 해당 action code를 수정한다", () => {
    const component = createHeading("heading-1", [
      createClickAction({
        id: "action-1",
        code: "old-code",
      }),
    ]);
    let currentComponents: LayoutComponent[] = [component];
    const setComponents = vi.fn(
      (updater: React.SetStateAction<LayoutComponent[]>) => {
        currentComponents =
          typeof updater === "function" ? updater(currentComponents) : updater;
      },
    );
    const props = createProps(currentComponents);
    render(
      <ComponentCodeModal
        {...props}
        components={currentComponents}
        setComponents={setComponents}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-code",
      }),
    );
    expect(setComponents).toHaveBeenCalledTimes(1);
    expect(currentComponents[0].jsActions?.[0].code).toBe(
      "console.log('changed')",
    );
  });

  it("CodeEditor 값이 undefined이면 빈 문자열로 저장한다", () => {
    const component = createHeading("heading-1", [
      createClickAction({
        code: "old-code",
      }),
    ]);
    let currentComponents: LayoutComponent[] = [component];
    const setComponents = vi.fn(
      (updater: React.SetStateAction<LayoutComponent[]>) => {
        currentComponents =
          typeof updater === "function" ? updater(currentComponents) : updater;
      },
    );
    const props = createProps(currentComponents);
    render(
      <ComponentCodeModal
        {...props}
        components={currentComponents}
        setComponents={setComponents}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "clear-code",
      }),
    );
    expect(currentComponents[0].jsActions?.[0].code).toBe("");
  });

  it("header 닫기 버튼을 클릭하면 onClose를 호출한다", () => {
    const onClose = vi.fn();
    const props = {
      ...createProps(),
      onClose,
    };
    const { container } = render(<ComponentCodeModal {...props} />);
    const closeButton = container.querySelector(".btn-close");
    expect(closeButton).not.toBeNull();
    fireEvent.click(closeButton!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("Close 버튼을 클릭하면 onClose를 호출한다", () => {
    const onClose = vi.fn();
    const props = {
      ...createProps(),
      onClose,
    };
    render(<ComponentCodeModal {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Close",
      }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("backdrop을 클릭하면 onClose를 호출한다", () => {
    const onClose = vi.fn();
    const props = {
      ...createProps(),
      onClose,
    };
    const { container } = render(<ComponentCodeModal {...props} />);
    const backdrop = container.querySelector(".modal-backdrop");
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("여러 코드 컴포넌트의 개수를 표시한다", () => {
    const props = createProps([
      createHeading("heading-1", [
        createClickAction({
          id: "action-1",
        }),
      ]),
      createHeading("heading-2", [
        createClickAction({
          id: "action-2",
        }),
      ]),
      createHeading("heading-3"),
    ]);
    render(<ComponentCodeModal {...props} />);
    expect(screen.getByText("2 components")).toBeInTheDocument();
  });

  it("상단 select에 전체 컴포넌트 목록을 표시한다", () => {
    const props = createProps([
      {
        ...createHeading("heading-1"),
        jsActions: [
          {
            id: "action-1",
            event: "click",
            code: "",
            enabled: true,
            stopPropagation: false,
            preventDefault: false,
          },
        ],
      } as LayoutComponent,
      createContainer("container-1", [createHeading("nested-heading")]),
    ]);
    render(<ComponentCodeModal {...props} />);
    const select = screen.getByRole("combobox", {
      name: "JS Action을 추가할 컴포넌트",
    });
    expect(select).toBeInTheDocument();
    expect(select).toHaveValue("");
    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(4);
    expect(options[0]).toHaveValue("");
    expect(options[0]).toHaveTextContent("컴포넌트를 선택하세요");
    expect(options[1]).toHaveValue("Display heading-1 - heading");
    expect(options[1]).toBeDisabled();
    expect(options[1]).toHaveTextContent("(✓)");
    expect(options[2]).toHaveValue("Display container-1 - container");
    expect(options[2]).not.toBeDisabled();
    expect(options[2]).not.toHaveTextContent("(✓)");
    // expect(options[3]).toHaveValue("Display nested-heading - heading");
    // expect(options[3]).not.toBeDisabled();
    // expect(options[3]).not.toHaveTextContent("(✓)");
  });

  // it("컴포넌트를 선택하면 기본 click jsAction을 추가한다", () => {
  //   let currentComponents: LayoutComponent[] = [createHeading("heading-1")];
  //   const setComponents = vi.fn(
  //     (updater: React.SetStateAction<LayoutComponent[]>) => {
  //       currentComponents =
  //         typeof updater === "function" ? updater(currentComponents) : updater;
  //     },
  //   );
  //   const props = createProps(currentComponents);
  //   render(
  //     <ComponentCodeModal
  //       {...props}
  //       components={currentComponents}
  //       setComponents={setComponents}
  //     />,
  //   );
  //   fireEvent.change(
  //     screen.getByRole("combobox", {
  //       name: "JS Action을 추가할 컴포넌트",
  //     }),
  //     {
  //       target: {
  //         value: "Display heading-1 - heading",
  //       },
  //     },
  //   );
  //   // expect(setComponents).toHaveBeenCalledTimes(1);
  //   expect(currentComponents[0].jsActions).toHaveLength(1);
  //   expect(currentComponents[0].jsActions?.[0]).toMatchObject({
  //     event: "click",
  //     code: "",
  //     enabled: true,
  //     stopPropagation: false,
  //     preventDefault: false,
  //   });
  // });

  it("빈 컴포넌트 id를 선택하면 jsAction을 추가하지 않는다", () => {
    const props = createProps([createHeading("heading-1")]);
    render(<ComponentCodeModal {...props} />);
    fireEvent.change(
      screen.getByRole("combobox", {
        name: "JS Action을 추가할 컴포넌트",
      }),
      {
        target: {
          value: "",
        },
      },
    );
    expect(props.setComponents).not.toHaveBeenCalled();
  });

  it("Delete 버튼을 누르면 해당 JS Action만 삭제한다", () => {
    const action1: ComponentJsAction = {
      id: "action-1",
      event: "click",
      code: "console.log('action 1')",
      enabled: true,
      stopPropagation: false,
      preventDefault: false,
    };
    const action2: ComponentJsAction = {
      id: "action-2",
      event: "click",
      code: "console.log('action 2')",
      enabled: true,
      stopPropagation: false,
      preventDefault: false,
    };
    let currentComponents: LayoutComponent[] = [
      {
        ...createHeading("heading-1"),
        jsActions: [action1, action2],
      } as LayoutComponent,
    ];
    const setComponents = vi.fn(
      (updater: React.SetStateAction<LayoutComponent[]>) => {
        currentComponents =
          typeof updater === "function" ? updater(currentComponents) : updater;
      },
    );
    const props = createProps(currentComponents);
    render(
      <ComponentCodeModal
        {...props}
        components={currentComponents}
        setComponents={setComponents}
      />,
    );
    const deleteButtons = screen.getAllByRole("button", {
      name: "Delete",
    });
    fireEvent.click(deleteButtons[0]);
    expect(setComponents).toHaveBeenCalledTimes(1);
    expect(currentComponents[0].jsActions).toHaveLength(1);
    expect(currentComponents[0].jsActions).toEqual([action2]);
  });

  it("코드 컴포넌트 카드를 클릭하면 해당 컴포넌트를 선택한다", () => {
    const component = createHeading("heading-1", [createClickAction()]);
    const setSelectedComponentIds = vi.fn();
    const props = {
      ...createProps([component]),
      setSelectedComponentIds,
    };
    render(<ComponentCodeModal {...props} />);
    fireEvent.click(screen.getByText("Display heading-1"));
    expect(setSelectedComponentIds).toHaveBeenCalledTimes(1);
    expect(setSelectedComponentIds).toHaveBeenCalledWith(["heading-1"]);
  });

  it("코드 컴포넌트 카드를 클릭하면 캔버스의 해당 컴포넌트로 스크롤한다", () => {
    const component = createHeading("heading-1", [createClickAction()]);
    const scrollToCanvasComponent = vi.fn();
    const props = {
      ...createProps([component]),
      scrollToCanvasComponent,
    };
    render(<ComponentCodeModal {...props} />);
    fireEvent.click(screen.getByText("Display heading-1"));
    expect(scrollToCanvasComponent).toHaveBeenCalledTimes(1);
    expect(scrollToCanvasComponent).toHaveBeenCalledWith("heading-1");
  });

  it("선택된 코드 컴포넌트는 primary 스타일을 표시한다", () => {
    const component = createHeading("heading-1", [createClickAction()]);
    const props = {
      ...createProps([component]),
      selectedComponentIds: ["heading-1"],
    };
    render(<ComponentCodeModal {...props} />);
    const cardHeader = screen
      .getByText("Display heading-1")
      .closest(".card-header") as HTMLElement;
    expect(cardHeader).not.toBeNull();
    expect(cardHeader.style.border).toBe("1px solid rgba(13, 110, 253, 0.35)");
    expect(cardHeader.style.background).toBe("rgba(13, 110, 253, 0.12)");
    expect(cardHeader.style.borderRadius).toBe("4px");
  });

  it("선택되지 않은 코드 컴포넌트는 primary 스타일을 표시하지 않는다", () => {
    const component = createHeading("heading-1", [createClickAction()]);
    const props = {
      ...createProps([component]),
      selectedComponentIds: [],
    };
    render(<ComponentCodeModal {...props} />);
    const cardHeader = screen
      .getByText("Display heading-1")
      .closest(".card-header") as HTMLElement;
    expect(cardHeader).not.toBeNull();
    expect(cardHeader.style.border).toBe("1px solid transparent");
    expect(cardHeader.style.background).toBe("transparent");
    expect(cardHeader.style.borderRadius).toBe("0px");
  });
});
