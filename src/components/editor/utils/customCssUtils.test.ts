import { describe, expect, it } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import {
  buildComponentCustomCss,
  collectComponentCustomCss,
} from "./customCssUtils";

const createComponent = (id: string, customCss?: string): LayoutComponent =>
  ({
    id,
    type: "button",
    name: id,
    order: 0,
    props: {},
    customCss,
  }) as LayoutComponent;

const createContainer = (
  id: string,
  children: LayoutComponent[] = [],
  customCss?: string,
): LayoutComponent =>
  ({
    id,
    type: "container",
    name: id,
    order: 0,
    props: {},
    customCss,
    children,
  }) as LayoutComponent;

describe("buildComponentCustomCss", () => {
  it("customCss가 없으면 빈 문자열을 반환한다", () => {
    const component = createComponent("button-1");
    expect(buildComponentCustomCss(component)).toBe("");
  });

  it("customCss가 빈 문자열이면 빈 문자열을 반환한다", () => {
    const component = createComponent("button-1", "");
    expect(buildComponentCustomCss(component)).toBe("");
  });

  it("customCss가 공백뿐이면 빈 문자열을 반환한다", () => {
    const component = createComponent("button-1", "   \n\t   ");
    expect(buildComponentCustomCss(component)).toBe("");
  });

  it("customCss 앞뒤 공백을 제거한다", () => {
    const component = createComponent("button-1", "   color: red;   ");
    expect(buildComponentCustomCss(component)).toBe("color: red;");
  });

  it("&를 component selector로 변경한다", () => {
    const component = createComponent("button-1", "& { color: red; }");
    expect(buildComponentCustomCss(component)).toBe(
      '[data-component-id="button-1"] { color: red; }',
    );
  });

  it("모든 &를 component selector로 변경한다", () => {
    const component = createComponent(
      "button-1",
      `
          & {
            color: red;
          }
          &:hover {
            color: blue;
          }
          & .icon {
            opacity: 0.5;
          }
        `,
    );
    const result = buildComponentCustomCss(component);
    expect(result).toContain('[data-component-id="button-1"] {');
    expect(result).toContain('[data-component-id="button-1"]:hover {');
    expect(result).toContain('[data-component-id="button-1"] .icon {');
    expect(result).not.toContain("&");
  });

  it("&가 없으면 CSS 내용을 그대로 반환한다", () => {
    const component = createComponent("button-1", ".test { color: red; }");
    expect(buildComponentCustomCss(component)).toBe(".test { color: red; }");
  });

  it("component id를 selector에 사용한다", () => {
    const component = createComponent(
      "custom-id",
      "&:focus { outline: none; }",
    );
    expect(buildComponentCustomCss(component)).toBe(
      '[data-component-id="custom-id"]:focus { outline: none; }',
    );
  });
});

describe("collectComponentCustomCss", () => {
  it("빈 배열이면 빈 문자열을 반환한다", () => {
    expect(collectComponentCustomCss([])).toBe("");
  });

  it("component의 customCss를 수집한다", () => {
    const component = createComponent("button-1", "& { color: red; }");
    expect(collectComponentCustomCss([component])).toBe(
      '[data-component-id="button-1"] { color: red; }',
    );
  });

  it("customCss가 없는 component는 제외한다", () => {
    const first = createComponent("first");
    const second = createComponent("second", "& { color: blue; }");
    expect(collectComponentCustomCss([first, second])).toBe(
      '[data-component-id="second"] { color: blue; }',
    );
  });

  it("여러 component의 CSS를 빈 줄로 구분한다", () => {
    const first = createComponent("first", "& { color: red; }");
    const second = createComponent("second", "& { color: blue; }");
    expect(collectComponentCustomCss([first, second])).toBe(
      [
        '[data-component-id="first"] { color: red; }',
        '[data-component-id="second"] { color: blue; }',
      ].join("\n\n"),
    );
  });

  it("container 자신의 customCss를 수집한다", () => {
    const container = createContainer(
      "container-1",
      [],
      "& { display: flex; }",
    );
    expect(collectComponentCustomCss([container])).toBe(
      '[data-component-id="container-1"] { display: flex; }',
    );
  });

  it("container child의 customCss를 재귀적으로 수집한다", () => {
    const child = createComponent("button-1", "& { color: red; }");
    const container = createContainer("container-1", [child]);
    expect(collectComponentCustomCss([container])).toBe(
      '[data-component-id="button-1"] { color: red; }',
    );
  });

  it("container 자신의 CSS를 child CSS보다 먼저 수집한다", () => {
    const child = createComponent("button-1", "& { color: red; }");
    const container = createContainer(
      "container-1",
      [child],
      "& { display: flex; }",
    );
    expect(collectComponentCustomCss([container])).toBe(
      [
        '[data-component-id="container-1"] { display: flex; }',
        '[data-component-id="button-1"] { color: red; }',
      ].join("\n\n"),
    );
  });

  it("깊게 중첩된 component의 CSS도 수집한다", () => {
    const target = createComponent("target", "& { color: red; }");
    const inner = createContainer("inner", [target], "& { padding: 10px; }");
    const outer = createContainer("outer", [inner], "& { display: flex; }");
    expect(collectComponentCustomCss([outer])).toBe(
      [
        '[data-component-id="outer"] { display: flex; }',
        '[data-component-id="inner"] { padding: 10px; }',
        '[data-component-id="target"] { color: red; }',
      ].join("\n\n"),
    );
  });

  it("중첩 구조에서도 customCss가 없는 component는 제외한다", () => {
    const first = createComponent("first");
    const second = createComponent("second", "& { color: blue; }");
    const container = createContainer("container", [first, second]);
    expect(collectComponentCustomCss([container])).toBe(
      '[data-component-id="second"] { color: blue; }',
    );
  });

  it("root와 child의 기존 순서를 유지한다", () => {
    const first = createComponent("first", "& { color: red; }");
    const child = createComponent("child", "& { color: green; }");
    const container = createContainer(
      "container",
      [child],
      "& { display: flex; }",
    );
    const last = createComponent("last", "& { color: blue; }");
    expect(collectComponentCustomCss([first, container, last])).toBe(
      [
        '[data-component-id="first"] { color: red; }',
        '[data-component-id="container"] { display: flex; }',
        '[data-component-id="child"] { color: green; }',
        '[data-component-id="last"] { color: blue; }',
      ].join("\n\n"),
    );
  });

  it("공백뿐인 customCss는 결과에서 제외한다", () => {
    const first = createComponent("first", "   ");
    const second = createComponent("second", "& { color: blue; }");
    expect(collectComponentCustomCss([first, second])).toBe(
      '[data-component-id="second"] { color: blue; }',
    );
  });
});
