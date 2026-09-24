import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import RegistryFieldsCreateForm from "./RegistryFieldsCreateForm";
import type { ComponentRegistry } from "../../registry/componentRegistry";

vi.mock("../../edit/fields/EditFieldFields", () => ({
  default: ({
    name,
    field,
    value,
    onChange,
  }: {
    name: string;
    field: unknown;
    value: unknown;
    onChange: (value: unknown) => void;
  }) => (
    <div
      data-testid={`field-${name}`}
      data-field={JSON.stringify(field)}
      data-value={String(value ?? "")}
    >
      <span>{name}</span>

      <button type="button" onClick={() => onChange(`changed-${name}`)}>
        change-{name}
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const createRegistry = () =>
  ({
    heading: {
      fields: {
        text: {
          type: "text",
          label: "제목",
        },
        level: {
          type: "number",
          label: "Heading Level",
        },
      },
    },
  }) as unknown as ComponentRegistry;

describe("RegistryFieldsCreateForm", () => {
  it("registry의 field를 모두 렌더링한다", () => {
    const componentRegistry = createRegistry();

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{
          text: "테스트 제목",
          level: 2,
        }}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("field-text")).toBeInTheDocument();

    expect(screen.getByTestId("field-level")).toBeInTheDocument();
  });

  it("field name을 EditFieldFields에 전달한다", () => {
    const componentRegistry = createRegistry();

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{
          text: "제목",
          level: 2,
        }}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("field-text")).toHaveTextContent("text");

    expect(screen.getByTestId("field-level")).toHaveTextContent("level");
  });

  it("현재 field value를 EditFieldFields에 전달한다", () => {
    const componentRegistry = createRegistry();

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{
          text: "현재 제목",
          level: 4,
        }}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("field-text")).toHaveAttribute(
      "data-value",
      "현재 제목",
    );

    expect(screen.getByTestId("field-level")).toHaveAttribute(
      "data-value",
      "4",
    );
  });

  it("field 정의를 EditFieldFields에 전달한다", () => {
    const componentRegistry = createRegistry();

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{}}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("field-text")).toHaveAttribute(
      "data-field",
      JSON.stringify({
        type: "text",
        label: "제목",
      }),
    );
  });

  it("value에 field 값이 없으면 undefined를 전달한다", () => {
    const componentRegistry = createRegistry();

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{}}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("field-text")).toHaveAttribute("data-value", "");

    expect(screen.getByTestId("field-level")).toHaveAttribute("data-value", "");
  });

  it("field 값을 변경하면 해당 값만 변경해서 onChange를 호출한다", () => {
    const componentRegistry = createRegistry();

    const onChange = vi.fn();

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{
          text: "기존 제목",
          level: 3,
        }}
        onChange={onChange}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "change-text",
      }),
    );

    expect(onChange).toHaveBeenCalledTimes(1);

    expect(onChange).toHaveBeenCalledWith({
      text: "changed-text",
      level: 3,
    });
  });

  it("다른 field 값은 유지한다", () => {
    const componentRegistry = createRegistry();

    const onChange = vi.fn();

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{
          text: "기존 제목",
          level: 2,
          custom: "유지할 값",
        }}
        onChange={onChange}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "change-level",
      }),
    );

    expect(onChange).toHaveBeenCalledWith({
      text: "기존 제목",
      level: "changed-level",
      custom: "유지할 값",
    });
  });

  it("field가 falsy이면 렌더링하지 않는다", () => {
    const componentRegistry = {
      heading: {
        fields: {
          text: {
            type: "text",
            label: "제목",
          },
          hidden: null,
        },
      },
    } as unknown as ComponentRegistry;

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{
          text: "제목",
        }}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("field-text")).toBeInTheDocument();

    expect(screen.queryByTestId("field-hidden")).not.toBeInTheDocument();
  });

  it("fields가 비어있으면 아무 field도 렌더링하지 않는다", () => {
    const componentRegistry = {
      heading: {
        fields: {},
      },
    } as unknown as ComponentRegistry;

    const { container } = render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{}}
        onChange={vi.fn()}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("선택한 type의 definition만 사용한다", () => {
    const componentRegistry = {
      heading: {
        fields: {
          text: {
            type: "text",
          },
        },
      },

      button: {
        fields: {
          title: {
            type: "text",
          },
        },
      },
    } as unknown as ComponentRegistry;

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="button"
        value={{
          title: "버튼",
        }}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("field-title")).toBeInTheDocument();

    expect(screen.queryByTestId("field-text")).not.toBeInTheDocument();
  });

  it("여러 field를 각각 변경할 수 있다", () => {
    const componentRegistry = createRegistry();

    const onChange = vi.fn();

    render(
      <RegistryFieldsCreateForm
        componentRegistry={componentRegistry}
        type="heading"
        value={{
          text: "제목",
          level: 2,
        }}
        onChange={onChange}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "change-text",
      }),
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "change-level",
      }),
    );

    expect(onChange).toHaveBeenNthCalledWith(1, {
      text: "changed-text",
      level: 2,
    });

    expect(onChange).toHaveBeenNthCalledWith(2, {
      text: "제목",
      level: "changed-level",
    });
  });
});
