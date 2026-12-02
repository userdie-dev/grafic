import type { IntegrationsStore } from "./types";

export const getIntegrationAccountsSelector = (state: IntegrationsStore) => state.accounts;

export const integrationsActionsSelector = (state: IntegrationsStore) => state.actions;
