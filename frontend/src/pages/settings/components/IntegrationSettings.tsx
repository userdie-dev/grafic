import { useState } from "react";
import { Button, Input, Modal, Surface, Typography } from "@heroui/react";
import { ChevronRight, Share2, X } from "lucide-react";
import {
  platformColors,
  platformLabels,
  SocialIcon,
} from "../../schedule/models/social-platform";
import { SettingsRow, SettingsSection } from "./SettingsSection";
import { useSaveSocialLinks, useSocialLinks } from "@/shared/api/queries";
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
  const links = useSocialLinks();
  const save = useSaveSocialLinks();
  const accounts = links.data ?? {};

  return (
    <>
      <SettingsSection title="Интеграции">
        <SettingsRow
          icon={Share2}
          tint="bg-sky-200 text-sky-800 app-light:bg-(--app-olive-tint) app-light:text-foreground"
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
              <Modal.Header className="flex-row items-center justify-between">
                <Modal.Heading className="text-left">Социальные сети</Modal.Heading>
                <Modal.CloseTrigger
                  className="static size-9 shrink-0"
                  aria-label="Закрыть интеграции"
                >
                  <X size={20} />
                </Modal.CloseTrigger>
              </Modal.Header>
              <Modal.Body className="flex flex-col gap-3 py-4">
                {platforms.map((platform) => {
                  const account = accounts[platform];
                  const value = drafts[platform] ?? account ?? "";
                  const fieldLabel = platform === "whatsapp" ? "Телефон" : "ID";
                  return (
                    <Surface
                      variant="secondary"
                      key={platform}
                      className="!rounded-2xl flex flex-wrap items-start gap-3 border border-default-200 p-4 shadow-sm"
                    >
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full ${platformColors[platform]}`}
                      >
                        <SocialIcon platform={platform} size={22} />
                      </span>
                      <div className="min-w-36 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 flex-col gap-1">
                            <Typography weight="semibold" className="leading-5">
                              {platformLabels[platform]}
                            </Typography>
                            {account && (
                              <Typography
                                type="body-sm"
                                className="truncate leading-4 text-muted"
                                title={account}
                              >
                                {account}
                              </Typography>
                            )}
                          </div>
                          {!account && (
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              aria-label={`Привязать ${platformLabels[platform]}`}
                              isDisabled={!links.data || save.isPending || (editingPlatform === platform && !value.trim())}
                              onPress={() => {
                                if (editingPlatform !== platform) {
                                  setEditingPlatform(platform);
                                  return;
                                }
                                save.mutate({ ...accounts, [platform]: value.trim() }, { onSuccess: () => setEditingPlatform(null) });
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
                              aria-label={`Отвязать ${platformLabels[platform]}`}
                              isDisabled={save.isPending}
                              onPress={() => {
                                const next = { ...accounts };
                                delete next[platform];
                                save.mutate(next, { onSuccess: () => setDrafts((current) => ({ ...current, [platform]: "" })) });
                              }}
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
