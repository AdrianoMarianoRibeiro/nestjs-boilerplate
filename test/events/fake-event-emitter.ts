type FakeEventEmitter = {
  emit: (event: string, ...args: unknown[]) => void;
  on: (event: string, listener: (...args: unknown[]) => void) => void;
  off: (event: string, listener: (...args: unknown[]) => void) => void;
};

export function makeFakeEventEmitter(): FakeEventEmitter {
  return {
    emit: () => {},
    on: () => {},
    off: () => {},
  };
}
