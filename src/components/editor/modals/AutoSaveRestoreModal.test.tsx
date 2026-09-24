import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AutoSaveData } from "../../../types/types";
import AutoSaveRestoreModal from "./AutoSaveRestoreModal";

const createData = (overrides: Partial<AutoSaveData> = {}): AutoSaveData =>
  ({
    savedAt: "2026-09-25T01:30:00.000Z",
    components: [],
    projectCustomCss: "",
    ...overrides,
  }) as AutoSaveData;

const createProps = (
  overrides: Partial<React.ComponentProps<typeof AutoSaveRestoreModal>> = {},
) => ({
  data: createData(),
  onRestore: vi.fn(),
  onDiscard: vi.fn(),
  ...overrides,
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("AutoSaveRestoreModal", () => {
  it("data가 null이면 렌더링하지 않는다", () => {
    const { container } = render(
      <AutoSaveRestoreModal
        {...createProps({
          data: null,
        })}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it("자동 저장 데이터가 있으면 modal을 표시한다", () => {
    render(<AutoSaveRestoreModal {...createProps()} />);
    expect(screen.getByText("자동 저장본 복구")).toBeInTheDocument();
    expect(
      screen.getByText("이전 작업의 자동 저장본이 있습니다."),
    ).toBeInTheDocument();
  });

  it("저장 시간을 표시한다", () => {
    const data = createData({
      savedAt: "2026-09-25T01:30:00.000Z",
    });
    render(
      <AutoSaveRestoreModal
        {...createProps({
          data,
        })}
      />,
    );
    const expected = new Date(data.savedAt).toLocaleString();
    expect(screen.getByText(`저장 시간: ${expected}`)).toBeInTheDocument();
  });

  it("복구 버튼을 표시한다", () => {
    render(<AutoSaveRestoreModal {...createProps()} />);
    expect(
      screen.getByRole("button", {
        name: "복구",
      }),
    ).toBeInTheDocument();
  });

  it("버리기 버튼을 표시한다", () => {
    render(<AutoSaveRestoreModal {...createProps()} />);
    expect(
      screen.getByRole("button", {
        name: "버리기",
      }),
    ).toBeInTheDocument();
  });

  it("복구 버튼을 클릭하면 onRestore를 호출한다", () => {
    const props = createProps();
    render(<AutoSaveRestoreModal {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "복구",
      }),
    );
    expect(props.onRestore).toHaveBeenCalledTimes(1);
    expect(props.onDiscard).not.toHaveBeenCalled();
  });

  it("버리기 버튼을 클릭하면 onDiscard를 호출한다", () => {
    const props = createProps();
    render(<AutoSaveRestoreModal {...props} />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "버리기",
      }),
    );
    expect(props.onDiscard).toHaveBeenCalledTimes(1);
    expect(props.onRestore).not.toHaveBeenCalled();
  });

  it("modal과 backdrop을 렌더링한다", () => {
    const { container } = render(<AutoSaveRestoreModal {...createProps()} />);
    const modal = container.querySelector(".modal.fade.show");
    const backdrop = container.querySelector(".modal-backdrop.fade.show");
    expect(modal).toBeInTheDocument();
    expect(backdrop).toBeInTheDocument();
  });

  it("modal과 backdrop에 zIndex를 적용한다", () => {
    const { container } = render(<AutoSaveRestoreModal {...createProps()} />);
    const modal = container.querySelector(".modal.fade.show");
    const backdrop = container.querySelector(".modal-backdrop.fade.show");
    expect(modal).toHaveStyle({
      display: "block",
      zIndex: "1060",
    });
    expect(backdrop).toHaveStyle({
      zIndex: "1055",
    });
  });
});
