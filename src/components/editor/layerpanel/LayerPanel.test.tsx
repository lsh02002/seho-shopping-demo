import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import type { PublishedSectionMap } from "../hooks/usePublishedSections";
import LayerPanel from "./LayerPanel";

const mocks = vi.hoisted(() => ({
  getComponentDisplayName: vi.fn(),
}));

vi.mock("../utils/componentDisplayName", () => ({
  getComponentDisplayName: mocks.getComponentDisplayName,
}));

vi.mock("../../../context/usehooks", () => ({
  useEditorConfig: () => ({
    components: {},
  }),
}));

const createButton = (id: string, order = 0): LayoutComponent =>
  ({
    id,
    name: id,
    type: "button",
    order,
    props: {
      title: id,
    },
  }) as LayoutComponent;

const createContainer = (
  id: string,
  children: LayoutComponent[] = [],
  order = 0,
): LayoutComponent =>
  ({
    id,
    name: id,
    type: "container",
    order,
    props: {
      title: id,
    },
    children,
  }) as LayoutComponent;

const createProps = (overrides: Record<string, unknown> = {}) => ({
  previewMode: false,
  visible: true,
  components: [
    createContainer(
      "container-1",
      [createButton("button-1", 0), createButton("button-2", 1)],
      0,
    ),
    createButton("button-3", 1),
  ],
  selectedComponentIds: [],
  draggingIds: [],
  search: "",
  activeDropTarget: null,
  setSelectedComponentIds: vi.fn(),
  scrollToCanvasComponent: vi.fn(),
  onSearchChange: vi.fn(),
  onSelect: vi.fn(),
  onEdit: vi.fn(),
  onAddFavorite: vi.fn(),
  onDragStart: vi.fn(),
  onDragEnd: vi.fn(),
  onPointerDragStart: vi.fn(),
  onPointerDragMove: vi.fn(),
  onPointerDragEnd: vi.fn(),
  onPointerDragCancel: vi.fn(),
  onDrop: vi.fn(),
  onActiveDropTargetChange: vi.fn(),
  headerComponents: [],
  footerComponents: [],
  selectedGlobalArea: null,
  onSelectGlobalArea: vi.fn(),
  onEditGlobalArea: vi.fn(),
  publishedSections: {},
  onEditSection: vi.fn(),
  ...overrides,
});

beforeEach(() => {
  mocks.getComponentDisplayName.mockImplementation(
    (_registry: unknown, component: LayoutComponent) => component.id,
  );

  Object.defineProperty(globalThis, "CSS", {
    configurable: true,
    value: {
      escape: vi.fn((value: string) => value),
    },
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("LayerPanel", () => {
  it("visible이 false면 렌더링하지 않는다", () => {
    const { container } = render(
      <LayerPanel
        {...createProps({
          visible: false,
        })}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("component tree를 렌더링한다", () => {
    render(<LayerPanel {...createProps()} />);
    expect(screen.getByText("container-1")).toBeInTheDocument();
    expect(screen.getByText("button-1")).toBeInTheDocument();
    expect(screen.getByText("button-2")).toBeInTheDocument();
    expect(screen.getByText("button-3")).toBeInTheDocument();
  });

  it("order 순서로 component를 렌더링한다", () => {
    render(
      <LayerPanel
        {...createProps({
          components: [createButton("second", 2), createButton("first", 1)],
        })}
      />,
    );
    const items = document.querySelectorAll(".layer-tree-item");
    expect(items[0]).toHaveTextContent("first");
    expect(items[1]).toHaveTextContent("second");
  });

  it("component가 없으면 안내 문구를 표시한다", () => {
    render(
      <LayerPanel
        {...createProps({
          components: [],
        })}
      />,
    );
    expect(screen.getByText("컴포넌트가 없습니다.")).toBeInTheDocument();
  });

  it("검색 상태에서 component가 없으면 검색 결과 문구를 표시한다", () => {
    render(
      <LayerPanel
        {...createProps({
          components: [],
          search: "button",
        })}
      />,
    );
    expect(
      screen.getByText('"button" 검색 결과가 없습니다.'),
    ).toBeInTheDocument();
  });

  it("검색어를 변경한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    fireEvent.change(screen.getByPlaceholderText("이름 또는 타입 검색"), {
      target: {
        value: "button",
      },
    });
    expect(props.onSearchChange).toHaveBeenCalledWith("button");
  });

  it("검색 초기화 버튼을 누르면 검색어를 초기화한다", () => {
    const props = createProps({
      search: "button",
    });
    render(<LayerPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "검색 초기화",
      }),
    );
    expect(props.onSearchChange).toHaveBeenCalledWith("");
  });

  it("검색어를 highlight한다", () => {
    render(
      <LayerPanel
        {...createProps({
          components: [createButton("Button Item")],
          search: "button",
        })}
      />,
    );
    const mark = document.querySelector("mark");
    expect(mark).toHaveTextContent("Button");
  });

  it("일반 클릭 시 component를 선택하고 canvas로 이동한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    fireEvent.click(screen.getByText("button-1").closest(".layer-tree-item")!);
    expect(props.onSelect).toHaveBeenCalledWith("button-1", false, false);
    expect(props.scrollToCanvasComponent).toHaveBeenCalledWith("button-1");
  });

  it("Ctrl 클릭 시 multiSelect를 true로 전달한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    fireEvent.click(screen.getByText("button-1").closest(".layer-tree-item")!, {
      ctrlKey: true,
    });
    expect(props.onSelect).toHaveBeenCalledWith("button-1", false, true);
  });

  it("Meta 클릭 시 multiSelect를 true로 전달한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    fireEvent.click(screen.getByText("button-1").closest(".layer-tree-item")!, {
      metaKey: true,
    });
    expect(props.onSelect).toHaveBeenCalledWith("button-1", false, true);
  });

  it("Shift 클릭 시 anchor부터 현재 component까지 범위 선택한다", () => {
    const setSelectedComponentIds = vi.fn();
    const props = createProps({
      setSelectedComponentIds,
    });
    render(<LayerPanel {...props} />);
    fireEvent.click(
      screen.getByText("container-1").closest(".layer-tree-item")!,
    );
    fireEvent.click(screen.getByText("button-2").closest(".layer-tree-item")!, {
      shiftKey: true,
    });
    expect(setSelectedComponentIds).toHaveBeenCalledWith([
      "container-1",
      "button-1",
      "button-2",
    ]);
  });

  it("Ctrl + Shift 클릭 시 기존 selection에 범위를 추가한다", () => {
    const setSelectedComponentIds = vi.fn();
    const props = createProps({
      selectedComponentIds: ["button-3"],
      setSelectedComponentIds,
    });
    render(<LayerPanel {...props} />);
    fireEvent.click(
      screen.getByText("container-1").closest(".layer-tree-item")!,
    );
    fireEvent.click(screen.getByText("button-2").closest(".layer-tree-item")!, {
      shiftKey: true,
      ctrlKey: true,
    });
    const updater = setSelectedComponentIds.mock.calls[0][0];
    expect(updater(["button-3"])).toEqual([
      "button-3",
      "container-1",
      "button-1",
      "button-2",
    ]);
  });

  it("더블 클릭 시 edit을 호출한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    fireEvent.doubleClick(
      screen.getByText("button-1").closest(".layer-tree-item")!,
    );
    expect(props.onEdit).toHaveBeenCalledWith("button-1");
  });

  it("preview mode에서는 클릭 selection을 처리하지 않는다", () => {
    const props = createProps({
      previewMode: true,
    });
    render(<LayerPanel {...props} />);
    fireEvent.click(screen.getByText("button-1").closest(".layer-tree-item")!);
    expect(props.onSelect).not.toHaveBeenCalled();
    expect(props.scrollToCanvasComponent).not.toHaveBeenCalled();
  });

  it("preview mode에서는 더블 클릭 edit을 처리하지 않는다", () => {
    const props = createProps({
      previewMode: true,
    });
    render(<LayerPanel {...props} />);
    fireEvent.doubleClick(
      screen.getByText("button-1").closest(".layer-tree-item")!,
    );
    expect(props.onEdit).not.toHaveBeenCalled();
  });

  it("hover 시 canvas component에 layerHover를 설정한다", () => {
    const preview = document.createElement("div");
    preview.className = "builder-preview";
    const component = document.createElement("div");
    component.dataset.componentId = "button-1";
    const layoutBox = document.createElement("div");
    layoutBox.dataset.layoutBox = "true";
    component.appendChild(layoutBox);
    preview.appendChild(component);
    document.body.appendChild(preview);
    render(<LayerPanel {...createProps()} />);
    const item = screen.getByText("button-1").closest(".layer-tree-item")!;
    fireEvent.mouseEnter(item);
    expect(layoutBox.dataset.layerHover).toBe("true");
    fireEvent.mouseLeave(item);
    expect(layoutBox.dataset.layerHover).toBeUndefined();
    preview.remove();
  });

  it("JS action이 있으면 JS 표시를 렌더링한다", () => {
    const component = {
      ...createButton("button-js"),
      jsActions: [
        {
          id: "action-1",
          event: "click",
          code: "test()",
        },
      ],
    } as LayoutComponent;
    render(
      <LayerPanel
        {...createProps({
          components: [component],
        })}
      />,
    );
    expect(screen.getByText("(JS)")).toBeInTheDocument();
  });

  it("한 개만 선택된 경우 즐겨찾기 버튼을 표시한다", () => {
    const props = createProps({
      selectedComponentIds: ["button-1"],
    });
    render(<LayerPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "⭐ 즐겨찾기 등록",
      }),
    );
    expect(props.onAddFavorite).toHaveBeenCalledTimes(1);
  });

  it("여러 개 선택된 경우 즐겨찾기 버튼을 표시하지 않는다", () => {
    render(
      <LayerPanel
        {...createProps({
          selectedComponentIds: ["button-1", "button-2"],
        })}
      />,
    );
    expect(
      screen.queryByRole("button", {
        name: "⭐ 즐겨찾기 등록",
      }),
    ).not.toBeInTheDocument();
  });

  it("drag start를 전달한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const handles = document.querySelectorAll(".layer-drag-handle");
    fireEvent.dragStart(handles[1], {
      dataTransfer: {
        types: [],
      },
    });
    expect(props.onDragStart).toHaveBeenCalledWith(
      expect.anything(),
      "button-1",
    );
  });

  it("drag end를 전달한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const handle = document.querySelectorAll(".layer-drag-handle")[1];
    fireEvent.dragEnd(handle);
    expect(props.onDragEnd).toHaveBeenCalledTimes(1);
  });

  it("검색 중에는 drag start를 처리하지 않는다", () => {
    const props = createProps({
      search: "button",
    });
    render(<LayerPanel {...props} />);
    const handle = document.querySelectorAll(".layer-drag-handle")[1];
    fireEvent.dragStart(handle, {
      dataTransfer: {
        types: [],
      },
    });
    expect(props.onDragStart).not.toHaveBeenCalled();
  });

  it("pointer down을 전달한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const handle = document.querySelectorAll(".layer-drag-handle")[1];
    fireEvent.pointerDown(handle);
    expect(props.onPointerDragStart).toHaveBeenCalledWith(
      expect.anything(),
      "button-1",
    );
  });

  it("pointer move를 전달한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const handle = document.querySelectorAll(".layer-drag-handle")[1];
    fireEvent.pointerMove(handle);
    expect(props.onPointerDragMove).toHaveBeenCalledTimes(1);
  });

  it("pointer up을 전달한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const handle = document.querySelectorAll(".layer-drag-handle")[1];
    fireEvent.pointerUp(handle);
    expect(props.onPointerDragEnd).toHaveBeenCalledTimes(1);
  });

  it("pointer cancel을 전달한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const handle = document.querySelectorAll(".layer-drag-handle")[1];
    fireEvent.pointerCancel(handle);
    expect(props.onPointerDragCancel).toHaveBeenCalledTimes(1);
  });

  it("drop zone drag enter 시 active target을 변경한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const zone = document.querySelector(
      '[data-drop-parent="root"][data-drop-index="0"]',
    )!;
    fireEvent.dragEnter(zone, {
      dataTransfer: {
        types: [],
      },
    });
    expect(props.onActiveDropTargetChange).toHaveBeenCalledWith({
      parentId: null,
      index: 0,
      area: "layer",
    });
  });

  it("drop zone drag over 시 일반 component는 move로 설정한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const zone = document.querySelector(
      '[data-drop-parent="root"][data-drop-index="0"]',
    )!;
    const dataTransfer = {
      types: [],
      dropEffect: "none",
    };
    fireEvent.dragOver(zone, {
      dataTransfer,
    });
    expect(dataTransfer.dropEffect).toBe("move");
    expect(props.onActiveDropTargetChange).toHaveBeenCalledWith({
      parentId: null,
      index: 0,
      area: "layer",
    });
  });

  it("template drag over 시 copy로 설정한다", () => {
    render(<LayerPanel {...createProps()} />);
    const zone = document.querySelector(
      '[data-drop-parent="root"][data-drop-index="0"]',
    )!;
    const dataTransfer = {
      types: ["application/x-pagebuilder-template"],
      dropEffect: "none",
    };
    fireEvent.dragOver(zone, {
      dataTransfer,
    });
    expect(dataTransfer.dropEffect).toBe("copy");
  });

  it("drop 시 onDrop을 호출하고 active target을 초기화한다", () => {
    const props = createProps();
    render(<LayerPanel {...props} />);
    const zone = document.querySelector(
      '[data-drop-parent="container-1"][data-drop-index="1"]',
    )!;
    fireEvent.drop(zone, {
      dataTransfer: {
        types: [],
      },
    });
    expect(props.onDrop).toHaveBeenCalledWith(
      expect.anything(),
      "container-1",
      1,
    );
    expect(props.onActiveDropTargetChange).toHaveBeenCalledWith(null);
  });

  it("active drop target이면 active style을 적용한다", () => {
    render(
      <LayerPanel
        {...createProps({
          activeDropTarget: {
            parentId: null,
            index: 0,
            area: "layer",
          },
        })}
      />,
    );
    const zone = document.querySelector(
      '[data-drop-parent="root"][data-drop-index="0"]',
    );
    expect(zone).toHaveStyle({
      height: "18px",
    });
  });
  it("dragging component는 opacity를 낮춘다", () => {
    render(
      <LayerPanel
        {...createProps({
          draggingIds: ["button-1"],
        })}
      />,
    );
    const item = screen.getByText("button-1").closest(".layer-tree-item");
    expect(item).toHaveStyle({
      opacity: "0.4",
    });
  });

  it("선택된 component는 선택 style을 적용한다", () => {
    render(
      <LayerPanel
        {...createProps({
          selectedComponentIds: ["button-1"],
        })}
      />,
    );
    const item = screen.getByText("button-1").closest(".layer-tree-item");
    expect(item).toHaveStyle({
      background: "rgba(13, 110, 253, 0.12)",
    });
  });
});

it("헤더와 푸터 레이어를 렌더링한다", () => {
  render(
    <LayerPanel
      {...createProps({
        headerComponents: [
          createContainer("header-container", [createButton("header-button")]),
        ],
        footerComponents: [
          createContainer("footer-container", [createButton("footer-button")]),
        ],
      })}
    />,
  );

  expect(screen.getByText("HEADER (헤더)")).toBeInTheDocument();
  expect(screen.getByText("FOOTER (푸터)")).toBeInTheDocument();

  expect(screen.getByText("header-container")).toBeInTheDocument();
  expect(screen.getByText("header-button")).toBeInTheDocument();

  expect(screen.getByText("footer-container")).toBeInTheDocument();
  expect(screen.getByText("footer-button")).toBeInTheDocument();
});

it("헤더와 푸터가 없으면 공통 레이어를 표시하지 않는다", () => {
  render(<LayerPanel {...createProps()} />);

  expect(screen.queryByText("HEADER (헤더)")).not.toBeInTheDocument();

  expect(screen.queryByText("FOOTER (푸터)")).not.toBeInTheDocument();
});

it.each(["HEADER", "FOOTER"] as const)(
  "%s 클릭 시 공통 영역을 선택한다",
  (area) => {
    const props = createProps({
      headerComponents: [createContainer("header-container")],
      footerComponents: [createContainer("footer-container")],
    });

    render(<LayerPanel {...props} />);

    fireEvent.click(
      screen.getByText(area === "HEADER" ? "HEADER (헤더)" : "FOOTER (푸터)"),
    );

    expect(props.onSelectGlobalArea).toHaveBeenCalledWith(area);
    expect(props.onSelect).not.toHaveBeenCalled();
    expect(props.scrollToCanvasComponent).toHaveBeenCalledWith(
      `global-${area}`,
    );
  },
);

it.each(["HEADER", "FOOTER"] as const)(
  "%s 더블 클릭 시 공통 템플릿 편집을 호출한다",
  (area) => {
    const props = createProps({
      headerComponents: [createContainer("header-container")],
      footerComponents: [createContainer("footer-container")],
    });

    render(<LayerPanel {...props} />);

    fireEvent.doubleClick(
      screen.getByText(area === "HEADER" ? "HEADER (헤더)" : "FOOTER (푸터)"),
    );

    expect(props.onEditGlobalArea).toHaveBeenCalledWith(area);
    expect(props.onEdit).not.toHaveBeenCalled();
  },
);

it("선택된 헤더는 보라색 선택 스타일을 적용한다", () => {
  render(
    <LayerPanel
      {...createProps({
        headerComponents: [createContainer("header-container")],
        selectedGlobalArea: "HEADER",
      })}
    />,
  );

  const header = screen
    .getByText("HEADER (헤더)")
    .closest('[title="더블 클릭하여 템플릿 편집"]');

  expect(header).toHaveStyle({
    background: "rgba(139, 92, 246, 0.12)",
    border: "1px solid #8B5CF6",
  });
});

it("공통 레이어의 하위 컴포넌트 클릭 시 공통 영역을 선택한다", () => {
  const props = createProps({
    headerComponents: [
      createContainer("header-container", [createButton("header-button")]),
    ],
  });

  render(<LayerPanel {...props} />);

  fireEvent.click(screen.getByText("header-button"));

  expect(props.onSelectGlobalArea).toHaveBeenCalledWith("HEADER");
  expect(props.onSelect).not.toHaveBeenCalled();
});

it("공통 레이어에는 드래그 핸들을 생성하지 않는다", () => {
  render(
    <LayerPanel
      {...createProps({
        components: [],
        headerComponents: [
          createContainer("header-container", [createButton("header-button")]),
        ],
        footerComponents: [createContainer("footer-container")],
      })}
    />,
  );

  expect(document.querySelectorAll(".layer-drag-handle")).toHaveLength(0);
});

describe("LayerPanel 공통 섹션", () => {
  const section = (id: string, templateId = 100, order = 0): LayoutComponent =>
    ({
      id,
      type: "globalSection",
      order,
      props: { templateId },
    }) as LayoutComponent;
  const published = (
    id: number,
    name: string,
    components: LayoutComponent[],
  ): PublishedSectionMap[number] => ({ id, name, components });
  const map = (): PublishedSectionMap => ({
    100: published(100, "상품 소개", [
      createContainer("section-container", [
        createButton("section-button-2", 2),
        createButton("section-button-1", 1),
      ]),
    ]),
  });
  const setup = (overrides: Record<string, unknown> = {}) => {
    const props = createProps({
      components: [section("section-1")],
      publishedSections: map(),
      ...overrides,
    });
    return { props, ...render(<LayerPanel {...props} />) };
  };
  const child = () => screen.getByText("section-button-1");
  const root = () => screen.getByText("SECTION (섹션) · 상품 소개");

  it("섹션 이름과 내부 트리를 order 순서로 표시한다", () => {
    setup();
    const rows = document.querySelectorAll(".layer-tree-item");
    expect(rows).toHaveLength(4);
    [
      "SECTION (섹션) · 상품 소개",
      "section-container",
      "section-button-1",
      "section-button-2",
    ].forEach((name, i) => expect(rows[i]).toHaveTextContent(name));
    expect(rows[0]).toHaveTextContent("▾");
  });
  it("게시 정보가 없으면 기본 이름을 표시한다", () => {
    setup({ publishedSections: {} });
    expect(screen.getByText("section-1")).toBeInTheDocument();
    expect(screen.queryByText("section-button-1")).not.toBeInTheDocument();
  });
  it.each(["root", "child"])(
    "%s 클릭 시 부모 섹션을 선택하고 스크롤한다",
    (target) => {
      const { props } = setup();
      fireEvent.click(target === "root" ? root() : child());
      expect(props.onSelect).toHaveBeenCalledTimes(1);
      expect(props.onSelect).toHaveBeenCalledWith("section-1", false, false);
      expect(props.scrollToCanvasComponent).toHaveBeenCalledTimes(1);
      expect(props.scrollToCanvasComponent).toHaveBeenCalledWith("section-1");
    },
  );
  it("섹션 자체 더블 클릭은 속성 편집을 호출한다", () => {
    const { props } = setup();
    fireEvent.doubleClick(root());
    expect(props.onEdit).toHaveBeenCalledWith("section-1");
    expect(props.onEditSection).not.toHaveBeenCalled();
  });
  it("내부 더블 클릭은 템플릿 편집을 호출한다", () => {
    const { props } = setup();
    fireEvent.doubleClick(child());
    expect(props.onEditSection).toHaveBeenCalledTimes(1);
    expect(props.onEditSection).toHaveBeenCalledWith(100);
    expect(props.onEdit).not.toHaveBeenCalled();
  });
  it("내부 트리는 드래그 및 드롭 대상이 아니다", () => {
    setup();
    expect(document.querySelectorAll(".layer-drag-handle")).toHaveLength(1);
    const zones = document.querySelectorAll('[data-drop-zone="true"]');
    expect(zones).toHaveLength(2);
    zones.forEach((zone) =>
      expect(zone).toHaveAttribute("data-drop-parent", "root"),
    );
  });
  it("미리보기에서는 선택과 편집을 실행하지 않는다", () => {
    const { props } = setup({ previewMode: true });
    fireEvent.click(child());
    fireEvent.doubleClick(child());
    expect(props.onSelect).not.toHaveBeenCalled();
    expect(props.onEditSection).not.toHaveBeenCalled();
    expect(props.scrollToCanvasComponent).not.toHaveBeenCalled();
  });
  it("동일 템플릿의 인스턴스를 구분한다", () => {
    const { props } = setup({
      components: [section("section-1"), section("section-2", 100, 1)],
    });
    const children = screen.getAllByText("section-button-1");
    expect(children).toHaveLength(2);
    fireEvent.click(children[1]);
    expect(props.onSelect).toHaveBeenCalledWith("section-2", false, false);
    expect(props.scrollToCanvasComponent).toHaveBeenCalledWith("section-2");
  });
  it("일반 컨테이너 내부 섹션도 표시한다", () => {
    setup({
      components: [createContainer("page-container", [section("section-1")])],
    });
    expect(child()).toBeInTheDocument();
  });
  it("중첩 섹션을 표시하고 최상위 인스턴스를 선택하며 해당 템플릿을 편집한다", () => {
    const { props } = setup({
      publishedSections: {
        100: published(100, "외부", [section("nested", 200)]),
        200: published(200, "내부", [createButton("nested-button")]),
      },
    });
    expect(screen.getByText("내부")).toBeInTheDocument();
    const button = screen.getByText("nested-button");
    fireEvent.click(button);
    expect(props.onSelect).toHaveBeenCalledWith("section-1", false, false);
    fireEvent.doubleClick(button);
    expect(props.onEditSection).toHaveBeenCalledTimes(1);
    expect(props.onEditSection).toHaveBeenCalledWith(200);
  });
  it("순환 참조를 제한한다", () => {
    setup({
      publishedSections: {
        100: published(100, "A", [section("nested-b", 200)]),
        200: published(200, "B", [section("cycle-a", 100)]),
      },
    });
    expect(screen.getByText("cycle-a")).toBeInTheDocument();
    expect(document.querySelectorAll(".layer-tree-item")).toHaveLength(3);
  });
  it("내부 검색어를 강조한다", () => {
    setup({ search: "section-button-1" });
    expect(
      screen.getByText("section-button-1", { selector: "mark" }),
    ).toBeInTheDocument();
  });
  it("게시 정보 변경 시 트리를 갱신한다", () => {
    const { props, rerender } = setup();
    expect(child()).toBeInTheDocument();
    rerender(
      <LayerPanel
        {...props}
        publishedSections={{
          100: published(100, "변경", [createButton("updated-button")]),
        }}
      />,
    );
    expect(screen.getByText("updated-button")).toBeInTheDocument();
    expect(screen.queryByText("section-button-1")).not.toBeInTheDocument();
  });
  describe.each(["HEADER", "FOOTER"] as const)("%s 내부 섹션", (area) => {
    const setupArea = (previewMode = false) =>
      setup({
        previewMode,
        components: [],
        headerComponents: area === "HEADER" ? [section("global-section")] : [],
        footerComponents: area === "FOOTER" ? [section("global-section")] : [],
      });
    it("내부 트리를 표시하며 드래그 핸들이 없다", () => {
      setupArea();
      expect(child()).toBeInTheDocument();
      expect(document.querySelectorAll(".layer-drag-handle")).toHaveLength(0);
    });
    it("내부 클릭 시 공통 영역을 선택한다", () => {
      const { props } = setupArea();
      fireEvent.click(child());
      expect(props.onSelectGlobalArea).toHaveBeenCalledTimes(1);
      expect(props.onSelectGlobalArea).toHaveBeenCalledWith(area);
      expect(props.scrollToCanvasComponent).toHaveBeenCalledWith(
        "global-section",
      );
      expect(props.onSelect).not.toHaveBeenCalled();
    });
    it("내부 더블 클릭 시 섹션 템플릿만 편집한다", () => {
      const { props } = setupArea();
      fireEvent.doubleClick(child());
      expect(props.onEditSection).toHaveBeenCalledWith(100);
      expect(props.onEditGlobalArea).not.toHaveBeenCalled();
    });
    it("미리보기에서는 상위 영역 편집도 실행하지 않는다", () => {
      const { props } = setupArea(true);
      fireEvent.click(child());
      fireEvent.doubleClick(child());
      expect(props.onSelectGlobalArea).not.toHaveBeenCalled();
      expect(props.onEditGlobalArea).not.toHaveBeenCalled();
      expect(props.onEditSection).not.toHaveBeenCalled();
      expect(props.scrollToCanvasComponent).not.toHaveBeenCalled();
    });
  });
});
