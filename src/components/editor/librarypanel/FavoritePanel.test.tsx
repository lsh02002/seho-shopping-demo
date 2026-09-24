import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FavoriteComponent, LayoutComponent } from "../../../types/types";
import FavoritePanel from "./FavoritePanel";

const createFavorite = (
  id = "favorite-1",
  name = "Favorite 1",
  type = "button",
): FavoriteComponent =>
  ({
    id,
    name,
    component: {
      id: `${id}-component`,
      type,
      order: 0,
      props: {
        title: name,
      },
    } as LayoutComponent,
  }) as FavoriteComponent;

const createProps = (
  overrides: Partial<React.ComponentProps<typeof FavoritePanel>> = {},
) => ({
  favorites: [createFavorite()],
  hasSelectedComponent: true,
  onAddSelected: vi.fn(),
  onInsert: vi.fn(),
  onRemove: vi.fn(),
  ...overrides,
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("FavoritePanel", () => {
  it("즐겨찾기가 없으면 빈 상태를 표시한다", () => {
    render(
      <FavoritePanel
        {...createProps({
          favorites: [],
        })}
      />,
    );
    expect(screen.getByText("등록된 즐겨찾기가 없습니다.")).toBeInTheDocument();
  });

  it("즐겨찾기가 있으면 빈 상태를 표시하지 않는다", () => {
    render(<FavoritePanel {...createProps()} />);
    expect(
      screen.queryByText("등록된 즐겨찾기가 없습니다."),
    ).not.toBeInTheDocument();
  });

  it("선택된 component가 있으면 등록 추가 버튼을 표시한다", () => {
    render(
      <FavoritePanel
        {...createProps({
          hasSelectedComponent: true,
        })}
      />,
    );
    expect(
      screen.getByRole("button", {
        name: "+ 추가",
      }),
    ).toBeInTheDocument();
  });

  it("선택된 component가 없으면 등록 추가 버튼을 표시하지 않는다", () => {
    render(
      <FavoritePanel
        {...createProps({
          hasSelectedComponent: false,
        })}
      />,
    );
    expect(
      screen.queryByRole("button", {
        name: "+ 추가",
      }),
    ).not.toBeInTheDocument();
  });

  it("등록 추가 버튼을 클릭하면 onAddSelected를 호출한다", () => {
    const props = createProps();
    render(<FavoritePanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "+ 추가",
      }),
    );
    expect(props.onAddSelected).toHaveBeenCalledTimes(1);
  });

  it("즐겨찾기 이름을 표시한다", () => {
    render(
      <FavoritePanel
        {...createProps({
          favorites: [createFavorite("favorite-1", "My Button")],
        })}
      />,
    );
    expect(screen.getByText("My Button")).toBeInTheDocument();
  });

  it("즐겨찾기 component type을 표시한다", () => {
    render(
      <FavoritePanel
        {...createProps({
          favorites: [createFavorite("favorite-1", "My Button", "button")],
        })}
      />,
    );
    expect(screen.getByText("button")).toBeInTheDocument();
  });

  it("여러 즐겨찾기를 모두 표시한다", () => {
    render(
      <FavoritePanel
        {...createProps({
          favorites: [
            createFavorite("favorite-1", "Favorite 1"),
            createFavorite("favorite-2", "Favorite 2"),
            createFavorite("favorite-3", "Favorite 3"),
          ],
        })}
      />,
    );
    expect(screen.getByText("Favorite 1")).toBeInTheDocument();
    expect(screen.getByText("Favorite 2")).toBeInTheDocument();
    expect(screen.getByText("Favorite 3")).toBeInTheDocument();
  });

  it("추가 버튼을 클릭하면 해당 favorite을 onInsert에 전달한다", () => {
    const favorite = createFavorite("favorite-1", "Favorite 1");
    const props = createProps({
      favorites: [favorite],
    });
    render(<FavoritePanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "추가",
      }),
    );
    expect(props.onInsert).toHaveBeenCalledTimes(1);
    expect(props.onInsert).toHaveBeenCalledWith(favorite);
  });

  it("삭제 버튼을 클릭하면 favorite id를 onRemove에 전달한다", () => {
    const favorite = createFavorite("favorite-123", "Favorite 1");
    const props = createProps({
      favorites: [favorite],
    });
    render(<FavoritePanel {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "삭제",
      }),
    );
    expect(props.onRemove).toHaveBeenCalledTimes(1);
    expect(props.onRemove).toHaveBeenCalledWith("favorite-123");
  });

  it("여러 즐겨찾기 중 선택한 favorite만 삽입한다", () => {
    const first = createFavorite("favorite-1", "Favorite 1");
    const second = createFavorite("favorite-2", "Favorite 2");
    const props = createProps({
      favorites: [first, second],
    });
    render(<FavoritePanel {...props} />);
    const insertButtons = screen.getAllByRole("button", {
      name: "추가",
    });
    fireEvent.click(insertButtons[1]);
    expect(props.onInsert).toHaveBeenCalledTimes(1);
    expect(props.onInsert).toHaveBeenCalledWith(second);
  });

  it("여러 즐겨찾기 중 선택한 favorite만 삭제한다", () => {
    const first = createFavorite("favorite-1", "Favorite 1");
    const second = createFavorite("favorite-2", "Favorite 2");
    const props = createProps({
      favorites: [first, second],
    });
    render(<FavoritePanel {...props} />);
    const removeButtons = screen.getAllByRole("button", {
      name: "삭제",
    });
    fireEvent.click(removeButtons[1]);
    expect(props.onRemove).toHaveBeenCalledTimes(1);
    expect(props.onRemove).toHaveBeenCalledWith("favorite-2");
  });
});
