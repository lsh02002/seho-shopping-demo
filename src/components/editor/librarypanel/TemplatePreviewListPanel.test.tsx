import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent, TemplateItem } from "../../../types/types";
import TemplatePreviewListPanel from "./TemplatePreviewListPanel";

const mocks = vi.hoisted(() => ({
  toPng: vi.fn(),
}));

vi.mock("html-to-image", () => ({
  toPng: mocks.toPng,
}));

vi.mock("../card/TemplatePreviewCard", () => ({
  default: ({
    template,
    snapshot,
    selected,
    onSelect,
  }: {
    template: TemplateItem;
    snapshot?: string;
    selected: boolean;
    onSelect: () => void;
  }) => (
    <button
      type="button"
      data-testid={`template-${template.id}`}
      data-snapshot={snapshot ?? ""}
      data-selected={String(selected)}
      onClick={onSelect}
    >
      {template.name}
    </button>
  ),
}));

vi.mock("../card/TemplateCanvasPreviewCard", () => ({
  default: ({ components }: { components: LayoutComponent[] }) => (
    <div
      data-testid="canvas-preview"
      data-components={components.map((component) => component.id).join(",")}
    />
  ),
}));

const createSlide = (id: string, order = 0): LayoutComponent =>
  ({
    id,
    name: `Slide ${id}`,
    type: "container",
    order,
    props: {},
    children: [],
  }) as LayoutComponent;

const createTemplate = (
  id: string,
  name = id,
  components: LayoutComponent[] = [],
): TemplateItem =>
  ({
    id,
    name,
    version: 1,
    templateType: "project",
    createdAt: "2026-09-25T00:00:00.000Z",
    components,
  }) as TemplateItem;

const createProps = (overrides: Record<string, unknown> = {}) => ({
  templateFiles: [] as {
    name: string;
    data: TemplateItem;
  }[],
  setTemplateFiles: vi.fn(),
  selectedTemplateId: null,
  setSelectedTemplateId: vi.fn(),
  ...overrides,
});

beforeEach(() => {
  vi.useFakeTimers();
  mocks.toPng.mockResolvedValue("data:image/png;base64,test");
});

afterEach(() => {
  cleanup();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("TemplatePreviewListPanel", () => {
  it("templateFiles를 카드로 렌더링한다", () => {
    const first = createTemplate("template-1", "Template 1");
    const second = createTemplate("template-2", "Template 2");
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [
            {
              name: "first.pbtpl",
              data: first,
            },
            {
              name: "second.pbtpl",
              data: second,
            },
          ],
        })}
      />,
    );
    expect(screen.getByTestId("template-template-1")).toBeInTheDocument();
    expect(screen.getByTestId("template-template-2")).toBeInTheDocument();
  });

  it("선택된 template에 selected를 true로 전달한다", () => {
    const template = createTemplate("template-1", "Template 1");
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [
            {
              name: "template.pbtpl",
              data: template,
            },
          ],
          selectedTemplateId: "template-1",
        })}
      />,
    );
    expect(screen.getByTestId("template-template-1")).toHaveAttribute(
      "data-selected",
      "true",
    );
  });

  it("선택되지 않은 template에는 selected를 false로 전달한다", () => {
    const template = createTemplate("template-1", "Template 1");
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [
            {
              name: "template.pbtpl",
              data: template,
            },
          ],
          selectedTemplateId: "other",
        })}
      />,
    );
    expect(screen.getByTestId("template-template-1")).toHaveAttribute(
      "data-selected",
      "false",
    );
  });

  it("template을 클릭하면 해당 id를 선택한다", () => {
    const template = createTemplate("template-1", "Template 1");
    const props = createProps({
      templateFiles: [
        {
          name: "template.pbtpl",
          data: template,
        },
      ],
    });
    render(<TemplatePreviewListPanel {...props} />);
    fireEvent.click(screen.getByTestId("template-template-1"));
    expect(props.setSelectedTemplateId).toHaveBeenCalledWith("template-1");
  });

  it("이미 선택된 template을 클릭하면 선택을 해제한다", () => {
    const template = createTemplate("template-1", "Template 1");
    const props = createProps({
      templateFiles: [
        {
          name: "template.pbtpl",
          data: template,
        },
      ],
      selectedTemplateId: "template-1",
    });
    render(<TemplatePreviewListPanel {...props} />);
    fireEvent.click(screen.getByTestId("template-template-1"));
    expect(props.setSelectedTemplateId).toHaveBeenCalledWith(null);
  });

  it("snapshot이 없는 template은 hidden canvas preview를 렌더링한다", () => {
    const template = createTemplate("template-1", "Template 1", [
      createSlide("slide-1"),
    ]);
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [
            {
              name: "template.pbtpl",
              data: template,
            },
          ],
        })}
      />,
    );
    expect(screen.getByTestId("canvas-preview")).toBeInTheDocument();
  });

  it("order대로 layout container들을 preview에 전달한다", () => {
    const template = createTemplate("template-order", "Template Order", [
      createSlide("slide-3", 3),
      createSlide("slide-1", 1),
      createSlide("slide-2", 2),
    ]);
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [
            {
              name: "template.pbtpl",
              data: template,
            },
          ],
        })}
      />,
    );
    expect(screen.getByTestId("canvas-preview")).toHaveAttribute(
      "data-components",
      "slide-1,slide-2,slide-3",
    );
  });

  it("layout container가 없어도 components를 preview에 전달한다", () => {
    const component = {
      id: "button-1",
      type: "button",
      order: 0,
    } as LayoutComponent;
    const template = createTemplate("template-no-slide", "Template No Slide", [
      component,
    ]);
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [
            {
              name: "template.pbtpl",
              data: template,
            },
          ],
        })}
      />,
    );
    expect(screen.getByTestId("canvas-preview")).toHaveAttribute(
      "data-components",
      "button-1",
    );
  });

  it("snapshot을 생성해 TemplatePreviewCard에 전달한다", async () => {
    const template = createTemplate("template-snapshot", "Template Snapshot", [
      createSlide("slide-1"),
    ]);
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [
            {
              name: "template.pbtpl",
              data: template,
            },
          ],
        })}
      />,
    );
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(mocks.toPng).toHaveBeenCalledTimes(1);
    expect(mocks.toPng).toHaveBeenCalledWith(expect.any(HTMLElement), {
      cacheBust: true,
      pixelRatio: 0.5,
    });
    expect(screen.getByTestId("template-template-snapshot")).toHaveAttribute(
      "data-snapshot",
      "data:image/png;base64,test",
    );
  });

  it("snapshot 생성 실패 시 오류를 전파하지 않는다", async () => {
    mocks.toPng.mockRejectedValue(new Error("snapshot failed"));
    const template = createTemplate(
      "template-failed-snapshot",
      "Failed Snapshot",
      [createSlide("slide-1")],
    );
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [
            {
              name: "template.pbtpl",
              data: template,
            },
          ],
        })}
      />,
    );
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(
      screen.getByTestId("template-template-failed-snapshot"),
    ).toHaveAttribute("data-snapshot", "");
  });

  it("templateFiles가 비어 있으면 snapshot을 생성하지 않는다", async () => {
    render(
      <TemplatePreviewListPanel
        {...createProps({
          templateFiles: [],
        })}
      />,
    );
    await act(async () => {
      await vi.runAllTimersAsync();
    });
    expect(mocks.toPng).not.toHaveBeenCalled();
  });
});
