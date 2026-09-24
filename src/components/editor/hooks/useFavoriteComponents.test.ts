import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentRegistry } from "../registry/componentRegistry";
import type { FavoriteComponent, LayoutComponent } from "../../../types/types";
import { useFavoriteComponents } from "./useFavoriteComponents";

const mocks = vi.hoisted(() => ({
  cloneComponent: vi.fn(),
  findComponentLocation: vi.fn(),
  findComponentRecursive: vi.fn(),
  insertComponentRecursive: vi.fn(),
  normalizeOrder: vi.fn(),
  canAddComponentType: vi.fn(),
}));

vi.mock("../utils/componentTree", () => ({
  cloneComponent: mocks.cloneComponent,
  findComponentLocation: mocks.findComponentLocation,
  findComponentRecursive: mocks.findComponentRecursive,
  insertComponentRecursive: mocks.insertComponentRecursive,
  normalizeOrder: mocks.normalizeOrder,
}));

vi.mock("../utils/componentDisplayName", () => ({
  canAddComponentType: mocks.canAddComponentType,
}));

const createButton = (id: string, name = "버튼"): LayoutComponent =>
  ({
    id,
    type: "button",
    name,
    order: 0,
    props: {
      title: id,
    },
  }) as LayoutComponent;

const createContainer = (
  id: string,
  children: LayoutComponent[] = [],
): LayoutComponent =>
  ({
    id,
    type: "container",
    name: "컨테이너",
    order: 0,
    props: {},
    children,
  }) as LayoutComponent;

const createFavorite = (
  overrides: Partial<FavoriteComponent> = {},
): FavoriteComponent => ({
  id: "favorite-1",
  sourceComponentId: "button-1",
  name: "버튼",
  component: createButton("button-1"),
  ...overrides,
});

const componentRegistry = {} as ComponentRegistry;

const createOptions = (overrides: Record<string, unknown> = {}) => ({
  componentRegistry,
  components: [createButton("button-1")],
  selectedComponentIds: ["button-1"],
  commitHistory: vi.fn(),
  setSelectedComponentIds: vi.fn(),
  ...overrides,
});

beforeEach(() => {
  mocks.canAddComponentType.mockReturnValue(true);
  vi.spyOn(crypto, "randomUUID").mockReturnValue(
    "00000000-0000-4000-8000-000000000001",
  );
  vi.stubGlobal("alert", vi.fn());
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("useFavoriteComponents", () => {
  describe("초기 상태", () => {
    it("favoriteComponents는 빈 배열이다", () => {
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      expect(result.current.favoriteComponents).toEqual([]);
    });
  });

  describe("addSelectedComponentToFavorites", () => {
    it("selection이 없으면 아무 작업도 하지 않는다", () => {
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(mocks.findComponentRecursive).not.toHaveBeenCalled();
      expect(result.current.favoriteComponents).toEqual([]);
    });

    it("마지막 selected id를 사용한다", () => {
      const component = createButton("button-2");
      mocks.findComponentRecursive.mockReturnValue(component);
      const options = createOptions({
        selectedComponentIds: ["button-1", "button-2"],
      });
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(mocks.findComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "button-2",
      );
    });

    it("선택 component를 찾지 못하면 추가하지 않는다", () => {
      mocks.findComponentRecursive.mockReturnValue(null);
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(result.current.favoriteComponents).toEqual([]);
      expect(mocks.canAddComponentType).not.toHaveBeenCalled();
    });

    it("추가할 수 없는 type이면 alert 후 추가하지 않는다", () => {
      const component = createButton("button-1");
      mocks.findComponentRecursive.mockReturnValue(component);
      mocks.canAddComponentType.mockReturnValue(false);
      const options = createOptions();
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(mocks.canAddComponentType).toHaveBeenCalledWith(
        componentRegistry,
        options.components,
        "button",
      );
      expect(alert).toHaveBeenCalledWith(
        "더 이상 추가할 수 없는 컴포넌트입니다.",
      );
      expect(result.current.favoriteComponents).toEqual([]);
    });

    it("선택 component를 즐겨찾기에 추가한다", () => {
      const component = createButton("button-1", "확인 버튼");
      mocks.findComponentRecursive.mockReturnValue(component);
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(result.current.favoriteComponents).toHaveLength(1);
      expect(result.current.favoriteComponents[0]).toEqual(
        expect.objectContaining({
          id: "00000000-0000-4000-8000-000000000001",
          sourceComponentId: "button-1",
          name: "확인 버튼",
        }),
      );
    });

    it("component를 복제해서 저장한다", () => {
      const component = createButton("button-1");
      mocks.findComponentRecursive.mockReturnValue(component);
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(result.current.favoriteComponents[0].component).toEqual(component);
      expect(result.current.favoriteComponents[0].component).not.toBe(
        component,
      );
    });

    it("name의 앞뒤 공백을 제거한다", () => {
      const component = createButton("button-1", "  저장 버튼  ");
      mocks.findComponentRecursive.mockReturnValue(component);
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(result.current.favoriteComponents[0].name).toBe("저장 버튼");
    });

    it("name이 없으면 component type을 이름으로 사용한다", () => {
      const component = createButton("button-1", "");
      mocks.findComponentRecursive.mockReturnValue(component);
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(result.current.favoriteComponents[0].name).toBe("button");
    });

    it("같은 source component를 중복 등록할 수 없다", () => {
      const component = createButton("button-1");
      mocks.findComponentRecursive.mockReturnValue(component);
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      act(() => {
        result.current.addSelectedComponentToFavorites();
      });
      expect(result.current.favoriteComponents).toHaveLength(1);
      expect(alert).toHaveBeenCalledWith(
        "이미 즐겨찾기에 등록된 컴포넌트입니다.",
      );
    });
  });

  describe("insertFavoriteComponent", () => {
    it("favorite component를 clone한다", () => {
      const favorite = createFavorite();
      const clone = createButton("clone-1");
      mocks.cloneComponent.mockReturnValue(clone);
      mocks.findComponentRecursive.mockReturnValue(null);
      mocks.findComponentLocation.mockReturnValue(null);
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.insertFavoriteComponent(favorite);
      });
      expect(mocks.cloneComponent).toHaveBeenCalledWith(favorite.component);
    });

    it("clone type을 추가할 수 없으면 삽입하지 않는다", () => {
      const favorite = createFavorite();
      const clone = createButton("clone-1");
      mocks.cloneComponent.mockReturnValue(clone);
      mocks.canAddComponentType.mockReturnValue(false);
      const options = createOptions();
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.insertFavoriteComponent(favorite);
      });
      expect(mocks.canAddComponentType).toHaveBeenCalledWith(
        componentRegistry,
        options.components,
        "button",
      );
      expect(alert).toHaveBeenCalledWith(
        "더 이상 추가할 수 없는 컴포넌트입니다.",
      );
      expect(options.commitHistory).not.toHaveBeenCalled();
      expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
    });

    it("selection이 없으면 root 마지막에 삽입한다", () => {
      const favorite = createFavorite();
      const clone = createButton("clone-1");
      mocks.cloneComponent.mockReturnValue(clone);
      const normalized = [createButton("button-1"), clone];
      mocks.normalizeOrder.mockReturnValue(normalized);
      const options = createOptions({
        selectedComponentIds: [],
      });
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.insertFavoriteComponent(favorite);
      });
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = options.components;
      expect(updater(previous)).toBe(normalized);
      expect(mocks.normalizeOrder).toHaveBeenCalledWith([...previous, clone]);
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith(["clone-1"]);
    });

    it("container가 선택되어 있으면 children 마지막에 삽입한다", () => {
      const child = createButton("child-1");
      const container = createContainer("container-1", [child]);
      const clone = createButton("clone-1");
      mocks.cloneComponent.mockReturnValue(clone);
      mocks.findComponentRecursive.mockReturnValue(container);
      const options = createOptions({
        components: [container],
        selectedComponentIds: ["container-1"],
      });
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.insertFavoriteComponent(createFavorite());
      });
      expect(options.commitHistory).toHaveBeenCalledTimes(1);
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      const previous = options.components;
      mocks.insertComponentRecursive.mockReturnValue(previous);
      updater(previous);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        previous,
        "container-1",
        1,
        clone,
      );
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith(["clone-1"]);
    });

    it("빈 container이면 index 0에 삽입한다", () => {
      const container = createContainer("container-1", []);
      const clone = createButton("clone-1");
      mocks.cloneComponent.mockReturnValue(clone);
      mocks.findComponentRecursive.mockReturnValue(container);
      const options = createOptions({
        components: [container],
        selectedComponentIds: ["container-1"],
      });
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.insertFavoriteComponent(createFavorite());
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      mocks.insertComponentRecursive.mockReturnValue(options.components);
      updater(options.components);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "container-1",
        0,
        clone,
      );
    });

    it("일반 component가 선택되어 있으면 바로 뒤에 삽입한다", () => {
      const selected = createButton("button-1");
      const clone = createButton("clone-1");
      mocks.cloneComponent.mockReturnValue(clone);
      mocks.findComponentRecursive.mockReturnValue(selected);
      mocks.findComponentLocation.mockReturnValue({
        parentId: "container-1",
        index: 2,
      });
      const options = createOptions({
        components: [selected],
        selectedComponentIds: ["button-1"],
      });
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.insertFavoriteComponent(createFavorite());
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      mocks.insertComponentRecursive.mockReturnValue(options.components);
      updater(options.components);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        options.components,
        "container-1",
        3,
        clone,
      );
      expect(options.setSelectedComponentIds).toHaveBeenCalledWith(["clone-1"]);
    });

    it("root 일반 component가 선택되어 있으면 root 바로 뒤에 삽입한다", () => {
      const selected = createButton("button-1");
      const clone = createButton("clone-1");
      mocks.cloneComponent.mockReturnValue(clone);
      mocks.findComponentRecursive.mockReturnValue(selected);
      mocks.findComponentLocation.mockReturnValue({
        parentId: null,
        index: 1,
      });
      const options = createOptions({
        components: [selected],
      });
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.insertFavoriteComponent(createFavorite());
      });
      const updater = options.commitHistory.mock.calls[0][0] as (
        prev: LayoutComponent[],
      ) => LayoutComponent[];
      mocks.insertComponentRecursive.mockReturnValue(options.components);
      updater(options.components);
      expect(mocks.insertComponentRecursive).toHaveBeenCalledWith(
        options.components,
        null,
        2,
        clone,
      );
    });

    it("선택 component 위치를 찾지 못하면 삽입하지 않는다", () => {
      const selected = createButton("button-1");
      mocks.cloneComponent.mockReturnValue(createButton("clone-1"));
      mocks.findComponentRecursive.mockReturnValue(selected);
      mocks.findComponentLocation.mockReturnValue(null);
      const options = createOptions();
      const { result } = renderHook(() => useFavoriteComponents(options));
      act(() => {
        result.current.insertFavoriteComponent(createFavorite());
      });
      expect(options.commitHistory).not.toHaveBeenCalled();
      expect(options.setSelectedComponentIds).not.toHaveBeenCalled();
    });
  });

  describe("removeFavoriteComponent", () => {
    it("favorite id로 삭제한다", () => {
      const favorite1 = createFavorite({
        id: "favorite-1",
        sourceComponentId: "button-1",
      });
      const favorite2 = createFavorite({
        id: "favorite-2",
        sourceComponentId: "button-2",
      });
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.setFavoriteComponents([favorite1, favorite2]);
      });
      act(() => {
        result.current.removeFavoriteComponent("favorite-1");
      });
      expect(result.current.favoriteComponents).toEqual([favorite2]);
    });

    it("존재하지 않는 id를 삭제하면 기존 항목을 유지한다", () => {
      const favorite = createFavorite();
      const { result } = renderHook(() =>
        useFavoriteComponents(createOptions()),
      );
      act(() => {
        result.current.setFavoriteComponents([favorite]);
      });
      act(() => {
        result.current.removeFavoriteComponent("missing");
      });
      expect(result.current.favoriteComponents).toEqual([favorite]);
    });
  });
});
