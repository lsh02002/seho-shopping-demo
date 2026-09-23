import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { TemplateItem } from "../../../types/types";
import TemplatePreviewCard from "./TemplatePreviewCard";

afterEach(() => {
  cleanup();
});

const createTemplate = (overrides?: Partial<TemplateItem>) =>
  ({
    id: "template-1",
    name: "테스트 템플릿",
    description: "템플릿 설명",
    ...overrides,
  }) as TemplateItem;

describe("TemplatePreviewCard", () => {
  it("템플릿 이름을 렌더링한다", () => {
    const template = createTemplate();
    render(<TemplatePreviewCard template={template} />);
    expect(screen.getByText("파일이름: 테스트 템플릿")).toBeInTheDocument();
  });

  it("템플릿 설명을 렌더링한다", () => {
    const template = createTemplate({ description: "테스트 설명입니다" });
    render(<TemplatePreviewCard template={template} />);
    expect(screen.getByText("테스트 설명입니다")).toBeInTheDocument();
  });

  it("description이 없으면 설명 영역을 렌더링하지 않는다", () => {
    const template = createTemplate({ description: undefined });
    render(<TemplatePreviewCard template={template} />);
    expect(screen.queryByText("템플릿 설명")).not.toBeInTheDocument();
  });

  it("snapshot이 없으면 Preview를 렌더링한다", () => {
    const template = createTemplate();
    const { container } = render(<TemplatePreviewCard template={template} />);
    expect(screen.getByText("Preview")).toBeInTheDocument();
    const images = container.getElementsByTagName("img");
    expect(images.length).toBe(0);
  });

  it("snapshot이 있으면 이미지를 렌더링한다", () => {
    const template = createTemplate();
    render(
      <TemplatePreviewCard
        template={template}
        snapshot="data:image/png;base64,test"
      />,
    );
    const image = screen.getByRole("img", { name: "테스트 템플릿" });
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src", "data:image/png;base64,test");
    expect(image).toHaveAttribute("alt", "테스트 템플릿");
  });

  it("snapshot 이미지는 draggable이 false이다", () => {
    const template = createTemplate();
    render(
      <TemplatePreviewCard
        template={template}
        snapshot="data:image/png;base64,test"
      />,
    );
    expect(screen.getByRole("img")).toHaveAttribute("draggable", "false");
  });

  it("선택되지 않았으면 기본 border를 적용한다", () => {
    const template = createTemplate();
    const { container } = render(
      <TemplatePreviewCard template={template} selected={false} />,
    );
    expect(container.firstElementChild).toHaveStyle(
      "border: 1px solid #dee2e6",
    );
  });

  it("선택되면 선택 border를 적용한다", () => {
    const template = createTemplate();
    const { container } = render(
      <TemplatePreviewCard template={template} selected={true} />,
    );
    const card = container.firstElementChild as HTMLDivElement;
    expect(card.style.borderWidth).toBe("2px");
    expect(card.style.borderStyle).toBe("solid");
    expect(card.style.borderColor).toBe("rgb(13, 110, 253)");
  });

  it("카드를 클릭하면 onSelect를 호출한다", () => {
    const template = createTemplate();
    const onSelect = vi.fn();
    const { container } = render(
      <TemplatePreviewCard template={template} onSelect={onSelect} />,
    );
    const card = container.firstElementChild as HTMLDivElement;
    fireEvent.click(card);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("카드는 draggable이다", () => {
    const template = createTemplate();
    const { container } = render(<TemplatePreviewCard template={template} />);
    const card = container.firstElementChild as HTMLDivElement;
    expect(card).toHaveAttribute("draggable", "true");
  });

  it("dragStart 시 onSelect를 호출한다", () => {
    const template = createTemplate();
    const onSelect = vi.fn();
    const { container } = render(
      <TemplatePreviewCard template={template} onSelect={onSelect} />,
    );
    const card = container.firstElementChild as HTMLDivElement;
    const dataTransfer = {
      effectAllowed: "",
      setData: vi.fn(),
    };
    fireEvent.dragStart(card, { dataTransfer });
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it("dragStart 시 effectAllowed를 copy로 설정한다", () => {
    const template = createTemplate();
    const { container } = render(<TemplatePreviewCard template={template} />);
    const card = container.firstElementChild as HTMLDivElement;
    const dataTransfer = {
      effectAllowed: "",
      setData: vi.fn(),
    };
    fireEvent.dragStart(card, { dataTransfer });
    expect(dataTransfer.effectAllowed).toBe("copy");
  });

  it("dragStart 시 template 정보를 dataTransfer에 저장한다", () => {
    const template = createTemplate({ id: "template-123" });
    const { container } = render(<TemplatePreviewCard template={template} />);
    const card = container.firstElementChild as HTMLDivElement;
    const setData = vi.fn();
    const dataTransfer = {
      effectAllowed: "",
      setData,
    };
    fireEvent.dragStart(card, { dataTransfer });
    expect(dataTransfer.setData).toHaveBeenCalledWith(
      "application/x-pagebuilder-template",
      JSON.stringify({ type: "template", templateId: "template-123" }),
    );
  });

  it("dragStart 이벤트 propagation을 중단한다", () => {
    const template = createTemplate();
    const { container } = render(<TemplatePreviewCard template={template} />);
    const card = container.firstElementChild as HTMLDivElement;
    const parent = card.parentElement;
    const parentDragstart = vi.fn();
    parent?.addEventListener("dragstart", parentDragstart);
    const dataTransfer = {
      effectAllowed: "",
      setData: vi.fn(),
    };
    fireEvent.dragStart(card, { dataTransfer });
    expect(parentDragstart).toHaveBeenCalled();
    parent?.removeEventListener("dragstart", parentDragstart);
  });

  it("dragStart 시 선택 영역을 제거한다", () => {
    const removeAllRanges = vi.fn();
    const getSelectionSpy = vi.spyOn(window, "getSelection").mockReturnValue({
      removeAllRanges,
    } as unknown as Selection);
    const template = createTemplate();
    const { container } = render(<TemplatePreviewCard template={template} />);
    const card = container.firstElementChild as HTMLElement;
    fireEvent.dragStart(card, {
      dataTransfer: {
        effectAllowed: "",
        setData: vi.fn(),
      },
    });
    expect(removeAllRanges).toHaveBeenCalledTimes(1);
    getSelectionSpy.mockRestore();
  });

  it("안내 문구를 렌더링한다", () => {
    const template = createTemplate();
    render(<TemplatePreviewCard template={template} />);
    expect(
      screen.getByText("클릭하여 선택 · 드래그하여 추가"),
    ).toBeInTheDocument();
  });
});
