import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentRegistry } from "../registry/componentRegistry";
import CreateComponentModal from "./CreateComponentModal";

const mocks = vi.hoisted(() => ({
  isParentIdNull: false,
}));

const componentRegistry = {
  container: {
    label: "컨테이너",
    fields: {},
  },
  grid: {
    label: "그리드",
    fields: {},
  },
  flex: {
    label: "플렉스",
    fields: {},
  },
  form: {
    label: "폼",
    fields: {},
  },
  heading: {
    label: "제목",
    fields: {},
  },
  button: {
    label: "버튼",
    fields: {},
  },
} as unknown as ComponentRegistry;

vi.mock("../../../context/usehooks", () => ({
  useEditorConfig: () => ({
    components: componentRegistry,
  }),
  useLogin: () => ({
    isParentIdNull: mocks.isParentIdNull,
  }),
}));

vi.mock("./fields/RegistryFieldsCreateForm", () => ({
  default: ({
    type,
    value,
    onChange,
  }: {
    type: string;
    value: Record<string, unknown>;
    onChange: (value: Record<string, unknown>) => void;
  }) => (
    <div
      data-testid="registry-fields"
      data-type={type}
      data-value={JSON.stringify(value)}
    >
      <button
        type="button"
        onClick={() =>
          onChange({
            changed: true,
          })
        }
      >
        change-props
      </button>
    </div>
  ),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

beforeEach(() => {
  mocks.isParentIdNull = false;
});

const createProps = () => ({
  open: true,
  newType: "heading" as const,
  setNewType: vi.fn(),
  newComponentName: "새 제목",
  setNewComponentName: vi.fn(),
  newProps: {
    text: "제목",
    level: 2,
  },
  setNewProps: vi.fn(),
  onClose: vi.fn(),
  onCreate: vi.fn(),
});

describe("CreateComponentModal", () => {
  it("open이 false이면 렌더링하지 않는다", () => {
    const props = createProps();
    const { container } = render(
      <CreateComponentModal {...props} open={false} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("open이 true이면 모달을 렌더링한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    expect(screen.getByText("컴포넌트 추가")).toBeInTheDocument();
  });

  it("타입 select에 현재 newType을 표시한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    expect(screen.getByRole("combobox")).toHaveValue("heading");
  });

  it("부모가 root가 아니면 전체 컴포넌트 타입을 표시한다", () => {
    mocks.isParentIdNull = false;
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    expect(
      screen.getByRole("option", {
        name: "컨테이너",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "그리드",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "플렉스",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "폼",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "제목",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "버튼",
      }),
    ).toBeInTheDocument();
  });

  it("부모가 root이면 container 타입만 표시한다", () => {
    mocks.isParentIdNull = true;
    const props = {
      ...createProps(),
      newType: "container" as const,
    };
    render(<CreateComponentModal {...props} />);
    expect(
      screen.getByRole("option", {
        name: "컨테이너",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "그리드",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "플렉스",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", {
        name: "폼",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", {
        name: "제목",
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("option", {
        name: "버튼",
      }),
    ).not.toBeInTheDocument();
  });

  it("root에서는 4개의 container 타입만 표시한다", () => {
    mocks.isParentIdNull = true;
    const props = {
      ...createProps(),
      newType: "container" as const,
    };
    render(<CreateComponentModal {...props} />);
    expect(screen.getAllByRole("option")).toHaveLength(4);
  });

  it("타입을 변경하면 setNewType을 호출한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: {
        value: "button",
      },
    });
    expect(props.setNewType).toHaveBeenCalledTimes(1);
    expect(props.setNewType).toHaveBeenCalledWith("button");
  });

  it("컴포넌트명을 input에 표시한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    expect(screen.getByDisplayValue("새 제목")).toBeInTheDocument();
  });

  it("컴포넌트명 input은 text 타입이다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    expect(screen.getByDisplayValue("새 제목")).toHaveAttribute("type", "text");
  });

  it("컴포넌트명을 변경하면 setNewComponentName을 호출한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    fireEvent.change(screen.getByDisplayValue("새 제목"), {
      target: {
        value: "변경된 제목",
      },
    });
    expect(props.setNewComponentName).toHaveBeenCalledTimes(1);
    expect(props.setNewComponentName).toHaveBeenCalledWith("변경된 제목");
  });

  it("RegistryFieldsCreateForm에 newType을 전달한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    expect(screen.getByTestId("registry-fields")).toHaveAttribute(
      "data-type",
      "heading",
    );
  });

  it("RegistryFieldsCreateForm에 newProps를 전달한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    expect(screen.getByTestId("registry-fields")).toHaveAttribute(
      "data-value",
      JSON.stringify({
        text: "제목",
        level: 2,
      }),
    );
  });

  it("RegistryFieldsCreateForm 변경 시 setNewProps를 호출한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "change-props",
      }),
    );
    expect(props.setNewProps).toHaveBeenCalledTimes(1);
    expect(props.setNewProps).toHaveBeenCalledWith({
      changed: true,
    });
  });

  it("취소 버튼을 누르면 onClose를 호출한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "취소",
      }),
    );
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("새로 만들기 버튼을 누르면 onCreate를 호출한다", () => {
    const props = createProps();
    render(<CreateComponentModal {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "새로 만들기",
      }),
    );
    expect(props.onCreate).toHaveBeenCalledTimes(1);
  });

  it("헤더 닫기 버튼을 누르면 onClose를 호출한다", () => {
    const props = createProps();
    const { container } = render(<CreateComponentModal {...props} />);
    const closeButton = container.querySelector(".btn-close");
    expect(closeButton).not.toBeNull();
    fireEvent.click(closeButton!);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("backdrop을 누르면 onClose를 호출한다", () => {
    const props = createProps();
    const { container } = render(<CreateComponentModal {...props} />);
    const backdrop = container.querySelector(".modal-backdrop");
    expect(backdrop).not.toBeNull();
    fireEvent.click(backdrop!);
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it("modal과 backdrop의 z-index를 설정한다", () => {
    const props = createProps();
    const { container } = render(<CreateComponentModal {...props} />);
    const modal = container.querySelector(".modal");
    const backdrop = container.querySelector(".modal-backdrop");
    expect(modal).toHaveStyle({
      display: "block",
      zIndex: "1055",
    });
    expect(backdrop).toHaveStyle({
      zIndex: "1050",
    });
  });
});
