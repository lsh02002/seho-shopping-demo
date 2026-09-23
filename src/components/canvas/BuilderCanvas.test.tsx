import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, vi, expect } from "vitest";
import type { ComponentLayout, LayoutComponent } from "../../types/types";
import BuilderCanvas from "./BuilderCanvas";

const mocks = vi.hoisted(() => ({
  resetBuilderState: vi.fn(),
  setBuilderSlideControls: vi.fn(),
  findComponentRecursive: vi.fn(),
}));

vi.mock("../editor/utils/builderState", () => ({
  resetBuilderState: mocks.resetBuilderState,
  setBuilderSlideControls: mocks.setBuilderSlideControls,
}));

vi.mock("../editor/utils/componentTree", () => ({
  findComponentRecursive: mocks.findComponentRecursive,
}));

vi.mock("./CanvasDropZone", () => ({
  default: ({
    parentId,
    index,
  }: {
    parentId: string | null;
    index: number;
  }) => (
    <div
      data-testid="drop-zone"
      data-parent-id={parentId ?? "root"}
      data-index={index}
    ></div>
  ),
}));

vi.mock("./LayoutComponentNode", () => ({
  default: ({
    component,
    previewMode,
  }: {
    component: LayoutComponent;
    previewMode: boolean;
  }) => (
    <div
      data-testid="layout-node"
      data-component-id={component.id}
      data-preview-mode={String(previewMode)}
    >
      {component.name}
    </div>
  ),
}));

afterEach(() => {
  cleanup();
});

beforeEach(() => {
  vi.clearAllMocks();
});

const createSlide = (id: string, order: number, name = id): LayoutComponent =>
  ({
    id,
    type: "container",
    name,
    order,
    props: {
      direction: "column",
    },
    layout: {},
    style: {},
    children: [],
  }) as LayoutComponent;

const creatProps = (components: LayoutComponent[] = []) => ({
  previewMode: false,
  canvasWidth: 960,
  isMobile: false,
  components,
  selectedComponentIds: [],
  draggingIds: [],
  droppedIds: [],
  layerSearch: "",
  activeDropTarget: null,
  activeSlide: 0,
  setActiveSlide: vi.fn(),
  setActiveDropTarget: vi.fn(),
  onLayoutChange:
    vi.fn<
      (
        id: string,
        layout: Partial<ComponentLayout>,
        recordHistory?: boolean,
      ) => void
    >(),
  onSelect: vi.fn(),
  onEdit: vi.fn(),
  onCopy: vi.fn(),
  onDelete: vi.fn(),
  onCreate: vi.fn(),
  onDrop: vi.fn(),
  onDragStart: vi.fn(),
  onDragEnd: vi.fn(),
  onPointerDragStart: vi.fn(),
  onPointerDragMove: vi.fn(),
  onPointerDragEnd: vi.fn(),
  onPointerDragCancel: vi.fn(),
  snapLayout: vi.fn((layout: Partial<ComponentLayout>) => layout),
});

describe("BuilderCanvas", () => {
  it("Edit 모드에서 builder canvas를 렌더링한다", () => {
    const { container } = render(<BuilderCanvas {...creatProps()} />);

    expect(
      container.querySelector("[data-builder-canvas]"),
    ).toBeInTheDocument();
  });

  it("Edit 모드에서 모든 슬라이드를 렌더링한다", () => {
    const components = [createSlide("slide1", 0), createSlide("slide2", 1)];

    render(<BuilderCanvas {...creatProps(components)} />);

    expect(screen.getAllByTestId("layout-node")).toHaveLength(2);
  });

  it("슬라이드를 order 순으로 렌더링한다", () => {
    const components = [
      createSlide("slide2", 2, "Slide 2"),
      createSlide("slide1", 1, "Slide 1"),
    ];

    render(<BuilderCanvas {...creatProps(components)} />);

    const layoutNodes = screen.getAllByTestId("layout-node");

    expect(layoutNodes[0]).toHaveAttribute("data-component-id", "slide1");
    expect(layoutNodes[1]).toHaveAttribute("data-component-id", "slide2");
  });

  it("Edit 모드에서 첫 root Dropzone을 렌더링한다", () => {
    render(<BuilderCanvas {...creatProps()} />);

    const dropzone = screen.getByTestId("drop-zone");
    expect(dropzone).toHaveAttribute("data-parent-id", "root");
    expect(dropzone).toHaveAttribute("data-index", "0");
  });

  it("일반 슬라이드 뒤에 root Dropzone을 렌더링한다", () => {
    const components = [createSlide("slide1", 0), createSlide("slide2", 1)];

    render(<BuilderCanvas {...creatProps(components)} />);

    const dropzones = screen.getAllByTestId("drop-zone");
    expect(dropzones).toHaveLength(3);
    expect(dropzones[0]).toHaveAttribute("data-index", "0");
    expect(dropzones[1]).toHaveAttribute("data-index", "1");
    expect(dropzones[2]).toHaveAttribute("data-index", "2");
  });

  it("absolute 슬라이드 뒤에는 DropZone을 추가하지 않는다", () => {
    const slide = {
      ...createSlide("slide1", 0),
      layout: { position: "absolute" },
    } as LayoutComponent;

    render(<BuilderCanvas {...creatProps([slide])} />);

    const dropzones = screen.getAllByTestId("drop-zone");
    expect(dropzones).toHaveLength(1);
  });

  it("Edit 모드 슬라이드에 data-builder-slide-id를 설정한다", () => {
    const { container } = render(
      <BuilderCanvas {...creatProps([createSlide("slide1", 0)])} />,
    );

    expect(
      container.querySelector("[data-builder-slide-id='slide1']"),
    ).toBeInTheDocument();
  });

  it("Preview 모드에서는 현재 슬라이더만 렌더링한다", () => {
    const props = creatProps([
      createSlide("slide-1", 0, "Slide 1"),
      createSlide("slide-2", 1, "Slide 2"),
    ]);
    render(<BuilderCanvas {...props} previewMode={true} activeSlide={1} />);

    const layoutNodes = screen.getAllByTestId("layout-node");
    expect(layoutNodes).toHaveLength(1);
    expect(layoutNodes[0]).toHaveAttribute("data-component-id", "slide-2");
    expect(layoutNodes[0]).toHaveAttribute("data-preview-mode", "true");
  });

  it("Preview 모드에서 현재 슬라이드 번호를 표시한다", () => {
    render(
      <BuilderCanvas
        {...creatProps([
          createSlide("slide-1", 0, "Slide 1"),
          createSlide("slide-2", 1, "Slide 2"),
        ])}
        previewMode={true}
        activeSlide={1}
      />,
    );

    expect(screen.getByText("2 / 2")).toBeInTheDocument();
  });

  it("슬라이드가 하나면 Preview 이동 버튼을 표시하지 않는다", () => {
    render(
      <BuilderCanvas
        {...creatProps([createSlide("slide-1", 0)])}
        previewMode={true}
      />,
    );

    expect(screen.queryByRole("button", { name: "←" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "→" })).not.toBeInTheDocument();
  });

  it("다음 버튼 클릭 시 다음 슬라이드 index를 설정한다", () => {
    const setActiveSlide = vi.fn();

    render(
      <BuilderCanvas
        {...creatProps([createSlide("slide-1", 0), createSlide("slide-2", 1)])}
        previewMode={true}
        setActiveSlide={setActiveSlide}
      />,
    );

    const nextButton = screen.getByRole("button", { name: "→" });
    fireEvent.click(nextButton);
    expect(setActiveSlide).toHaveBeenCalledTimes(1);

    const updater = setActiveSlide.mock.calls[0][0];
    expect(updater(0)).toBe(1);
  });

  it("마지막 슬라이드에서 다음 이동 시 첫 슬라이드로 순환한다", () => {
    const setActiveSlide = vi.fn();

    render(
      <BuilderCanvas
        {...creatProps([createSlide("slide-1", 0), createSlide("slide-2", 1)])}
        previewMode={true}
        activeSlide={1}
        setActiveSlide={setActiveSlide}
      />,
    );

    const nextButton = screen.getByRole("button", { name: "→" });
    fireEvent.click(nextButton);
    expect(setActiveSlide).toHaveBeenCalledTimes(1);

    const updater = setActiveSlide.mock.calls[0][0];
    expect(updater(1)).toBe(0);
  });

  it("첫 슬라이드에서 이전 이동 시 마지막 슬라이드로 순환한다", () => {
    const setActiveSlide = vi.fn();

    render(
      <BuilderCanvas
        {...creatProps([
          createSlide("slide-1", 0),
          createSlide("slide-2", 1),
          createSlide("slide-3", 2),
        ])}
        previewMode={true}
        setActiveSlide={setActiveSlide}
      />,
    );

    const prevButton = screen.getByRole("button", { name: "←" });
    fireEvent.click(prevButton);

    const updater = setActiveSlide.mock.calls[0][0];
    expect(updater(0)).toBe(2);
  });

  it("Preview 진입 시 builder state를 초기화한다", () => {
    render(
      <BuilderCanvas
        {...creatProps([createSlide("slide-1", 0)])}
        previewMode={true}
      />,
    );

    expect(mocks.resetBuilderState).toHaveBeenCalledTimes(1);
  });

  it("Edit 모드에서는 builder state를 초기화하지 않는다", () => {
    render(
      <BuilderCanvas
        {...creatProps([createSlide("slide-1", 0)])}
        previewMode={false}
      />,
    );

    expect(mocks.resetBuilderState).not.toHaveBeenCalled();
  });

  it("builder state controls를 등록한다", () => {
    render(
      <BuilderCanvas
        {...creatProps([createSlide("slide-1", 0), createSlide("slide-2", 1)])}
      />,
    );

    expect(mocks.setBuilderSlideControls).toHaveBeenCalledTimes(1);

    const controls = mocks.setBuilderSlideControls.mock.calls[0][0];
    expect(controls.prevSlide).toEqual(expect.any(Function));
    expect(controls.nextSlide).toEqual(expect.any(Function));
    expect(controls.goToSlide).toEqual(expect.any(Function));
  });

  it("gotoSlide은 지정한 슬라이드로 이동한다", () => {
    const setActiveSlide = vi.fn();

    render(
      <BuilderCanvas
        {...creatProps([
          createSlide("slide-1", 0),
          createSlide("slide-2", 1),
          createSlide("slide-3", 2),
        ])}
        setActiveSlide={setActiveSlide}
      />,
    );

    const controls = mocks.setBuilderSlideControls.mock.calls[0][0];
    controls.goToSlide(2);

    expect(setActiveSlide).toHaveBeenCalledWith(2);
  });

  it("gotoSlide은 음수를 0으로 보정한다", () => {
    const setActiveSlide = vi.fn();

    render(
      <BuilderCanvas
        {...creatProps([
          createSlide("slide-1", 0),
          createSlide("slide-2", 1),
          createSlide("slide-3", 2),
        ])}
        setActiveSlide={setActiveSlide}
      />,
    );

    const controls = mocks.setBuilderSlideControls.mock.calls[0][0];
    controls.goToSlide(-10);

    expect(setActiveSlide).toHaveBeenCalledWith(0);
  });

  it("gotoSlide은 최대 슬라이드 수를 초과하면 마지막 슬라이드로 보정한다", () => {
    const setActiveSlide = vi.fn();

    render(
      <BuilderCanvas
        {...creatProps([
          createSlide("slide-1", 0),
          createSlide("slide-2", 1),
          createSlide("slide-3", 2),
        ])}
        setActiveSlide={setActiveSlide}
      />,
    );

    const controls = mocks.setBuilderSlideControls.mock.calls[0][0];
    controls.goToSlide(100);

    expect(setActiveSlide).toHaveBeenCalledWith(2);
  });

  it("activeSlide이 범위를 초과하면 마지막 슬라이드를 렌더링한다", () => {
    render(
      <BuilderCanvas
        {...creatProps([createSlide("slide-1", 0), createSlide("slide-2", 1)])}
        previewMode={true}
        activeSlide={100}
      />,
    );

    expect(screen.getByTestId("layout-node")).toHaveAttribute(
      "data-component-id",
      "slide-2",
    );
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
  });

  it("unmount 시 builder state controls를 제거한다", () => {
    const { unmount } = render(
      <BuilderCanvas {...creatProps([createSlide("slide-1", 0)])} />,
    );

    mocks.setBuilderSlideControls.mockClear();
    unmount();

    expect(mocks.setBuilderSlideControls).toHaveBeenCalledWith(null);
  });
});
