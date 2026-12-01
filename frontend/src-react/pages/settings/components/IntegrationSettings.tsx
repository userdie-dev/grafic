import { useState } from "react";
import { Button, Modal } from "@heroui/react";
import { ChevronRight, Share2 } from "lucide-react";
import { platformColors, platformLabels, SocialIcon } from "../../schedule/models/social-platform";
import type { SocialLink } from "../../schedule/store/types";
import { SettingsRow, SettingsSection } from "./SettingsSection";

const loginLinks: Record<SocialLink["platform"], string> = {
  telegram: "https://web.telegram.org/",
  vk: "https://vk.com/",
  discord: "https://discord.com/login",
  steam: "https://store.steampowered.com/login/",
  whatsapp: "https://web.whatsapp.com/",
};

const platforms: SocialLink["platform"][] = ["telegram", "vk", "discord", "steam", "whatsapp"];

export default function IntegrationSettings() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <SettingsSection title="Интеграции">
        <SettingsRow icon={Share2} tint="bg-sky-200 text-sky-800" title="Социальные сети" onClick={() => setIsOpen(true)}>
          <ChevronRight className="size-5 text-muted" />
        </SettingsRow>
      </SettingsSection>
      <Modal isOpen={isOpen} onOpenChange={setIsOpen}>
        <Modal.Backdrop>
          <Modal.Container placement="center">
            <Modal.Dialog>
              <Modal.Header><Modal.Heading>Социальные сети</Modal.Heading></Modal.Header>
              <Modal.Body className="py-4">
                <div className="grid grid-cols-2 gap-2">
                  {platforms.map((platform) => (
                    <Button key={platform} type="button" variant="secondary" onPress={() => window.open(loginLinks[platform], "_blank", "noopener,noreferrer")} className="h-auto min-h-14 w-full justify-start gap-3 rounded-2xl p-3">
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${platformColors[platform]}`}>
                        <SocialIcon platform={platform} size={22} />
                      </span>
                      <span className="text-left text-base font-semibold">{platformLabels[platform]}</span>
                    </Button>
                  ))}
                </div>
              </Modal.Body>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </>
  );
}
