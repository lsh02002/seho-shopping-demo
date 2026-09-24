import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FavoriteComponent, TemplateItem } from "../../../types/types";
import ComponentLibraryPanel from "./ComponentLibraryPanel";

const mocks = vi.hoisted(() => ({
  favoritePanel: vi.fn(),
  templatePreviewListPanel: vi.fn(),
}));

vi.mock("./FavoritePanel", () => ({
  default: (props: unknown) => {
    mocks.favoritePanel(props);

    return <div data-testid="favorite-panel">FavoritePanel</div>;
  },
}));

vi.mock("./TemplatePreviewListPanel", () => ({
  default: (props: unknown) => {
    mocks.templatePreviewListPanel(props);

    return <div data-testid="template-panel">TemplatePreviewListPanel</div>;
  },
}));

const createFavorite = (id = "favorite-1") =>
  ({
    id,
    name: id,
  }) as FavoriteComponent;

const createTemplateItem = () =>
  ({
    version: 1,
    templateType: "project",
    id: "template-1",
    name: "Template 1",
    createdAt: "2026-09-25T00:00:00.000Z",
    components: [],
  }) as TemplateItem;

const createProps = (overrides: Record<string, unknown> = {}) => ({
  favorites: [createFavorite()],
  hasSelectedComponent: true,
  onAddSelected: vi.fn(),
  onInsert: vi.fn(),
  onRemove: vi.fn(),
  templateFiles: [
    {
      name: "template-1.pbtpl",
      data: createTemplateItem(),
    },
  ],
  setTemplateFiles: vi.fn(),
  selectedTemplateId: null,
  setSelectedTemplateId: vi.fn(),
  ...overrides,
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ComponentLibraryPanel", () => {
  it("기본 탭으로 즐겨찾기를 표시한다", () => {
    render(<ComponentLibraryPanel {...createProps()} />);
    expect(screen.getByTestId("favorite-panel")).toBeInTheDocument();
    expect(screen.queryByTestId("template-panel")).not.toBeInTheDocument();
  });

  it("기본으로 즐겨찾기 탭이 active 상태다", () => {
    render(<ComponentLibraryPanel {...createProps()} />);
    expect(
      screen.getByRole("button", {
        name: "즐겨찾기",
      }),
    ).toHaveClass("active");
    expect(
      screen.getByRole("button", {
        name: "템플릿",
      }),
    ).not.toHaveClass("active");
  });

  it("템플릿 탭을 클릭하면 템플릿 패널을 표시한다", () => {
    render(<ComponentLibraryPanel {...createProps()} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "템플릿",
      }),
    );
    expect(screen.getByTestId("template-panel")).toBeInTheDocument();
    expect(screen.queryByTestId("favorite-panel")).not.toBeInTheDocument();
  });

  it("템플릿 탭을 선택하면 active 상태가 변경된다", () => {
    render(<ComponentLibraryPanel {...createProps()} />);
    const favoritesTab = screen.getByRole("button", {
      name: "즐겨찾기",
    });
    const templatesTab = screen.getByRole("button", {
      name: "템플릿",
    });
    fireEvent.click(templatesTab);
    expect(templatesTab).toHaveClass("active");
    expect(favoritesTab).not.toHaveClass("active");
  });

  it("템플릿에서 즐겨찾기로 다시 전환한다", () => {
    render(<ComponentLibraryPanel {...createProps()} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "템플릿",
      }),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "즐겨찾기",
      }),
    );
    expect(screen.getByTestId("favorite-panel")).toBeInTheDocument();
    expect(screen.queryByTestId("template-panel")).not.toBeInTheDocument();
  });

  it("FavoritePanel에 props를 전달한다", () => {
    const props = createProps();
    render(<ComponentLibraryPanel {...props} />);
    expect(mocks.favoritePanel).toHaveBeenCalled();
    expect(mocks.favoritePanel).toHaveBeenLastCalledWith(
      expect.objectContaining({
        favorites: props.favorites,
        hasSelectedComponent: true,
        onAddSelected: props.onAddSelected,
        onInsert: props.onInsert,
        onRemove: props.onRemove,
      }),
    );
  });

  it("선택된 component가 없다는 상태를 FavoritePanel에 전달한다", () => {
    const props = createProps({
      hasSelectedComponent: false,
    });
    render(<ComponentLibraryPanel {...props} />);
    expect(mocks.favoritePanel).toHaveBeenLastCalledWith(
      expect.objectContaining({
        hasSelectedComponent: false,
      }),
    );
  });

  it("TemplatePreviewListPanel에 props를 전달한다", () => {
    const props = createProps({
      selectedTemplateId: "template-1",
    });
    render(<ComponentLibraryPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "템플릿",
      }),
    );
    expect(mocks.templatePreviewListPanel).toHaveBeenCalled();
    expect(mocks.templatePreviewListPanel).toHaveBeenLastCalledWith(
      expect.objectContaining({
        templateFiles: props.templateFiles,
        setTemplateFiles: props.setTemplateFiles,
        selectedTemplateId: "template-1",
        setSelectedTemplateId: props.setSelectedTemplateId,
      }),
    );
  });

  it("빈 favorites도 FavoritePanel에 전달한다", () => {
    const props = createProps({
      favorites: [],
    });
    render(<ComponentLibraryPanel {...props} />);
    expect(mocks.favoritePanel).toHaveBeenLastCalledWith(
      expect.objectContaining({
        favorites: [],
      }),
    );
  });

  it("빈 templateFiles도 TemplatePreviewListPanel에 전달한다", () => {
    const props = createProps({
      templateFiles: [],
    });
    render(<ComponentLibraryPanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "템플릿",
      }),
    );
    expect(mocks.templatePreviewListPanel).toHaveBeenLastCalledWith(
      expect.objectContaining({
        templateFiles: [],
      }),
    );
  });
});
