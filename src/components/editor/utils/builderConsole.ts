export type BuilderConsoleType = "log" | "warn" | "error";

export type BuilderConsoleMessage = {
  id: string;
  type: BuilderConsoleType;
  message: string;
  createdAt: number;
};

type Listener = (messages: BuilderConsoleMessage[]) => void;

let messages: BuilderConsoleMessage[] = [];
const listeners = new Set<Listener>();

const emit = () => {
  listeners.forEach((listener) => listener(messages));
};

const add = (type: BuilderConsoleType, message: unknown) => {
  const value =
    message instanceof Error
      ? message.stack || message.message
      : typeof message === "string"
        ? message
        : JSON.stringify(message, null, 2);
  messages = [
    ...messages,
    {
      id: crypto.randomUUID(),
      type,
      message: value,
      createdAt: Date.now(),
    },
  ];

  emit();
};

export const builderConsole = {
  log(message: unknown) {
    add("log", message);
  },
  warn(message: unknown) {
    add("warn", message);
  },
  error(message: unknown) {
    add("error", message);
  },
  clear() {
    messages = [];
    emit();
  },
  getMessages() {
    return messages;
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    listener(messages);

    return () => {
      listeners.delete(listener);
    };
  },
};
