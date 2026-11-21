import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CSSProperties } from "react";
import type { ComponentLayout, LayoutComponent } from "../../../types/types";
import EditComponentPanel from "./EditComponentPanel";

const mocks = vi.hoisted(() => ({
  editTab: "basic",
  setEditTab: vi.fn(),
}));

vi.mock("../../../context/usehooks", () => ({
  useLogin: () => ({
    editTab: mocks.editTab,
    setEditTab: mocks.setEditTab,
  }),
}));

vi.mock("./tabs/EditBasicTab", () => ({
  default: ({
    component,
    onLayoutChange,
    updateComponent,
  }: {
    component: LayoutComponent;
    onLayoutChange: (layout: Partial<ComponentLayout>) => void;
    updateComponent: (
      updater: (component: LayoutComponent) => LayoutComponent,
      recordHistory?: boolean,
    ) => void;
  }) => (
    <div data-testid="basic-tab">
      <span>{component.id}</span>

      <button
        type="button"
        onClick={() =>
          onLayoutChange({
            x: 100,
          })
        }
      >
        basic-layout
      </button>

      <button
        type="button"
        onClick={() =>
          updateComponent((current) => ({
            ...current,
            name: "변경됨",
          }))
        }
      >
        basic-update
      </button>
    </div>
  ),
}));

vi.mock("./tabs/EditStyleTab", () => ({
  default: ({
    isParentComponent,
    onLayoutChange,
    onApply,
  }: {
    isParentComponent: boolean;
    onLayoutChange: (layout: Partial<ComponentLayout>) => void;
    onApply: (
      target: "style" | "contentStyle",
      key: keyof CSSProperties,
      value: CSSProperties[keyof CSSProperties],
    ) => void;
  }) => (
    <div data-testid="style-tab">
      <span data-testid="is-parent">{String(isParentComponent)}</span>

      <button
        type="button"
        onClick={() =>
          onLayoutChange({
            width: 300,
          })
        }
      >
        style-layout
      </button>

      <button
        type="button"
        onClick={() => onApply("contentStyle", "color", "red")}
      >
        style-apply
      </button>
    </div>
  ),
}));

vi.mock("./tabs/EditCssTab", () => ({
  default: ({
    value,
    onValueChange,
    onApply,
  }: {
    value: string;
    onValueChange: (value: string) => void;
    onApply: () => void;
  }) => (
    <div data-testid="css-tab">
      <span>{value}</span>

      <button type="button" onClick={() => onValueChange("& { color: red; }")}>
        css-change
      </button>

      <button type="button" onClick={onApply}>
        css-apply
      </button>
    </div>
  ),
}));

vi.mock("./tabs/EditJsActionTab", () => ({
  EditJsActionTab: ({
    actions,
    components,
    onChange,
  }: {
    actions: unknown[];
    components: LayoutComponent[];
    onChange: (actions: unknown[]) => void;
  }) => (
    <div data-testid="js-tab">
      <span data-testid="js-count">{actions.length}</span>

      <span data-testid="component-count">{components.length}</span>

      <button
        type="button"
        onClick={() =>
          onChange([
            {
              id: "new-action",
              event: "click",
              code: "",
            },
          ])
        }
      >
        js-change
      </button>
    </div>
  ),
}));

vi.mock("../librarypanel/ComponentLibraryPanel", () => ({
  default: ({
    favorites,
    hasSelectedComponent,
    onAddSelected,
  }: {
    favorites: unknown[];
    hasSelectedComponent: boolean;
    onAddSelected: () => void;
  }) => (
    <div data-testid="library-panel">
      <span data-testid="favorite-count">{favorites.length}</span>

      <span data-testid="has-selected">{String(hasSelectedComponent)}</span>

      <button type="button" onClick={onAddSelected}>
        add-favorite
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

beforeEach(() => {
  mocks.editTab = "basic";
});

const createComponent = (
  overrides: Partial<LayoutComponent> = {},
): LayoutComponent =>
  ({
    id: "button-1",
    type: "button",
    order: 0,
    name: "테스트 버튼",
    props: {
      title: "버튼",
    },
    style: {
      backgroundColor: "red",
    },
    contentStyle: {
      color: "white",
    },
    ...overrides,
  }) as LayoutComponent;

const createProps = (overrides: Record<string, unknown> = {}) => {
  const component = createComponent();
  return {
    components: [component],
    isMobile: false,
    showEditModal: true,
    setShowEditModal: vi.fn(),
    draftComponent: component,
    updateDraftComponent: vi.fn(),
    selectedComponentIds: ["button-1"],
    editorSyncKey: 0,
    editType: "button" as const,
    editComponentName: "테스트 버튼",
    editStyle: {
      backgroundColor: "red",
    } satisfies CSSProperties,
    setEditStyle: vi.fn(),
    editContentStyle: {
      color: "white",
    } satisfies CSSProperties,
    setEditContentStyle: vi.fn(),
    editCustomCss: "& { color: blue; }",
    setEditCustomCss: vi.fn(),
    resetEditPanelToSelected: vi.fn(),
    favoriteComponents: [],
    addSelectedComponentToFavorites: vi.fn(),
    insertFavoriteComponent: vi.fn(),
    removeFavoriteComponent: vi.fn(),
    editLayout: {
      position: "relative",
    } satisfies ComponentLayout,
    setEditLayout: vi.fn(),
    onLayoutChange: vi.fn(),
    templateFiles: [],
    setTemplateFiles: vi.fn(),
    selectedTemplateId: null,
    setSelectedTemplateId: vi.fn(),
    onImmediateChange: vi.fn(),
    onStyleApply: vi.fn(),
    onCustomCssApply: vi.fn(),
    saveEditedComponent: vi.fn(),
    positionParentOptions: [
      {
        id: "parent-1",
        label: "Parent 1",
      },
    ],
    onPositionParentChange: vi.fn(),
    ...overrides,
    selectedGlobalArea: null,
    templateSettings: {
      headerTemplateId: null,
      footerTemplateId: null,
    },
    storeId: 1,
  };
};

describe("EditComponentPanel", () => {
  it("데스크톱에서는 패널을 렌더링한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(screen.getByText("컴포넌트 수정")).toBeInTheDocument();
  });

  it("모바일에서 showEditModal이 false면 렌더링하지 않는다", () => {
    const props = createProps({
      isMobile: true,
      showEditModal: false,
    });
    const { container } = render(<EditComponentPanel {...props} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("모바일에서 modal이 열리면 렌더링한다", () => {
    const props = createProps({
      isMobile: true,
      showEditModal: true,
    });
    render(<EditComponentPanel {...props} />);
    expect(screen.getByText("컴포넌트 수정")).toBeInTheDocument();
  });

  it("모바일 닫기 버튼으로 modal을 닫는다", () => {
    const props = createProps({
      isMobile: true,
      showEditModal: true,
    });
    const { container } = render(<EditComponentPanel {...props} />);
    const closeButton = container.querySelector(".btn-close");
    expect(closeButton).not.toBeNull();
    fireEvent.click(closeButton!);
    expect(props.setShowEditModal).toHaveBeenCalledWith(false);
  });

  it("모바일 backdrop 클릭 시 modal을 닫는다", () => {
    const props = createProps({
      isMobile: true,
      showEditModal: true,
    });
    const { container } = render(<EditComponentPanel {...props} />);
    const backdrop = container.querySelector(".modal-backdrop");
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop!);
    expect(props.setShowEditModal).toHaveBeenCalledWith(false);
  });

  it("선택된 컴포넌트 이름을 표시한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(screen.getByText("테스트 버튼")).toBeInTheDocument();
  });

  it("컴포넌트 이름이 없으면 editType을 표시한다", () => {
    const props = createProps({
      editComponentName: "",
    });
    render(<EditComponentPanel {...props} />);
    expect(screen.getByText("button")).toBeInTheDocument();
  });

  it("선택된 컴포넌트가 없으면 안내를 표시한다", () => {
    const props = createProps({
      selectedComponentIds: [],
    });
    render(<EditComponentPanel {...props} />);
    expect(screen.getByText("선택된 컴포넌트 없음")).toBeInTheDocument();
    expect(
      screen.getByText("편집할 컴포넌트를 선택해주세요."),
    ).toBeInTheDocument();
  });

  it("단일 선택이면 탭 메뉴를 렌더링한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(
      screen.getByRole("button", {
        name: "기본 설정",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "스타일",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Custom CSS",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "JS Actions",
      }),
    ).toBeInTheDocument();
  });

  it("탭 클릭 시 setEditTab을 호출한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Custom CSS",
      }),
    );
    expect(mocks.setEditTab).toHaveBeenCalledWith("css");
  });

  it("현재 탭에 active 클래스를 적용한다", () => {
    mocks.editTab = "style";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(
      screen.getByRole("button", {
        name: "스타일",
      }),
    ).toHaveClass("active");
  });

  it("jsActions가 있으면 JS Actions 탭에 체크를 표시한다", () => {
    const component = createComponent({
      jsActions: [
        {
          id: "action-1",
          event: "click",
          code: "",
        },
      ],
    });
    const props = createProps({
      draftComponent: component,
    });
    render(<EditComponentPanel {...props} />);
    expect(
      screen.getByRole("button", {
        name: "JS Actions (✓)",
      }),
    ).toBeInTheDocument();
  });

  it("멀티 셀렉션 상태를 표시한다", () => {
    const props = createProps({
      selectedComponentIds: ["button-1", "button-2", "button-3"],
    });
    render(<EditComponentPanel {...props} />);
    expect(screen.getByText("멀티 셀렉션")).toBeInTheDocument();
    expect(screen.getAllByText("3개 컴포넌트 선택됨").length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getByText("여러 컴포넌트가 선택되어 있습니다."),
    ).toBeInTheDocument();
  });

  it("멀티 셀렉션이면 탭을 숨긴다", () => {
    const props = createProps({
      selectedComponentIds: ["button-1", "button-2"],
    });
    render(<EditComponentPanel {...props} />);
    expect(
      screen.queryByRole("button", {
        name: "기본 설정",
      }),
    ).not.toBeInTheDocument();
  });

  it("단일 선택 시 resetEditPanelToSelected를 호출한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(props.resetEditPanelToSelected).toHaveBeenCalledTimes(1);
  });

  it("선택이 없으면 resetEditPanelToSelected를 호출하지 않는다", () => {
    const props = createProps({
      selectedComponentIds: [],
    });
    render(<EditComponentPanel {...props} />);
    expect(props.resetEditPanelToSelected).not.toHaveBeenCalled();
  });

  it("멀티 셀렉션이면 resetEditPanelToSelected를 호출하지 않는다", () => {
    const props = createProps({
      selectedComponentIds: ["button-1", "button-2"],
    });
    render(<EditComponentPanel {...props} />);
    expect(props.resetEditPanelToSelected).not.toHaveBeenCalled();
  });

  it("basic 탭을 렌더링한다", () => {
    mocks.editTab = "basic";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("basic-tab")).toBeInTheDocument();
  });

  it("basic 탭에서 draftComponent가 없으면 로딩 안내를 표시한다", () => {
    mocks.editTab = "basic";
    const props = createProps({
      draftComponent: null,
    });
    render(<EditComponentPanel {...props} />);
    expect(
      screen.getByText("편집 데이터를 불러오는 중입니다."),
    ).toBeInTheDocument();
  });

  it("basic 탭의 layout 변경에 primarySelectedId를 붙인다", () => {
    mocks.editTab = "basic";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "basic-layout",
      }),
    );
    expect(props.onLayoutChange).toHaveBeenCalledWith("button-1", {
      x: 100,
    });
  });

  it("basic 탭에 updateDraftComponent를 전달한다", () => {
    mocks.editTab = "basic";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "basic-update",
      }),
    );
    expect(props.updateDraftComponent).toHaveBeenCalledTimes(1);
  });

  it("style 탭을 렌더링한다", () => {
    mocks.editTab = "style";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("style-tab")).toBeInTheDocument();
  });

  it("일반 컴포넌트는 isParentComponent false이다", () => {
    mocks.editTab = "style";
    const props = createProps({
      editType: "button",
    });
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("is-parent")).toHaveTextContent("false");
  });

  it("container는 isParentComponent true이다", () => {
    mocks.editTab = "style";
    const props = createProps({
      editType: "container",
    });
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("is-parent")).toHaveTextContent("true");
  });

  it("style 탭 layout 변경에 primarySelectedId를 붙인다", () => {
    mocks.editTab = "style";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "style-layout",
      }),
    );
    expect(props.onLayoutChange).toHaveBeenCalledWith("button-1", {
      width: 300,
    });
  });

  it("style apply를 전달한다", () => {
    mocks.editTab = "style";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "style-apply",
      }),
    );
    expect(props.onStyleApply).toHaveBeenCalledWith(
      "contentStyle",
      "color",
      "red",
    );
  });

  it("css 탭에 현재 custom css를 전달한다", () => {
    mocks.editTab = "css";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("css-tab")).toHaveTextContent(
      "& { color: blue; }",
    );
  });

  it("css 변경을 setEditCustomCss에 전달한다", () => {
    mocks.editTab = "css";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "css-change",
      }),
    );
    expect(props.setEditCustomCss).toHaveBeenCalledWith("& { color: red; }");
  });

  it("css 적용 시 현재 editCustomCss를 전달한다", () => {
    mocks.editTab = "css";
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "css-apply",
      }),
    );
    expect(props.onCustomCssApply).toHaveBeenCalledWith("& { color: blue; }");
  });

  it("js-actions 탭에 actions를 전달한다", () => {
    mocks.editTab = "js-actions";
    const component = createComponent({
      jsActions: [
        {
          id: "action-1",
          event: "click",
          code: "",
        },
      ],
    });
    const props = createProps({
      draftComponent: component,
    });
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("js-count")).toHaveTextContent("1");
    expect(screen.getByTestId("component-count")).toHaveTextContent("1");
  });

  it("js-actions 변경 시 draftComponent의 jsActions를 변경한다", () => {
    mocks.editTab = "js-actions";
    const component = createComponent({
      jsActions: [],
    });
    const props = createProps({
      draftComponent: component,
    });
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "js-change",
      }),
    );
    expect(props.updateDraftComponent).toHaveBeenCalledTimes(1);
    const updater = props.updateDraftComponent.mock.calls[0][0] as (
      current: LayoutComponent,
    ) => LayoutComponent;
    expect(updater(component)).toEqual({
      ...component,
      jsActions: [
        {
          id: "new-action",
          event: "click",
          code: "",
        },
      ],
    });
  });

  it("스타일 초기화 버튼을 렌더링한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(
      screen.getByRole("button", {
        name: "스타일 초기화",
      }),
    ).toBeInTheDocument();
  });

  it("스타일 초기화 시 편집 style state를 비운다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "스타일 초기화",
      }),
    );
    expect(props.setEditStyle).toHaveBeenCalledWith({});
    expect(props.setEditContentStyle).toHaveBeenCalledWith({});
  });

  it("스타일 초기화 시 component style도 비운다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "스타일 초기화",
      }),
    );
    expect(props.onImmediateChange).toHaveBeenCalledTimes(1);
    const updater = props.onImmediateChange.mock.calls[0][0] as (
      component: LayoutComponent,
    ) => LayoutComponent;
    const component = createComponent();
    expect(updater(component)).toEqual({
      ...component,
      style: {},
      contentStyle: {},
    });
  });

  it("선택이 없으면 스타일 초기화 버튼을 숨긴다", () => {
    const props = createProps({
      selectedComponentIds: [],
    });
    render(<EditComponentPanel {...props} />);
    expect(
      screen.queryByRole("button", {
        name: "스타일 초기화",
      }),
    ).not.toBeInTheDocument();
  });

  it("멀티 셀렉션이면 스타일 초기화 버튼을 숨긴다", () => {
    const props = createProps({
      selectedComponentIds: ["button-1", "button-2"],
    });
    render(<EditComponentPanel {...props} />);
    expect(
      screen.queryByRole("button", {
        name: "스타일 초기화",
      }),
    ).not.toBeInTheDocument();
  });

  it("ComponentLibraryPanel을 렌더링한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("library-panel")).toBeInTheDocument();
  });

  it("단일 선택이면 library에 hasSelectedComponent true를 전달한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("has-selected")).toHaveTextContent("true");
  });

  it("멀티 선택이면 library에 hasSelectedComponent false를 전달한다", () => {
    const props = createProps({
      selectedComponentIds: ["button-1", "button-2"],
    });
    render(<EditComponentPanel {...props} />);
    expect(screen.getByTestId("has-selected")).toHaveTextContent("false");
  });

  it("favorite 추가 callback을 전달한다", () => {
    const props = createProps();
    render(<EditComponentPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "add-favorite",
      }),
    );
    expect(props.addSelectedComponentToFavorites).toHaveBeenCalledTimes(1);
  });
});
