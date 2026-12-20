import { useState } from "react";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import InstallButton from "@/shared/components/InstallButton/InstallButton";
import { Button, Drawer, Typography } from "@heroui/react";
import { ChevronRight, CircleHelp, Info } from "lucide-react";
import GuideIllustration from "./GuideIllustration";
import { SettingsRow, SettingsSection } from "./SettingsSection";

const slides = [
  {
    illustration: "calendar",
    title: "Ваш график",
    text: "Цветные точки отмечают смены. Нажмите на день, чтобы посмотреть расписание, или выберите дату и нажмите «Добавить смену».",
  },
  {
    illustration: "shift",
    title: "Выберите смену",
    text: "В поле «Тип графика» выберите «Один день» для разовой смены или «Пресет» для повторяющегося графика, затем укажите время начала и конца.",
  },
  {
    illustration: "share",
    title: "Поделитесь кодом",
    text: "На вкладке «Поделиться» нажмите на код, чтобы скопировать его. Отправьте код другу, чтобы он мог добавить ваш график.",
  },
  {
    illustration: "friends",
    title: "Добавьте друзей",
    text: "На вкладке «Поделиться» нажмите «Добавить», введите код друга из шести символов и укажите имя. Его смены появятся в вашем календаре.",
  },
] as const;

export default function AboutSettings() {
  const [guideOpen, setGuideOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const slide = slides[index]!;

  return (
    <>
      <SettingsSection title="О приложении">
        <SettingsRow
          icon={CircleHelp}
          tint="bg-violet-200 text-violet-800 app-light:bg-warning app-light:text-warning-foreground"
          title="Как пользоваться"
          onClick={() => {
            setIndex(0);
            setGuideOpen(true);
          }}
        >
          <ChevronRight className="size-5 text-muted" />
        </SettingsRow>
        <div className="flex w-full items-center gap-3 px-3 py-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-200 text-emerald-800 app-light:bg-(--app-olive-tint) app-light:text-foreground">
            <Info className="size-5" />
          </span>
          <Typography className="min-w-0 flex-1 text-base font-semibold leading-tight">
            Версия приложения
          </Typography>
          <Typography type="body-sm" className="text-muted">{__APP_VERSION__}</Typography>
        </div>
        <InstallButton className="mx-3 mb-3" />
      </SettingsSection>

      <Drawer isOpen={guideOpen} onOpenChange={setGuideOpen}>
        <Drawer.Backdrop>
          <AdaptiveDrawerContent>
            <Drawer.Dialog>
              <Drawer.Header>
                <Drawer.Heading className="text-center">
                  {slide.title}
                </Drawer.Heading>
              </Drawer.Header>
              <Drawer.Body className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 pt-2 pb-6">
                <GuideIllustration kind={slide.illustration} />
                <Typography type="body-sm" className="text-muted">{slide.text}</Typography>
                <Typography type="body-sm" className="text-center text-muted">
                  {index + 1} / {slides.length}
                </Typography>
                <div className="flex gap-3">
                  {index > 0 && (
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onPress={() => setIndex(index - 1)}
                    >
                      Назад
                    </Button>
                  )}
                  <Button
                    className="flex-1"
                    onPress={() =>
                      index === slides.length - 1
                        ? setGuideOpen(false)
                        : setIndex(index + 1)
                    }
                  >
                    {index === slides.length - 1 ? "Начать" : "Далее"}
                  </Button>
                </div>
              </Drawer.Body>
            </Drawer.Dialog>
          </AdaptiveDrawerContent>
        </Drawer.Backdrop>
      </Drawer>
    </>
  );
}
