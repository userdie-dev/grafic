import type { LinkedAccountSchemaValues } from "../../models/integration.schema";

export type LinkedAccount = LinkedAccountSchemaValues;

export type IntegrationPlatform = LinkedAccount["platform"];

export interface IntegrationsState {
  accounts: Partial<Record<IntegrationPlatform, LinkedAccount>>;
}

export interface IntegrationsActions {
  link: (account: LinkedAccount) => void;

  unlink: (platform: IntegrationPlatform) => void;
}

export interface IntegrationsStore extends IntegrationsState {
  actions: IntegrationsActions;
}
