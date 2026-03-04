type FakeEnvService = {
  get: (key: string) => string;
};

export function makeFakeEnvService(
  overrides: Record<string, string> = {},
): FakeEnvService {
  const values: Record<string, string> = {
    JWT_ACCESS_TOKEN_EXPIRES_IN: "3600",
    JWT_REFRESH_TOKEN_EXPIRES_IN: "604800",
    ...overrides,
  };

  return {
    get: (key: string) => values[key] ?? "",
  };
}
