export const providers = ["deepseek", "yandex", "openai"] as const;
export type Profile = {
  provider: (typeof providers)[number];
  hasKey: boolean;
  telegram: string;
};
