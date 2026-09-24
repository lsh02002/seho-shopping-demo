import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BuilderConsoleMessage } from "../utils/builderConsole";
import BuilderConsolePanel from "./BuilderConsolePanel";

const mocks = vi.hoisted(() => ({
  connectBuilderConsole: vi.fn(),
  clear: vi.fn(),
  unsubscribe: vi.fn(),
  subscriber: null as ((messages: BuilderConsoleMessage[]) => void) | null,
}));

vi.mock("../utils/builderConsole", () => ({
  connectBuilderConsole: mocks.connectBuilderConsole,
  builderConsole: {
    subscribe: vi.fn(
      (callback: (messages: BuilderConsoleMessage[]) => void) => {
        mocks.subscriber = callback;
        return mocks.unsubscribe;
      },
    ),
    clear: mocks.clear,
  },
}));

const createMessage = (
  overrides: Partial<BuilderConsoleMessage> = {},
): BuilderConsoleMessage => ({
  id: "message-1",
  type: "log",
  message: "hello",
  createdAt: new Date("2026-09-24T09:00:00.000Z").getTime(),
  ...overrides,
});

const emitMessages = (messages: BuilderConsoleMessage[]) => {
  act(() => {
    mocks.subscriber?.(messages);
  });
};
beforeEach(() => {
  mocks.subscriber = null;
  mocks.connectBuilderConsole.mockClear();
  mocks.clear.mockClear();
  mocks.unsubscribe.mockClear();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("BuilderConsolePanel", () => {
  it("렌더링 시 builder console을 연결한다", () => {
    render(<BuilderConsolePanel />);
    expect(mocks.connectBuilderConsole).toHaveBeenCalledTimes(1);
  });

  it("렌더링 시 builder console을 subscribe한다", () => {
    render(<BuilderConsolePanel />);
    expect(mocks.subscriber).not.toBeNull();
  });

  it("초기 상태에서 콘솔이 열려 있다", () => {
    render(<BuilderConsolePanel />);
    expect(screen.getByText("No messages")).toBeInTheDocument();
  });

  it("초기 상태에서 높이가 150px이다", () => {
    const { container } = render(<BuilderConsolePanel />);
    const panel = container.firstElementChild as HTMLElement;
    expect(panel.style.height).toBe("150px");
  });

  it("메시지가 없으면 No messages를 표시한다", () => {
    render(<BuilderConsolePanel />);
    expect(screen.getByText("No messages")).toBeInTheDocument();
  });

  it("메시지를 렌더링한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        message: "테스트 메시지",
      }),
    ]);
    expect(screen.getByText("테스트 메시지")).toBeInTheDocument();
    expect(screen.queryByText("No messages")).not.toBeInTheDocument();
  });

  it("여러 메시지를 모두 렌더링한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        id: "message-1",
        message: "첫 번째",
      }),
      createMessage({
        id: "message-2",
        message: "두 번째",
      }),
      createMessage({
        id: "message-3",
        message: "세 번째",
      }),
    ]);
    expect(screen.getByText("첫 번째")).toBeInTheDocument();
    expect(screen.getByText("두 번째")).toBeInTheDocument();
    expect(screen.getByText("세 번째")).toBeInTheDocument();
  });

  it("error 개수를 표시한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        id: "error-1",
        type: "error",
      }),
      createMessage({
        id: "error-2",
        type: "error",
      }),
      createMessage({
        id: "log-1",
        type: "log",
      }),
    ]);
    expect(screen.getByText("2 errors")).toBeInTheDocument();
  });

  it("error가 없으면 error 개수를 표시하지 않는다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        type: "log",
      }),
    ]);
    expect(screen.queryByText(/errors$/)).not.toBeInTheDocument();
  });

  it("warning 개수를 표시한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        id: "warn-1",
        type: "warn",
      }),
      createMessage({
        id: "warn-2",
        type: "warn",
      }),
      createMessage({
        id: "warn-3",
        type: "warn",
      }),
    ]);
    expect(screen.getByText("3 warnings")).toBeInTheDocument();
  });

  it("warning이 없으면 warning 개수를 표시하지 않는다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        type: "log",
      }),
    ]);
    expect(screen.queryByText(/warnings$/)).not.toBeInTheDocument();
  });

  it("error와 warning 개수를 각각 계산한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        id: "error-1",
        type: "error",
      }),
      createMessage({
        id: "warn-1",
        type: "warn",
      }),
      createMessage({
        id: "warn-2",
        type: "warn",
      }),
      createMessage({
        id: "log-1",
        type: "log",
      }),
    ]);
    expect(screen.getByText("1 errors")).toBeInTheDocument();
    expect(screen.getByText("2 warnings")).toBeInTheDocument();
  });

  it("error 메시지는 red 색상을 적용한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        type: "error",
        message: "error message",
      }),
    ]);
    const message = screen.getByText("error message");
    const row = message.parentElement;
    expect(row?.style.color).toBe("red");
  });

  it("warn 메시지는 orange 색상을 적용한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        type: "warn",
        message: "warn message",
      }),
    ]);
    const message = screen.getByText("warn message");
    const row = message.parentElement;
    expect(row?.style.color).toBe("orange");
  });

  it("일반 메시지는 black 색상을 적용한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        type: "log",
        message: "log message",
      }),
    ]);
    const message = screen.getByText("log message");
    const row = message.parentElement;
    expect(row?.style.color).toBe("black");
  });

  it("메시지 시간을 렌더링한다", () => {
    const createdAt = new Date("2026-09-24T09:00:00.000Z").getTime();
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        createdAt,
      }),
    ]);
    const expected = new Date(createdAt).toLocaleTimeString();
    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it("JsAction Console 버튼을 클릭하면 콘솔을 닫는다", () => {
    render(<BuilderConsolePanel />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "JsAction Console",
      }),
    );
    expect(screen.queryByText("No messages")).not.toBeInTheDocument();
  });

  it("닫힌 상태에서는 높이가 70px이다", () => {
    const { container } = render(<BuilderConsolePanel />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "JsAction Console",
      }),
    );
    const panel = container.firstElementChild as HTMLElement;
    expect(panel.style.height).toBe("70px");
  });

  it("닫힌 상태에서 다시 클릭하면 콘솔을 연다", () => {
    render(<BuilderConsolePanel />);
    const button = screen.getByRole("button", {
      name: "JsAction Console",
    });
    fireEvent.click(button);
    expect(screen.queryByText("No messages")).not.toBeInTheDocument();
    fireEvent.click(button);
    expect(screen.getByText("No messages")).toBeInTheDocument();
  });

  it("닫혀도 error 개수는 표시한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        type: "error",
      }),
    ]);
    fireEvent.click(
      screen.getByRole("button", {
        name: "JsAction Console",
      }),
    );
    expect(screen.getByText("1 errors")).toBeInTheDocument();
  });

  it("닫혀도 warning 개수는 표시한다", () => {
    render(<BuilderConsolePanel />);
    emitMessages([
      createMessage({
        type: "warn",
      }),
    ]);
    fireEvent.click(
      screen.getByRole("button", {
        name: "JsAction Console",
      }),
    );
    expect(screen.getByText("1 warnings")).toBeInTheDocument();
  });

  it("Clear 버튼을 클릭하면 builderConsole.clear를 호출한다", () => {
    render(<BuilderConsolePanel />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Clear",
      }),
    );
    expect(mocks.clear).toHaveBeenCalledTimes(1);
  });

  it("메시지가 변경되면 아래로 자동 스크롤한다", () => {
    const { container } = render(<BuilderConsolePanel />);
    const panel = container.firstElementChild as HTMLElement;
    const body = panel.children[1] as HTMLElement;
    Object.defineProperty(body, "scrollHeight", {
      configurable: true,
      value: 500,
    });
    body.scrollTop = 0;
    emitMessages([
      createMessage({
        message: "new message",
      }),
    ]);
    expect(body.scrollTop).toBe(500);
  });

  it("닫힌 상태에서는 메시지가 변경되어도 body가 렌더링되지 않는다", () => {
    const { container } = render(<BuilderConsolePanel />);
    fireEvent.click(
      screen.getByRole("button", {
        name: "JsAction Console",
      }),
    );
    emitMessages([
      createMessage({
        message: "hidden message",
      }),
    ]);

    const panel = container.firstElementChild as HTMLElement;
    expect(panel.children).toHaveLength(1);
    expect(screen.queryByText("hidden message")).not.toBeInTheDocument();
  });

  it("unmount 시 subscribe의 cleanup 함수를 호출한다", () => {
    const { unmount } = render(<BuilderConsolePanel />);
    expect(mocks.unsubscribe).not.toHaveBeenCalled();
    unmount();
    expect(mocks.unsubscribe).toHaveBeenCalledTimes(1);
  });
});
