import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  ComponentJsAction,
  LayoutComponent,
} from "../../../../types/types";
import { EditJsActionTab } from "./EditJsActionTab";

const mocks = vi.hoisted(() => ({
  componentRegistry: {},
}));

vi.mock("../../../../context/usehooks", () => ({
  useEditorConfig: () => ({
    components: mocks.componentRegistry,
  }),
}));

vi.mock("../../utils/componentDisplayName", () => ({
  getComponentDisplayName: (_registry: unknown, component: LayoutComponent) =>
    component.name ?? component.type,
}));

vi.mock("../../utils/codeEditor", () => ({
  default: ({
    data,
    setData,
    language,
  }: {
    data: string;
    setData: (value: string) => void;
    language: string;
  }) => (
    <div data-testid="code-editor">
      <span data-testid="code-value">{data}</span>

      <span data-testid="code-language">{language}</span>

      <button type="button" onClick={() => setData('builder.show("test");')}>
        change-code
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

beforeEach(() => {
  vi.spyOn(crypto, "randomUUID").mockReturnValue(
    "00000000-0000-4000-8000-000000000001",
  );
});

const createComponents = (): LayoutComponent[] =>
  [
    {
      id: "slide-1",
      name: "메인 슬라이드",
      type: "container",
      order: 0,
      props: {},
      children: [
        {
          id: "heading-1",
          type: "heading",
          order: 0,
          props: {
            componentName: "메인 제목",
            text: "제목",
            level: 1,
          },
        },
        {
          id: "button-1",
          name: "시작 버튼",
          type: "button",
          order: 1,
          props: {
            title: "시작",
          },
        },
      ],
    },
  ] as LayoutComponent[];

const createAction = (
  overrides: Partial<ComponentJsAction> = {},
): ComponentJsAction => ({
  id: "action-1",
  event: "click",
  code: "",
  enabled: true,
  stopPropagation: false,
  preventDefault: false,
  ...overrides,
});

const createProps = (actions: ComponentJsAction[] = [createAction()]) => ({
  components: createComponents(),
  actions,
  onChange: vi.fn(),
});

describe("EditJsActionTab", () => {
  it("JS Actions 제목을 렌더링한다", () => {
    const props = createProps();
    render(<EditJsActionTab {...props} />);
    expect(screen.getByText("JS Actions")).toBeInTheDocument();
  });

  it("action 개수를 표시한다", () => {
    const props = createProps([
      createAction({
        id: "action-1",
      }),
      createAction({
        id: "action-2",
      }),
    ]);
    render(<EditJsActionTab {...props} />);
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("Action 추가 시 기본 action을 추가한다", () => {
    const props = createProps([]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: /Action 추가/,
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        id: "00000000-0000-4000-8000-000000000001",
        event: "click",
        code: "",
        enabled: true,
        stopPropagation: false,
        preventDefault: false,
      },
    ]);
  });

  it("기존 actions 뒤에 새 action을 추가한다", () => {
    const action = createAction();
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: /Action 추가/,
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      action,
      {
        id: "00000000-0000-4000-8000-000000000001",
        event: "click",
        code: "",
        enabled: true,
        stopPropagation: false,
        preventDefault: false,
      },
    ]);
  });

  it("action을 삭제한다", () => {
    const first = createAction({
      id: "action-1",
    });
    const second = createAction({
      id: "action-2",
    });
    const props = createProps([first, second]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getAllByRole("button", {
        name: "삭제",
      })[0],
    );
    expect(props.onChange).toHaveBeenCalledWith([second]);
  });

  it("모든 이벤트 옵션을 렌더링한다", () => {
    const props = createProps();
    render(<EditJsActionTab {...props} />);
    const eventSelect = screen.getAllByRole("combobox")[0];
    const options = eventSelect.querySelectorAll("option");
    expect(options).toHaveLength(8);
    expect(Array.from(options).map((option) => option.value)).toEqual([
      "click",
      "dblclick",
      "mouseenter",
      "mouseleave",
      "focus",
      "blur",
      "input",
      "change",
    ]);
  });

  it("event를 변경한다", () => {
    const action = createAction();
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.change(screen.getAllByRole("combobox")[0], {
      target: {
        value: "dblclick",
      },
    });
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        event: "dblclick",
      },
    ]);
  });

  it("enabled 상태를 표시한다", () => {
    const props = createProps([
      createAction({
        enabled: true,
      }),
    ]);
    render(<EditJsActionTab {...props} />);
    expect(screen.getByText("Enabled")).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", {
        name: "실행",
      }),
    ).toBeChecked();
  });

  it("enabled false 상태를 표시한다", () => {
    const props = createProps([
      createAction({
        enabled: false,
      }),
    ]);
    render(<EditJsActionTab {...props} />);
    expect(screen.getByText("Disabled")).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", {
        name: "실행",
      }),
    ).not.toBeChecked();
  });

  it("enabled를 변경한다", () => {
    const action = createAction({
      enabled: true,
    });
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "실행",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        enabled: false,
      },
    ]);
  });

  it("stopPropagation을 변경한다", () => {
    const action = createAction();
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "이벤트전파방지",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        stopPropagation: true,
      },
    ]);
  });

  it("preventDefault를 변경한다", () => {
    const action = createAction();
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: "기본 동작 방지",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        preventDefault: true,
      },
    ]);
  });

  it("대상 컴포넌트 옵션을 재귀적으로 렌더링한다", () => {
    const props = createProps();
    render(<EditJsActionTab {...props} />);
    const targetSelect = screen.getAllByRole("combobox")[1];
    expect(
      targetSelect.querySelector('option[value="slide-1"]'),
    ).toBeInTheDocument();
    expect(
      targetSelect.querySelector('option[value="heading-1"]'),
    ).toBeInTheDocument();
    expect(
      targetSelect.querySelector('option[value="button-1"]'),
    ).toBeInTheDocument();
  });

  it("대상 컴포넌트를 변경한다", () => {
    const action = createAction();
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.change(screen.getAllByRole("combobox")[1], {
      target: {
        value: "button-1",
      },
    });
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        targetComponentId: "button-1",
      },
    ]);
  });

  it("선택된 대상 컴포넌트 ID를 표시한다", () => {
    const props = createProps([
      createAction({
        targetComponentId: "button-1",
      }),
    ]);
    render(<EditJsActionTab {...props} />);
    expect(screen.getByText("button-1")).toBeInTheDocument();
  });

  it("대상이 없으면 대상 기반 빠른 동작을 비활성화한다", () => {
    const props = createProps();
    render(<EditJsActionTab {...props} />);
    expect(
      screen.getByRole("button", {
        name: "Show",
      }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", {
        name: "Hide",
      }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", {
        name: "Toggle",
      }),
    ).toBeDisabled();
  });

  it("Show를 누르면 코드를 추가한다", () => {
    const action = createAction({
      code: "",
      targetComponentId: "button-1",
    });
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Show",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: 'builder.show("button-1");',
      },
    ]);
  });

  it("기존 코드 뒤에 새 코드를 줄바꿈하여 추가한다", () => {
    const action = createAction({
      code: 'builder.hide("button-1");   ',
      targetComponentId: "button-1",
    });
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Show",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: 'builder.hide("button-1");\nbuilder.show("button-1");',
      },
    ]);
  });

  it("Set Value 코드를 추가한다", () => {
    const action = createAction({
      targetComponentId: "button-1",
    });
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.change(screen.getByPlaceholderText("설정할 값"), {
      target: {
        value: "hello",
      },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: "Set Value",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: 'builder.setValue("button-1", "hello");',
      },
    ]);
  });

  it("Set Text는 텍스트가 없으면 비활성화된다", () => {
    const props = createProps([
      createAction({
        targetComponentId: "button-1",
      }),
    ]);
    render(<EditJsActionTab {...props} />);
    expect(
      screen.getByRole("button", {
        name: "Set Text",
      }),
    ).toBeDisabled();
  });

  it("Set Text 코드를 추가한다", () => {
    const action = createAction({
      targetComponentId: "heading-1",
    });
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.change(screen.getByPlaceholderText("변경할 텍스트"), {
      target: {
        value: "새 제목",
      },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: "Set Text",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: 'builder.setText("heading-1", "새 제목");',
      },
    ]);
  });

  it("Set Style 코드를 추가한다", () => {
    const action = createAction({
      targetComponentId: "heading-1",
    });
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.change(screen.getByPlaceholderText("예: background-color"), {
      target: {
        value: "color",
      },
    });
    fireEvent.change(screen.getByPlaceholderText("예: red"), {
      target: {
        value: "blue",
      },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: "Set Style",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: 'builder.setStyle("heading-1", "color", "blue");',
      },
    ]);
  });

  it("Navigate 코드를 추가한다", () => {
    const action = createAction();
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.change(screen.getByPlaceholderText("https://example.com"), {
      target: {
        value: "https://openai.com",
      },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: "Navigate",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: 'builder.navigate("https://openai.com");',
      },
    ]);
  });

  it("Delay 코드를 추가한다", () => {
    const action = createAction();
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.change(screen.getByRole("spinbutton"), {
      target: {
        value: "500",
      },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: "Delay",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: "await builder.delay(500);",
      },
    ]);
  });

  it("Delay가 비어 있으면 0을 사용한다", () => {
    const action = createAction();
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Delay",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: "await builder.delay(0);",
      },
    ]);
  });

  it("CodeEditor에 현재 코드를 전달한다", () => {
    const props = createProps([
      createAction({
        code: 'console.log("hello");',
      }),
    ]);
    render(<EditJsActionTab {...props} />);
    expect(screen.getByTestId("code-value")).toHaveTextContent(
      'console.log("hello");',
    );
  });

  it("CodeEditor language는 javascript이다", () => {
    const props = createProps();
    render(<EditJsActionTab {...props} />);
    expect(screen.getByTestId("code-language")).toHaveTextContent("javascript");
  });

  it("CodeEditor에서 코드를 변경한다", () => {
    const action = createAction({
      code: "",
    });
    const props = createProps([action]);
    render(<EditJsActionTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-code",
      }),
    );
    expect(props.onChange).toHaveBeenCalledWith([
      {
        ...action,
        code: 'builder.show("test");',
      },
    ]);
  });
});
