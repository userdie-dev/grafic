import { useState } from "react";
import AdaptiveDrawerContent from "@/shared/components/Drawer/AdaptiveDrawerContent";
import InstallButton from "@/shared/components/InstallButton/InstallButton";
import { Button, Drawer, Typography } from "@heroui/react";
import { ChevronRight, CircleHelp, Info } from "lucide-react";
import calendar from "@/shared/assets/onboarding/calendar.svg";
import shift from "@/shared/assets/onboarding/shift.svg";
import share from "@/shared/assets/onboarding/share.svg";
import friends from "@/shared/assets/onboarding/friends.svg";
import { SettingsRow, SettingsSection } from "./SettingsSection";

const slides = [
  {
    image: calendar,
    title: "Ваш график",
    text: "Нажмите на день в календаре, чтобы добавить или изменить смену. Дни со сменами подсвечиваются.",
  },
  {
    image: shift,
    title: "Выберите смену",
    text: "Возьмите готовый шаблон — день или ночь — или задайте своё время. Шаблоны можно создавать самим.",
  },
  {
    image: share,
    title: "Поделитесь кодом",
    text: "На вкладке «Поделиться» лежит ваш код. Отправьте его другу, чтобы он видел ваш график.",
  },
  {
    image: friends,
    title: "Добавьте друзей",
    text: "Введите код друга и имя — его смены появятся в вашем календаре, а общие выходные подсветятся зелёным.",
  },
];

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
                <img src={slide.image} alt="" className="w-full rounded-3xl" />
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
