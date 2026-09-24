import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import type { ComponentRegistry } from "../registry/componentRegistry";
import { useCreateComponentForm } from "./useCreateComponentForm";

const containerDefaultProps = {
  direction: "row",
  gap: 12,
};

const buttonDefaultProps = {
  title: "기본 버튼",
  disabled: false,
};

const createContainer = vi.fn(
  (id: string, props: Record<string, unknown>) =>
    ({
      id,
      type: "container",
      name: "Container",
      order: 0,
      props,
      children: [],
    }) as LayoutComponent,
);

const createButton = vi.fn(
  (id: string, props: Record<string, unknown>) =>
    ({
      id,
      type: "button",
      name: "Button",
      order: 0,
      props,
    }) as LayoutComponent,
);

const componentRegistry = {
  container: {
    defaultProps: containerDefaultProps,
    createComponent: createContainer,
  },

  button: {
    defaultProps: buttonDefaultProps,
    createComponent: createButton,
  },
} as unknown as ComponentRegistry;

beforeEach(() => {
  vi.spyOn(crypto, "randomUUID").mockReturnValue(
    "00000000-0000-4000-8000-000000000001",
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe("useCreateComponentForm", () => {
  describe("초기 상태", () => {
    it("초기 type은 container이다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      expect(result.current.newType).toBe("container");
    });

    it("초기 component name은 빈 문자열이다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      expect(result.current.newComponentName).toBe("");
    });

    it("container defaultProps를 초기 props로 사용한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      expect(result.current.newProps).toEqual(containerDefaultProps);
    });

    it("초기 props는 defaultProps와 다른 객체이다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      expect(result.current.newProps).not.toBe(containerDefaultProps);
    });
  });

  describe("changeNewType", () => {
    it("새 type으로 변경한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.changeNewType("button");
      });
      expect(result.current.newType).toBe("button");
    });

    it("type 변경 시 해당 component의 defaultProps로 초기화한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.setNewProps({
          direction: "column",
        });
      });
      act(() => {
        result.current.changeNewType("button");
      });
      expect(result.current.newProps).toEqual(buttonDefaultProps);
    });

    it("변경된 defaultProps도 복제한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.changeNewType("button");
      });
      expect(result.current.newProps).not.toBe(buttonDefaultProps);
    });
  });

  describe("makeComponentByType", () => {
    it("해당 type의 createComponent를 호출한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.makeComponentByType("button");
      });
      expect(createButton).toHaveBeenCalledTimes(1);
    });

    it("crypto.randomUUID를 id로 사용한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.makeComponentByType("button");
      });
      expect(createButton).toHaveBeenCalledWith(
        "00000000-0000-4000-8000-000000000001",
        expect.any(Object),
      );
    });

    it("defaultProps를 createComponent에 전달한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.makeComponentByType("button");
      });
      expect(createButton).toHaveBeenCalledWith(expect.any(String), {
        title: "기본 버튼",
        disabled: false,
      });
    });

    it("전달한 props를 defaultProps 위에 병합한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.makeComponentByType("button", {
          title: "저장",
        });
      });
      expect(createButton).toHaveBeenCalledWith(expect.any(String), {
        title: "저장",
        disabled: false,
      });
    });

    it("추가 props도 함께 전달한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.makeComponentByType("button", {
          customValue: 123,
        });
      });
      expect(createButton).toHaveBeenCalledWith(expect.any(String), {
        title: "기본 버튼",
        disabled: false,
        customValue: 123,
      });
    });

    it("defaultProps 원본을 createComponent에 직접 전달하지 않는다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.makeComponentByType("button");
      });
      const props = createButton.mock.calls[0][1];
      expect(props).not.toBe(buttonDefaultProps);
    });

    it("name을 trim해서 적용한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      let component: LayoutComponent | undefined;
      act(() => {
        component = result.current.makeComponentByType(
          "button",
          {},
          "  저장 버튼  ",
        );
      });
      expect(component?.name).toBe("저장 버튼");
    });

    it("name이 없으면 createComponent의 기본 name을 유지한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      let component: LayoutComponent | undefined;
      act(() => {
        component = result.current.makeComponentByType("button");
      });
      expect(component?.name).toBe("Button");
    });

    it("name이 공백뿐이면 기본 name을 유지한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      let component: LayoutComponent | undefined;
      act(() => {
        component = result.current.makeComponentByType("button", {}, "   ");
      });
      expect(component?.name).toBe("Button");
    });
  });

  describe("makeNewComponent", () => {
    it("현재 form 상태로 component를 만든다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.changeNewType("button");
      });
      act(() => {
        result.current.setNewProps({
          title: "확인",
          disabled: true,
        });
        result.current.setNewComponentName("  확인 버튼  ");
      });
      let component: LayoutComponent | undefined;
      act(() => {
        component = result.current.makeNewComponent();
      });
      expect(createButton).toHaveBeenCalledWith(expect.any(String), {
        title: "확인",
        disabled: true,
      });
      expect(component?.name).toBe("확인 버튼");
    });
  });

  describe("resetCreateForm", () => {
    it("form을 container 기본 상태로 초기화한다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.changeNewType("button");
        result.current.setNewComponentName("테스트");
        result.current.setNewProps({
          title: "변경됨",
        });
      });
      act(() => {
        result.current.resetCreateForm();
      });
      expect(result.current.newType).toBe("container");
      expect(result.current.newComponentName).toBe("");
      expect(result.current.newProps).toEqual(containerDefaultProps);
      expect(result.current.newProps).not.toBe(containerDefaultProps);
    });
  });

  describe("직접 setter", () => {
    it("setNewType으로 type을 직접 변경할 수 있다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.setNewType("button");
      });
      expect(result.current.newType).toBe("button");
    });

    it("setNewComponentName으로 name을 변경할 수 있다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.setNewComponentName("새 버튼");
      });
      expect(result.current.newComponentName).toBe("새 버튼");
    });

    it("setNewProps로 props를 변경할 수 있다", () => {
      const { result } = renderHook(() =>
        useCreateComponentForm(componentRegistry),
      );
      act(() => {
        result.current.setNewProps({
          direction: "column",
          gap: 20,
        });
      });
      expect(result.current.newProps).toEqual({
        direction: "column",
        gap: 20,
      });
    });
  });
});
