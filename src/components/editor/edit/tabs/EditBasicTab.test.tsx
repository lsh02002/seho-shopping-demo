import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentLayout, LayoutComponent } from "../../../../types/types";
import EditBasicTab from "./EditBasicTab";

const mocks = vi.hoisted(() => ({
  componentRegistry: {
    heading: {
      label: "Heading",
    },
  },
  renderComponentEditor: vi.fn(),
}));

vi.mock("../../../../context/usehooks", () => ({
  useEditorConfig: () => ({
    components: mocks.componentRegistry,
  }),
}));

vi.mock("../../registry/componentRegistry", () => ({
  renderComponentEditor: mocks.renderComponentEditor,
}));

vi.mock("../fields/EditPositionFields", () => ({
  default: ({
    editLayout,
    setEditLayout,
    onLayoutChange,
    positionParentOptions,
    onPositionParentChange,
  }: {
    editLayout: ComponentLayout;
    setEditLayout: (
      updater: ComponentLayout | ((prev: ComponentLayout) => ComponentLayout),
    ) => void;
    onLayoutChange: (layout: Partial<ComponentLayout>) => void;
    positionParentOptions: {
      id: string;
      label: string;
      disabled?: boolean;
    }[];
    onPositionParentChange: (parentId: string | null) => void;
  }) => (
    <div data-testid="edit-position-fields">
      <span data-testid="position-value">{editLayout.position}</span>

      <span data-testid="position-parent-count">
        {positionParentOptions.length}
      </span>

      <button
        type="button"
        onClick={() =>
          onLayoutChange({
            position: "absolute",
          })
        }
      >
        change-layout
      </button>

      <button type="button" onClick={() => onPositionParentChange("parent-2")}>
        change-parent
      </button>

      <button
        type="button"
        onClick={() =>
          setEditLayout((prev) => ({
            ...prev,
            x: 100,
          }))
        }
      >
        change-edit-layout
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

beforeEach(() => {
  mocks.renderComponentEditor.mockReturnValue(
    <div data-testid="component-editor">component-editor</div>,
  );
});

const createComponent = (): LayoutComponent =>
  ({
    id: "heading-1",
    type: "heading",
    order: 0,
    props: {
      text: "제목",
      level: 1,
    },
    layout: {
      position: "relative",
    },
  }) as LayoutComponent;

const createProps = () => ({
  component: createComponent(),
  editLayout: {
    position: "relative",
    x: 10,
    y: 20,
  } satisfies ComponentLayout,
  positionParentOptions: [
    {
      id: "parent-1",
      label: "첫 번째 부모",
    },
    {
      id: "parent-2",
      label: "두 번째 부모",
      disabled: true,
    },
  ],
  setEditLayout: vi.fn(),
  onLayoutChange: vi.fn(),
  onPositionParentChange: vi.fn(),
  updateComponent: vi.fn(),
});

describe("EditBasicTab", () => {
  it("EditPositionFields를 렌더링한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByTestId("edit-position-fields")).toBeInTheDocument();
  });

  it("editLayout을 EditPositionFields에 전달한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByTestId("position-value")).toHaveTextContent("relative");
  });

  it("positionParentOptions를 EditPositionFields에 전달한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByTestId("position-parent-count")).toHaveTextContent("2");
  });

  it("onLayoutChange를 EditPositionFields에 전달한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-layout",
      }),
    );
    expect(props.onLayoutChange).toHaveBeenCalledTimes(1);
    expect(props.onLayoutChange).toHaveBeenCalledWith({
      position: "absolute",
    });
  });

  it("onPositionParentChange를 EditPositionFields에 전달한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-parent",
      }),
    );
    expect(props.onPositionParentChange).toHaveBeenCalledTimes(1);
    expect(props.onPositionParentChange).toHaveBeenCalledWith("parent-2");
  });

  it("setEditLayout을 EditPositionFields에 전달한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-edit-layout",
      }),
    );
    expect(props.setEditLayout).toHaveBeenCalledTimes(1);
    const updater = props.setEditLayout.mock.calls[0][0] as (
      prev: ComponentLayout,
    ) => ComponentLayout;
    expect(
      updater({
        position: "relative",
        x: 10,
      }),
    ).toEqual({
      position: "relative",
      x: 100,
    });
  });

  it("타입 label을 렌더링한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByText("타입")).toBeInTheDocument();
  });

  it("component type을 표시한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByDisplayValue("heading")).toBeInTheDocument();
  });

  it("component type input은 text 타입이다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByDisplayValue("heading")).toHaveAttribute("type", "text");
  });

  it("component type input은 disabled 상태이다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByDisplayValue("heading")).toBeDisabled();
  });

  it("component type input에 form-control 클래스를 적용한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByDisplayValue("heading")).toHaveClass("form-control");
  });

  it("renderComponentEditor를 호출한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(mocks.renderComponentEditor).toHaveBeenCalledTimes(1);
  });

  it("renderComponentEditor에 registry와 component를 전달한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(mocks.renderComponentEditor).toHaveBeenCalledWith(
      mocks.componentRegistry,
      {
        component: props.component,
        updateComponent: props.updateComponent,
      },
    );
  });

  it("renderComponentEditor의 결과를 렌더링한다", () => {
    const props = createProps();
    render(<EditBasicTab {...props} />);
    expect(screen.getByTestId("component-editor")).toHaveTextContent(
      "component-editor",
    );
  });

  it("다른 component type도 그대로 표시한다", () => {
    const props = createProps();
    props.component = {
      ...props.component,
      type: "button",
    } as LayoutComponent;
    render(<EditBasicTab {...props} />);
    expect(screen.getByDisplayValue("button")).toBeDisabled();
  });
});
