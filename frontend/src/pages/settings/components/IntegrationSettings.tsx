import { useState } from "react";
import { Button, Input, Modal, Surface, Typography } from "@heroui/react";
import { ChevronRight, Share2, X } from "lucide-react";
import {
  platformColors,
  platformLabels,
  SocialIcon,
} from "../../schedule/models/social-platform";
import { SettingsRow, SettingsSection } from "./SettingsSection";
import {
  useGetIntegrationAccounts,
  useIntegrationsActions,
} from "../store/integrations/integrations.hooks";
import type { IntegrationPlatform } from "../store/integrations/types";

const platforms: IntegrationPlatform[] = [
  "telegram",
  "vk",
  "discord",
  "steam",
  "whatsapp",
];

export default function IntegrationSettings() {
  const [isOpen, setIsOpen] = useState(false);
  const [editingPlatform, setEditingPlatform] =
    useState<IntegrationPlatform | null>(null);
  const [drafts, setDrafts] = useState<
    Partial<Record<IntegrationPlatform, string>>
  >({});
  const accounts = useGetIntegrationAccounts();
  const { link, unlink } = useIntegrationsActions();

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
      <Modal
        isOpen={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) {
            setEditingPlatform(null);
            setDrafts({});
          }
        }}
      >
        <Modal.Backdrop>
          <Modal.Container placement="center">
            <Modal.Dialog className="max-w-2xl">
              <Modal.Header className="!flex !items-center !justify-start !text-start">
                <Modal.Heading className="!m-0 !flex-none !text-start">Социальные сети</Modal.Heading>
                <Modal.CloseTrigger
                  className="!ms-auto !size-9"
                  aria-label="Закрыть интеграции"
                >
                  <X size={20} />
                </Modal.CloseTrigger>
              </Modal.Header>
              <Modal.Body className="flex flex-col gap-3 py-4">
                {platforms.map((platform) => {
                  const account = accounts[platform];
                  const value = drafts[platform] ?? account?.accountId ?? "";
                  const fieldLabel = platform === "whatsapp" ? "Телефон" : "ID";
                  return (
                    <Surface
                      variant="secondary"
                      key={platform}
                      className="!rounded-2xl flex flex-wrap items-center gap-3 border border-default-200 p-4 shadow-sm"
                    >
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${platformColors[platform]}`}
                      >
                        <SocialIcon platform={platform} size={22} />
                      </span>
                      <div className="min-w-36 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <Typography weight="semibold">
                            {platformLabels[platform]}
                          </Typography>
                          {!account && (
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              isDisabled={editingPlatform === platform && !value.trim()}
                              onPress={() => {
                                if (editingPlatform !== platform) {
                                  setEditingPlatform(platform);
                                  return;
                                }
                                link({
                                  platform,
                                  accountId: value.trim(),
                                  displayName: value.trim(),
                                });
                                setEditingPlatform(null);
                              }}
                            >
                              Привязать
                            </Button>
                          )}
                          {account && (
                            <Button
                              type="button"
                              size="sm"
                              variant="tertiary"
                              onPress={() => unlink(platform)}
                            >
                              Отвязать
                            </Button>
                          )}
                        </div>
                      </div>
                      {!account && editingPlatform === platform && (
                        <div className="w-full">
                          <Input
                            aria-label={`${platformLabels[platform]}: ${fieldLabel}`}
                            value={value}
                            placeholder={fieldLabel}
                            variant="secondary"
                            className="w-full"
                            onChange={(event) =>
                              setDrafts((current) => ({
                                ...current,
                                [platform]: event.target.value,
                              }))
                            }
                          />
                        </div>
                      )}
                    </Surface>
                  );
                })}
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
