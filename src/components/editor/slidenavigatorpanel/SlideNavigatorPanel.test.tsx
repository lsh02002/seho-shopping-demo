import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import SlideNavigatorPanel from "./SlideNavigatorPanel";

const mocks = vi.hoisted(() => ({
  containsComponent: vi.fn(),
}));

vi.mock("../utils/componentTree", () => ({
  containsComponent: mocks.containsComponent,
}));

const createSlide = (id: string, name = id, order = 0): LayoutComponent =>
  ({
    id,
    name,
    type: "container",
    order,
    props: {},
    children: [],
  }) as LayoutComponent;

const createButton = (id: string): LayoutComponent =>
  ({
    id,
    name: id,
    type: "button",
    order: 0,
  }) as LayoutComponent;

const createProps = (
  overrides: Partial<React.ComponentProps<typeof SlideNavigatorPanel>> = {},
) => ({
  components: [
    createSlide("slide-1", "Slide 1", 0),
    createSlide("slide-2", "Slide 2", 1),
  ],
  activeSlide: 0,
  snapshots: {},
  selectedComponentIds: [],
  onSlideChange: vi.fn(),
  onSelect: vi.fn(),
  scrollToCanvasComponent: vi.fn(),
  onDragStart: vi.fn(),
  onDragEnd: vi.fn(),
  onDrop: vi.fn(),
  ...overrides,
});

beforeEach(() => {
  mocks.containsComponent.mockImplementation(
    (component: LayoutComponent, targetId: string) => {
      if (component.id === targetId) {
        return true;
      }
      if ("children" in component) {
        return (component.children ?? []).some(
          (child) => child.id === targetId,
        );
      }
      return false;
    },
  );
  Object.defineProperty(globalThis, "CSS", {
    configurable: true,
    value: {
      escape: vi.fn((value: string) => value),
    },
  });
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("SlideNavigatorPanel", () => {
  it("layout container만 slide로 렌더링한다", () => {
    render(
      <SlideNavigatorPanel
        {...createProps({
          components: [
            createSlide("slide-1", "Slide 1"),
            createButton("button-1"),
            createSlide("slide-2", "Slide 2"),
          ],
        })}
      />,
    );
    expect(screen.getByText("Slide 1")).toBeInTheDocument();
    expect(screen.getByText("Slide 2")).toBeInTheDocument();
    expect(screen.queryByText("button-1")).not.toBeInTheDocument();
  });

  it("component 배열 순서를 그대로 유지한다", () => {
    render(
      <SlideNavigatorPanel
        {...createProps({
          components: [
            createSlide("slide-2", "Second", 2),
            createSlide("slide-1", "First", 1),
          ],
        })}
      />,
    );
    const buttons = screen.getAllByRole("button");
    expect(buttons[0]).toHaveTextContent("Second");
    expect(buttons[1]).toHaveTextContent("First");
  });

  it("snapshot이 있으면 이미지를 표시한다", () => {
    render(
      <SlideNavigatorPanel
        {...createProps({
          snapshots: {
            "slide-1": "data:image/png;base64,test",
          },
        })}
      />,
    );
    const image = screen.getByRole("img", {
      name: "Slide Slide 1",
    });
    expect(image).toHaveAttribute("src", "data:image/png;base64,test");
  });

  it("snapshot이 없으면 fallback을 표시한다", () => {
    render(<SlideNavigatorPanel {...createProps()} />);
    expect(screen.getAllByText("Slide Slide 1").length).toBeGreaterThan(0);
    expect(
      screen.queryByRole("img", {
        name: "Slide Slide 1",
      }),
    ).not.toBeInTheDocument();
  });

  it("slide를 클릭하면 선택하고 active slide를 변경한다", () => {
    const props = createProps();
    render(<SlideNavigatorPanel {...props} />);
    fireEvent.click(screen.getAllByRole("button")[1]);
    expect(props.onSelect).toHaveBeenCalledWith("slide-2", false, false);
    expect(props.onSlideChange).toHaveBeenCalledWith(1);
  });

  it("slide 클릭 후 canvas component로 스크롤한다", () => {
    const props = createProps();
    render(<SlideNavigatorPanel {...props} />);
    fireEvent.click(screen.getAllByRole("button")[0]);
    expect(requestAnimationFrame).toHaveBeenCalled();
    expect(props.scrollToCanvasComponent).toHaveBeenCalledWith("slide-1");
  });

  it("선택된 child가 속한 slide로 active slide를 변경한다", () => {
    const child = createButton("child-2");
    const first = createSlide("slide-1", "Slide 1");
    const second = {
      ...createSlide("slide-2", "Slide 2"),
      children: [child],
    } as LayoutComponent;
    const props = createProps({
      components: [first, second],
      selectedComponentIds: ["child-2"],
    });
    render(<SlideNavigatorPanel {...props} />);
    expect(props.onSlideChange).toHaveBeenCalledWith(1);
  });

  it("여러 selection 중 마지막 id를 primary selection으로 사용한다", () => {
    const firstChild = createButton("child-1");
    const secondChild = createButton("child-2");
    const first = {
      ...createSlide("slide-1", "Slide 1"),
      children: [firstChild],
    } as LayoutComponent;
    const second = {
      ...createSlide("slide-2", "Slide 2"),
      children: [secondChild],
    } as LayoutComponent;
    const props = createProps({
      components: [first, second],
      selectedComponentIds: ["child-1", "child-2"],
    });
    render(<SlideNavigatorPanel {...props} />);
    expect(props.onSlideChange).toHaveBeenCalledWith(1);
  });

  it("selection이 없으면 effect에서 slide를 변경하지 않는다", () => {
    const props = createProps({
      selectedComponentIds: [],
    });
    render(<SlideNavigatorPanel {...props} />);
    expect(props.onSlideChange).not.toHaveBeenCalled();
  });

  it("선택 component가 어느 slide에도 없으면 slide를 변경하지 않는다", () => {
    mocks.containsComponent.mockReturnValue(false);
    const props = createProps({
      selectedComponentIds: ["missing"],
    });
    render(<SlideNavigatorPanel {...props} />);
    expect(props.onSlideChange).not.toHaveBeenCalled();
  });

  it("drag start 시 slide id를 전달한다", () => {
    const props = createProps();
    render(<SlideNavigatorPanel {...props} />);
    const button = screen.getAllByRole("button")[0];
    fireEvent.dragStart(button, {
      dataTransfer: {
        dropEffect: "none",
      },
    });
    expect(props.onDragStart).toHaveBeenCalledWith(
      expect.anything(),
      "slide-1",
    );
  });

  it("drag end 시 onDragEnd를 호출한다", () => {
    const props = createProps();
    render(<SlideNavigatorPanel {...props} />);
    fireEvent.dragEnd(screen.getAllByRole("button")[0]);
    expect(props.onDragEnd).toHaveBeenCalledTimes(1);
  });

  it("drop zone drag over 시 dropEffect를 move로 설정한다", () => {
    const props = createProps();
    const { container } = render(<SlideNavigatorPanel {...props} />);
    const root = container.firstElementChild!;
    const dropZone = root.firstElementChild!.firstElementChild!;
    const dataTransfer = {
      dropEffect: "none",
    };
    fireEvent.dragOver(dropZone, {
      dataTransfer,
    });
    expect(dataTransfer.dropEffect).toBe("move");
  });

  it("drop zone에 drop하면 root 위치와 index를 전달한다", () => {
    const props = createProps();
    const { container } = render(<SlideNavigatorPanel {...props} />);
    const root = container.firstElementChild!;
    const secondSlideWrapper = root.children[1];
    const dropZone = secondSlideWrapper.firstElementChild!;
    fireEvent.drop(dropZone, {
      dataTransfer: {
        dropEffect: "move",
      },
    });
    expect(props.onDrop).toHaveBeenCalledWith(expect.anything(), null, 1);
  });

  it("마지막 drop zone에 drop하면 slides.length index를 전달한다", () => {
    const props = createProps();
    const { container } = render(<SlideNavigatorPanel {...props} />);
    const root = container.firstElementChild!;
    const finalDropZone = root.lastElementChild!;
    fireEvent.drop(finalDropZone, {
      dataTransfer: {
        dropEffect: "move",
      },
    });
    expect(props.onDrop).toHaveBeenCalledWith(expect.anything(), null, 2);
  });

  it("slide가 없으면 빈 상태를 표시한다", () => {
    render(
      <SlideNavigatorPanel
        {...createProps({
          components: [],
        })}
      />,
    );
    expect(screen.getByText("슬라이드가 없습니다.")).toBeInTheDocument();
  });

  it("slide가 없는 상태에서 drop하면 root index 0으로 전달한다", () => {
    const props = createProps({
      components: [],
    });
    render(<SlideNavigatorPanel {...props} />);
    fireEvent.drop(screen.getByText("슬라이드가 없습니다."), {
      dataTransfer: {
        dropEffect: "move",
      },
    });
    expect(props.onDrop).toHaveBeenCalledWith(expect.anything(), null, 0);
  });

  it("slide가 없는 상태에서 drag over하면 dropEffect를 move로 설정한다", () => {
    render(
      <SlideNavigatorPanel
        {...createProps({
          components: [],
        })}
      />,
    );
    const dataTransfer = {
      dropEffect: "none",
    };
    fireEvent.dragOver(screen.getByText("슬라이드가 없습니다."), {
      dataTransfer,
    });
    expect(dataTransfer.dropEffect).toBe("move");
  });

  it("slide hover 시 canvas에 layerHover를 설정하고 해제한다", () => {
    const preview = document.createElement("div");
    preview.className = "builder-preview";
    const component = document.createElement("div");
    component.dataset.componentId = "slide-1";
    const layoutBox = document.createElement("div");
    layoutBox.dataset.layoutBox = "true";
    component.appendChild(layoutBox);
    preview.appendChild(component);
    document.body.appendChild(preview);
    render(<SlideNavigatorPanel {...createProps()} />);
    const button = screen.getAllByRole("button")[0];
    const wrapper = button.parentElement!;
    fireEvent.mouseEnter(wrapper);
    expect(layoutBox.dataset.layerHover).toBe("true");
    fireEvent.mouseLeave(wrapper);
    expect(layoutBox.dataset.layerHover).toBeUndefined();
    preview.remove();
  });

  it("active slide이고 selection이 있으면 active border를 적용한다", () => {
    render(
      <SlideNavigatorPanel
        {...createProps({
          activeSlide: 0,
          selectedComponentIds: ["slide-1"],
        })}
      />,
    );
    expect(screen.getAllByRole("button")[0]).toHaveStyle({
      border: "2px solid #0d6efd",
    });
  });

  it("hover된 slide에는 hover border를 적용한다", () => {
    render(
      <SlideNavigatorPanel
        {...createProps({
          activeSlide: 1,
        })}
      />,
    );
    const button = screen.getAllByRole("button")[0];
    fireEvent.mouseEnter(button.parentElement!);
    expect(button).toHaveStyle({
      border: "1px solid #6f42c1",
    });
  });
});
