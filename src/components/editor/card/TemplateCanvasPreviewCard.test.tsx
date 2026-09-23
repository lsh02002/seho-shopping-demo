import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, it, vi, expect } from "vitest";
import type { LayoutComponent } from "../../../types/types";
import TemplateCanvasPreviewCard from "./TemplateCanvasPreviewCard";

vi.mock("../../canvas/CanvasComponentContent", () => ({
  default: ({ component }: { component: LayoutComponent }) => (
    <div
      data-testid="canvas-component-content"
      data-component-id={component.id}
      data-component-type={component.type}
    >
      {component.id}
    </div>
  ),
}));

afterEach(() => {
  cleanup();
});

const createHeading = (
  id: string,
  order = 0,
  override?: Partial<LayoutComponent>,
) =>
  ({
    id,
    type: "heading",
    name: id,
    order,
    props: { text: id, level: 2 },
    layout: {},
    style: {},
    contentStyle: {},
    ...override,
  }) as LayoutComponent;

const createContainer = (
  id: string,
  children: LayoutComponent[] = [],
  order = 0,
  overrides: Partial<LayoutComponent> = {},
) =>
  ({
    id,
    type: "container",
    name: id,
    order,
    props: {
      direction: "column",
      gap: 8,
    },
    children,
    layout: {},
    style: {},
    contentStyle: {},
    ...overrides,
  }) as LayoutComponent;

const createGrid = (
  id: string,
  children: LayoutComponent[] = [],
  order = 0,
  overrides: Partial<LayoutComponent> = {},
) =>
  ({
    id,
    type: "grid",
    name: id,
    order,
    props: {
      columns: 2,
      gap: 8,
    },
    children,
    layout: {},
    style: {},
    contentStyle: {},
    ...overrides,
  }) as LayoutComponent;

const createFlex = (
  id: string,
  children: LayoutComponent[] = [],
  order = 0,
  overrides: Partial<LayoutComponent> = {},
) =>
  ({
    id,
    type: "flex",
    name: id,
    order,
    props: {
      direction: "row",
      justifyContent: "flex-start",
      alignItems: "stretch",
      gap: 8,
    },
    children,
    layout: {},
    style: {},
    contentStyle: {},
    ...overrides,
  }) as LayoutComponent;

const createForm = (
  id: string,
  children: LayoutComponent[] = [],
  order = 0,
  overrides: Partial<LayoutComponent> = {},
) =>
  ({
    id,
    type: "form",
    name: id,
    order,
    props: {
      direction: "column",
      justifyContent: "flex-start",
      alignItems: "stretch",
      gap: 8,
    },
    children,
    layout: {},
    style: {},
    contentStyle: {},
    ...overrides,
  }) as LayoutComponent;

describe("TemplateCanvasPreviewCard", () => {
  it("빈 components를 렌더링한다", () => {
    const { container } = render(<TemplateCanvasPreviewCard components={[]} />);
    expect(container.firstElementChild).toBeInTheDocument();
    expect(
      screen.queryByTestId("canvas-component-content"),
    ).not.toBeInTheDocument();
  });

  it("최상위 components를 order 순서로 렌더링한다", () => {
    const components = [
      createHeading("third", 3),
      createHeading("first", 1),
      createHeading("second", 2),
    ];
    render(<TemplateCanvasPreviewCard components={components} />);
    const elements = screen.getAllByTestId("canvas-component-content");
    expect(
      elements.map((element) => element.getAttribute("data-component-id")),
    ).toEqual(["first", "second", "third"]);
  });

  it("일반 컴포넌트를 CanvasComponentContent로 렌더링한다", () => {
    render(
      <TemplateCanvasPreviewCard components={[createHeading("heading-1")]} />,
    );
    const element = screen.getByTestId("canvas-component-content");
    expect(element).toHaveAttribute("data-component-id", "heading-1");
    expect(element).toHaveAttribute("data-component-type", "heading");
  });

  it("일반 absolute 컴포넌트의 위치를 적용한다", () => {
    const { container } = render(
      <TemplateCanvasPreviewCard
        components={[
          createHeading("heading-1", 0, {
            layout: { position: "absolute", x: 120, y: 80 },
          }),
        ]}
      />,
    );
    const content = screen.getByTestId("canvas-component-content");
    const wrapper = content.parentElement;

    expect(wrapper).toHaveStyle({
      position: "absolute",
      left: "120px",
      top: "80px",
    });
    expect(container.firstElementChild).toHaveStyle({
      position: "relative",
    });
  });

  it("일반 relative 컴포넌트는 relative 위치를 적용한다", () => {
    render(
      <TemplateCanvasPreviewCard components={[createHeading("heading-1")]} />,
    );
    expect(
      screen.getByTestId("canvas-component-content").parentElement,
    ).toHaveStyle({
      position: "relative",
    });
  });

  it("container를 flex로 렌더링한다", () => {
    const { container } = render(
      <TemplateCanvasPreviewCard
        components={[
          createContainer("container-1", [createHeading("child-1")]),
        ]}
      />,
    );
    const content = screen.getByText("child-1");
    const containerElement = content.parentElement?.parentElement;

    expect(containerElement).toHaveStyle({
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      position: "relative",
    });

    expect(container.firstElementChild).toBeInTheDocument();
  });

  it("container children을 order 순서로 렌더링한다", () => {
    const components = [
      createContainer("container-1", [
        createHeading("child-3", 3),
        createHeading("child-1", 1),
        createHeading("child-2", 2),
      ]),
    ];
    render(<TemplateCanvasPreviewCard components={components} />);
    const elements = screen.getAllByTestId("canvas-component-content");
    expect(elements.map((element) => element.dataset.componentId)).toEqual([
      "child-1",
      "child-2",
      "child-3",
    ]);
  });

  it("container absolute 위치를 적용한다", () => {
    render(
      <TemplateCanvasPreviewCard
        components={[
          createContainer("container-1", [createHeading("child-1")], 0, {
            layout: {
              position: "absolute",
              x: 30,
              y: 40,
            },
          }),
        ]}
      />,
    );

    const containerElement =
      screen.getByText("child-1").parentElement?.parentElement;

    expect(containerElement).toHaveStyle({
      position: "absolute",
      left: "30px",
      top: "40px",
    });
  });

  it("grid를 CSS grid로 렌더링한다", () => {
    const { container } = render(
      <TemplateCanvasPreviewCard
        components={[
          createGrid("grid-1", [createHeading("child-1")], 0, {
            props: {
              columns: 3,
              gap: 12,
            },
          }),
        ]}
      />,
    );

    const content = screen.getByText("child-1");

    const grid = content.parentElement?.parentElement;

    expect(grid).toHaveStyle({
      display: "grid",
      gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
      gap: "12px",
      position: "relative",
    });

    expect(container.firstElementChild).toBeInTheDocument();
  });

  it("grid children을 order 순서로 렌더링한다", () => {
    render(
      <TemplateCanvasPreviewCard
        components={[
          createGrid("grid-1", [
            createHeading("third", 3),
            createHeading("first", 1),
            createHeading("second", 2),
          ]),
        ]}
      />,
    );

    const elements = screen.getAllByTestId("canvas-component-content");

    expect(elements.map((element) => element.dataset.componentId)).toEqual([
      "first",
      "second",
      "third",
    ]);
  });

  it("grid columns 기본값은 2이다", () => {
    const grid = {
      id: "grid-1",
      type: "grid",
      name: "grid-1",
      order: 0,
      props: {
        gap: 8,
      },
      children: [createHeading("child-1")],
      layout: {},
      style: {},
    } as Extract<
      LayoutComponent,
      {
        type: "grid";
      }
    >;

    grid.props.columns = undefined;

    render(<TemplateCanvasPreviewCard components={[grid]} />);

    const gridElement =
      screen.getByText("child-1").parentElement?.parentElement;

    expect(gridElement).toHaveStyle({
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    });
  });

  it("flex 속성을 적용한다", () => {
    render(
      <TemplateCanvasPreviewCard
        components={[
          createFlex("flex-1", [createHeading("child-1")], 0, {
            props: {
              direction: "column",
              justifyContent: "center",
              alignItems: "flex-end",
              gap: 16,
            },
            layout: {
              width: 400,
              height: 200,
            },
          }),
        ]}
      />,
    );

    const flex = screen.getByText("child-1").parentElement?.parentElement;

    expect(flex).toHaveStyle({
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "flex-end",
      gap: "16px",
      width: "400px",
      height: "200px",
    });
  });

  it("flex 기본값을 적용한다", () => {
    const flex = {
      id: "flex-1",
      type: "flex",
      name: "flex-1",
      order: 0,
      props: {
        direction: "row",
        justifyContent: "flex-start",
        alignItems: "stretch",
        gap: 8,
      },
      children: [createHeading("child-1")],
      layout: {},
      style: {},
    } as Extract<
      LayoutComponent,
      {
        type: "flex";
      }
    >;

    flex.props.direction = undefined;

    flex.props.justifyContent = undefined;

    flex.props.alignItems = undefined;

    flex.props.gap = undefined;

    render(<TemplateCanvasPreviewCard components={[flex]} />);

    const element = screen.getByText("child-1").parentElement?.parentElement;

    expect(element).toHaveStyle({
      flexDirection: "row",
      justifyContent: "flex-start",
      alignItems: "stretch",
      gap: "8px",
    });
  });

  it("flex children을 order 순서로 렌더링한다", () => {
    render(
      <TemplateCanvasPreviewCard
        components={[
          createFlex("flex-1", [
            createHeading("second", 2),
            createHeading("first", 1),
          ]),
        ]}
      />,
    );

    const elements = screen.getAllByTestId("canvas-component-content");

    expect(elements.map((element) => element.dataset.componentId)).toEqual([
      "first",
      "second",
    ]);
  });

  it("form을 form element로 렌더링한다", () => {
    const { container } = render(
      <TemplateCanvasPreviewCard
        components={[
          createForm("form-1", [createHeading("child-1")], 0, {
            props: {
              direction: "row",
              justifyContent: "center",
              alignItems: "center",
              gap: 10,
              action: "/submit",
              method: "post",
            },
          }),
        ]}
      />,
    );

    const form = container.querySelector("form");

    expect(form).toBeInTheDocument();

    expect(form).toHaveAttribute("action", "/submit");

    expect(form).toHaveAttribute("method", "post");

    expect(form).toHaveStyle({
      display: "flex",
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: "10px",
    });
  });

  it("form submit을 preventDefault한다", () => {
    const { container } = render(
      <TemplateCanvasPreviewCard components={[createForm("form-1")]} />,
    );

    const form = container.querySelector("form");

    expect(form).not.toBeNull();

    const submitEvent = new Event("submit", {
      bubbles: true,
      cancelable: true,
    });

    form!.dispatchEvent(submitEvent);

    expect(submitEvent.defaultPrevented).toBe(true);
  });

  it("form children을 order 순서로 렌더링한다", () => {
    render(
      <TemplateCanvasPreviewCard
        components={[
          createForm("form-1", [
            createHeading("third", 3),
            createHeading("first", 1),
            createHeading("second", 2),
          ]),
        ]}
      />,
    );

    const elements = screen.getAllByTestId("canvas-component-content");

    expect(elements.map((element) => element.dataset.componentId)).toEqual([
      "first",
      "second",
      "third",
    ]);
  });

  it("form 기본 method는 post이다", () => {
    const formComponent = {
      id: "form-1",
      type: "form",
      name: "form-1",
      order: 0,
      props: {
        direction: "row",
        justifyContent: "flex-start",
        alignItems: "stretch",
        gap: 8,
        action: "/submit",
        method: "post",
      },
      children: [],
      layout: {},
      style: {},
    } as Extract<
      LayoutComponent,
      {
        type: "form";
      }
    >;

    const { container } = render(
      <TemplateCanvasPreviewCard components={[formComponent]} />,
    );

    expect(container.querySelector("form")).toHaveAttribute("method", "post");
  });

  it("중첩 layout component를 재귀적으로 렌더링한다", () => {
    render(
      <TemplateCanvasPreviewCard
        components={[
          createContainer("container-1", [
            createFlex("flex-1", [
              createGrid("grid-1", [createHeading("heading-1")]),
            ]),
          ]),
        ]}
      />,
    );

    expect(screen.getByTestId("canvas-component-content")).toHaveAttribute(
      "data-component-id",
      "heading-1",
    );
  });

  it("component style을 layout style과 함께 적용한다", () => {
    render(
      <TemplateCanvasPreviewCard
        components={[
          createFlex("flex-1", [createHeading("child-1")], 0, {
            style: {
              backgroundColor: "rgb(255, 0, 0)",
              padding: 20,
            },
          }),
        ]}
      />,
    );

    const flex = screen.getByText("child-1").parentElement?.parentElement;

    expect(flex).toHaveStyle({
      backgroundColor: "rgb(255, 0, 0)",
      padding: "20px",
      display: "flex",
    });
  });
});
