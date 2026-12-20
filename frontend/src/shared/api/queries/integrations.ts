import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@heroui/react";
import { getSocialLinks, saveSocialLinks } from "../api";
import type { SocialLinks } from "../api.dto";
import { useIntegrationsStore } from "@/pages/settings/store/integrations/integrations.store";
import { getAvailableIntegrations, linkIntegration } from "@/pages/settings/models/integrations";
import { useSession } from "./session";

export const useSocialLinks = () => {
  const session = useSession();
  return useQuery({
    queryKey: ["social-links", session],
    enabled: !!session,
    queryFn: async () => {
      const links = await getSocialLinks();
      if (links !== null) return links;
      const accounts = useIntegrationsStore.getState().accounts;
      const legacy = Object.fromEntries(
        Object.entries(accounts).map(([platform, account]) => [
          platform,
          account.accountId,
        ]),
      ) as SocialLinks;
      return saveSocialLinks(legacy);
    },
  });
};

export const useSaveSocialLinks = () => {
  const client = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: saveSocialLinks,
    onSuccess: (links) => client.setQueryData(["social-links", session], links),
    onError: () =>
      toast.danger("Не удалось сохранить социальные сети. Попробуйте ещё раз."),
  });
};

export const useAvailableIntegrations = (enabled: boolean) =>
  useQuery({
    queryKey: ["local-integration-availability"],
    queryFn: getAvailableIntegrations,
    enabled,
  });

export const useLinkIntegration = (
  onSuccess: (account: Awaited<ReturnType<typeof linkIntegration>>) => void,
) =>
  useMutation({
    mutationFn: linkIntegration,
    onSuccess: (account) => {
      onSuccess(account);
      toast.success("Аккаунт подтверждён и привязан");
    },
    onError: () => toast.danger("Привязка не завершена. Попробуйте ещё раз."),
  });

