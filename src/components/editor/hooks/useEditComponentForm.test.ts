import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import { useEditComponentForm } from "./useEditComponentForm";

const mocks = vi.hoisted(() => ({
  updateComponentRecursive: vi.fn(),
}));

vi.mock("../utils/componentTree", () => ({
  updateComponentRecursive: mocks.updateComponentRecursive,
}));

afterEach(() => {
  vi.clearAllMocks();
});

const createComponent = (
  overrides: Partial<LayoutComponent> = {},
): LayoutComponent =>
  ({
    id: "button-1",
    type: "button",
    name: "버튼",
    order: 0,
    props: {
      title: "확인",
    },
    style: {
      backgroundColor: "red",
    },
    contentStyle: {
      color: "white",
    },
    customCss: "&:hover { opacity: 0.8; }",
    layout: {
      position: "absolute",
      widthMode: "fixed",
      heightMode: "fixed",
      width: 200,
      height: 80,
      x: 100,
      y: 50,
      positionParentId: "container-1",
    },
    ...overrides,
  }) as LayoutComponent;

const createSetComponents = () =>
  vi.fn<
    (
      updater: (components: LayoutComponent[]) => LayoutComponent[],
      recordHistory?: boolean,
    ) => void
  >();

describe("useEditComponentForm", () => {
  describe("초기 상태", () => {
    it("기본 edit 상태를 가진다", () => {
      const setComponents = createSetComponents();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents,
        }),
      );
      expect(result.current.draftComponent).toBeNull();
      expect(result.current.editType).toBe("container");
      expect(result.current.editComponentName).toBe("");
      expect(result.current.editStyle).toEqual({});
      expect(result.current.editContentStyle).toEqual({});
      expect(result.current.editCustomCss).toBe("");
      expect(result.current.editLayout).toEqual({
        position: "relative",
      });
    });
  });

  describe("loadComponentToEdit", () => {
    it("component를 draft로 불러온다", () => {
      const component = createComponent();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.draftComponent).toEqual(component);
      expect(result.current.draftComponent).not.toBe(component);
    });

    it("draft component를 깊은 복사한다", () => {
      const component = createComponent();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.draftComponent?.props).not.toBe(component.props);
    });

    it("component type과 name을 불러온다", () => {
      const component = createComponent({
        name: "저장 버튼",
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editType).toBe("button");
      expect(result.current.editComponentName).toBe("저장 버튼");
    });

    it("style을 별도 객체로 복사한다", () => {
      const component = createComponent();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editStyle).toEqual(component.style);
      expect(result.current.editStyle).not.toBe(component.style);
    });

    it("contentStyle을 별도 객체로 복사한다", () => {
      const component = createComponent();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editContentStyle).toEqual(component.contentStyle);
      expect(result.current.editContentStyle).not.toBe(component.contentStyle);
    });

    it("style과 contentStyle이 없으면 빈 객체를 사용한다", () => {
      const component = createComponent({
        style: undefined,
        contentStyle: undefined,
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editStyle).toEqual({});
      expect(result.current.editContentStyle).toEqual({});
    });

    it("customCss를 불러온다", () => {
      const component = createComponent({
        customCss: "& { color: red; }",
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editCustomCss).toBe("& { color: red; }");
    });

    it("customCss가 없으면 빈 문자열을 사용한다", () => {
      const component = createComponent({
        customCss: undefined,
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editCustomCss).toBe("");
    });

    it("layout 값을 불러온다", () => {
      const component = createComponent();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editLayout).toEqual({
        position: "absolute",
        widthMode: "fixed",
        widthUnit: "px",
        heightMode: "fixed",
        heightUnit: "px",
        width: 200,
        height: 80,
        x: 100,
        y: 50,
        positionParentId: "container-1",
      });
    });

    it("position이 없으면 relative를 사용한다", () => {
      const component = createComponent({
        layout: {},
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editLayout.position).toBe("relative");
    });

    it("widthMode가 없고 width가 있으면 fixed를 사용한다", () => {
      const component = createComponent({
        layout: {
          width: 320,
        },
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editLayout.widthMode).toBe("fixed");
    });

    it("widthMode와 width가 없으면 auto를 사용한다", () => {
      const component = createComponent({
        layout: {},
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editLayout.widthMode).toBe("auto");
    });

    it("heightMode가 없고 height가 있으면 fixed를 사용한다", () => {
      const component = createComponent({
        layout: {
          height: 180,
        },
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editLayout.heightMode).toBe("fixed");
    });

    it("heightMode와 height가 없으면 auto를 사용한다", () => {
      const component = createComponent({
        layout: {},
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editLayout.heightMode).toBe("auto");
    });

    it("positionParentId가 없으면 null을 사용한다", () => {
      const component = createComponent({
        layout: {
          position: "absolute",
        },
      });
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      expect(result.current.editLayout.positionParentId).toBeNull();
    });
  });

  describe("updateDraftComponent", () => {
    it("draft가 없으면 아무 작업도 하지 않는다", () => {
      const setComponents = createSetComponents();
      const updater = vi.fn();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents,
        }),
      );
      act(() => {
        result.current.updateDraftComponent(updater);
      });
      expect(updater).not.toHaveBeenCalled();
      expect(setComponents).not.toHaveBeenCalled();
    });

    it("현재 draft를 updater에 전달한다", () => {
      const component = createComponent();
      const setComponents = createSetComponents();
      const updater = vi.fn((current: LayoutComponent) => current);
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents,
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      act(() => {
        result.current.updateDraftComponent(updater);
      });
      expect(updater).toHaveBeenCalledWith(result.current.draftComponent);
    });

    it("updater 결과를 새 draft로 저장한다", () => {
      const component = createComponent();
      const setComponents = createSetComponents();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents,
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      act(() => {
        result.current.updateDraftComponent((current) => ({
          ...current,
          name: "변경된 버튼",
        }));
      });
      expect(result.current.draftComponent?.name).toBe("변경된 버튼");
      expect(result.current.editComponentName).toBe("변경된 버튼");
    });

    it("실제 components도 같은 id의 component로 갱신한다", () => {
      const component = createComponent();
      const setComponents = createSetComponents();
      mocks.updateComponentRecursive.mockReturnValue([component]);
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents,
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      act(() => {
        result.current.updateDraftComponent((current) => ({
          ...current,
          name: "변경됨",
        }));
      });
      expect(setComponents).toHaveBeenCalledTimes(1);
      const componentsUpdater = setComponents.mock.calls[0][0];
      const previous = [component];
      componentsUpdater(previous);
      expect(mocks.updateComponentRecursive).toHaveBeenCalledWith(
        previous,
        "button-1",
        expect.any(Function),
      );
      const recursiveUpdater = mocks.updateComponentRecursive.mock
        .calls[0][2] as (component: LayoutComponent) => LayoutComponent;
      expect(recursiveUpdater(component).name).toBe("변경됨");
    });

    it("기본적으로 history를 기록한다", () => {
      const component = createComponent();
      const setComponents = createSetComponents();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents,
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      act(() => {
        result.current.updateDraftComponent((current) => current);
      });
      expect(setComponents).toHaveBeenCalledWith(expect.any(Function), true);
    });

    it("recordHistory false를 setComponents에 전달한다", () => {
      const component = createComponent();
      const setComponents = createSetComponents();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents,
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      act(() => {
        result.current.updateDraftComponent(
          (current) => ({
            ...current,
            name: "변경됨",
          }),
          false,
        );
      });
      expect(setComponents).toHaveBeenCalledWith(expect.any(Function), false);
    });
  });

  describe("resetEditForm", () => {
    it("edit form 전체를 초기화한다", () => {
      const component = createComponent();
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      act(() => {
        result.current.loadComponentToEdit(component);
      });
      act(() => {
        result.current.resetEditForm();
      });
      expect(result.current.draftComponent).toBeNull();
      expect(result.current.editType).toBe("container");
      expect(result.current.editComponentName).toBe("");
      expect(result.current.editStyle).toEqual({});
      expect(result.current.editContentStyle).toEqual({});
      expect(result.current.editCustomCss).toBe("");
      expect(result.current.editLayout).toEqual({
        position: "relative",
      });
    });
  });

  describe("직접 setter", () => {
    it("각 edit 상태를 직접 변경할 수 있다", () => {
      const { result } = renderHook(() =>
        useEditComponentForm({
          setComponents: createSetComponents(),
        }),
      );
      const component = createComponent();
      act(() => {
        result.current.setDraftComponent(component);
        result.current.setEditType("button");
        result.current.setEditStyle({
          color: "red",
        });
        result.current.setEditContentStyle({
          fontSize: 20,
        });
        result.current.setEditCustomCss("& {}");
        result.current.setEditLayout({
          position: "absolute",
          x: 10,
          y: 20,
        });
      });
      expect(result.current.draftComponent).toBe(component);
      expect(result.current.editType).toBe("button");
      expect(result.current.editStyle).toEqual({
        color: "red",
      });
      expect(result.current.editContentStyle).toEqual({
        fontSize: 20,
      });
      expect(result.current.editCustomCss).toBe("& {}");
      expect(result.current.editLayout).toEqual({
        position: "absolute",
        x: 10,
        y: 20,
      });
    });
  });
});
