import { useState } from "react";
import { Button, Modal, Typography } from "@heroui/react";
import { Check, ChevronRight, Share2 } from "lucide-react";
import { useAvailableIntegrations, useLinkIntegration } from "@/shared/api/queries";
import { platformColors, platformLabels, SocialIcon } from "../../schedule/models/social-platform";
import { SettingsRow, SettingsSection } from "./SettingsSection";
import { cancelIntegration } from "../models/integrations";
import { useGetIntegrationAccounts, useIntegrationsActions } from "../store/integrations/integrations.hooks";
import type { IntegrationPlatform } from "../store/integrations/types";

const platforms: IntegrationPlatform[] = ["telegram", "vk", "discord", "steam", "whatsapp"];

export default function IntegrationSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const accounts = useGetIntegrationAccounts();
  const { link, unlink } = useIntegrationsActions();
  const availability = useAvailableIntegrations(isOpen);
  const linking = useLinkIntegration(link);

  return (
    <>
      <SettingsSection title="Интеграции">
        <SettingsRow
          icon={Share2}
          tint="bg-sky-200 text-sky-800"
          title="Социальные сети"
          onClick={() => setIsOpen(true)}
        >
          <ChevronRight className="size-5 text-muted" />
        </SettingsRow>
      </SettingsSection>
      <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
        <Modal.Backdrop>
          <Modal.Container placement="center">
            <Modal.Dialog>
              <Modal.Header>
                <Modal.Heading>Социальные сети</Modal.Heading>
              </Modal.Header>
              <Modal.Body className="flex flex-col gap-3 py-4">
                {availability.isError && (
                  <div role="alert" className="flex flex-col gap-2">
                    <Typography>Не удалось загрузить доступные интеграции.</Typography>
                  </div>
                )}
                {platforms.map((platform) => {
                  const account = accounts[platform];
                  const enabled = availability.data?.includes(platform);
                  return (
                    <div key={platform} className="flex items-center gap-3 rounded-xl bg-default p-3">
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${platformColors[platform]}`}>
                        <SocialIcon platform={platform} size={22} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <Typography weight="semibold">{platformLabels[platform]}</Typography>
                        <Typography type="body-sm" className="break-words text-muted">
                          {account?.displayName ?? (enabled ? "Не привязан" : "Пока недоступно")}
                        </Typography>
                        {account && (
                          <Typography type="body-xs" className="flex items-center gap-1 text-success">
                            <Check size={14} />
                            Подтверждён
                          </Typography>
                        )}
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        aria-label={`${account ? "Отвязать" : "Привязать"} ${platformLabels[platform]}`}
                        isDisabled={linking.isPending || (!account && !enabled)}
                        onPress={() => account ? unlink(platform) : linking.mutate(platform)}
                      >
                        {account ? "Отвязать" : "Привязать"}
                      </Button>
                    </div>
                  );
                })}
                {linking.isPending && (
                  <div className="flex flex-col gap-2">
                    <Typography role="status">Подтвердите аккаунт в открытом браузере…</Typography>
                    <Button variant="secondary" onPress={() => void cancelIntegration()}>
                      Отменить привязку
                    </Button>
                  </div>
                )}
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
