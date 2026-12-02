import { useIntegrationsStore } from "./integrations.store";
import { getIntegrationAccountsSelector, integrationsActionsSelector } from "./selectors";
import type { IntegrationsStore } from "./types";

export const useGetIntegrationAccounts = (): IntegrationsStore["accounts"] =>
  useIntegrationsStore(getIntegrationAccountsSelector);

export const useIntegrationsActions = (): IntegrationsStore["actions"] =>
  useIntegrationsStore(integrationsActionsSelector);
