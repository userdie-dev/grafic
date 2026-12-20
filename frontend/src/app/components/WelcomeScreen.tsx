import { Button, FieldError, Form, Input, Label, TextField, Typography } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { ArrowLeft, Plus, Smartphone } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { linkCodeDefaults, linkCodeSchema, type LinkCodeFormValues } from "@/app/models/link-code.schema";
import { useDeviceActions } from "@/app/store/device.hooks";
import { useDeviceRegistration, useLinkDevice } from "@/shared/api/queries";
import InstallButton from "@/shared/components/InstallButton/InstallButton";
import { BasicSurface } from "@/shared/components/Surface/Surface";

export default function WelcomeScreen() {
  const { setDevice } = useDeviceActions();
  const registration = useDeviceRegistration();
  const link = useLinkDevice();
  const [enteringCode, setEnteringCode] = useState(false);
  const codeForm = useForm<LinkCodeFormValues>({
    resolver: zodResolver(linkCodeSchema),
    defaultValues: linkCodeDefaults,
  });
  const linkStatus = axios.isAxiosError(link.error) ? link.error.response?.status : undefined;
  const invalidLinkCode = linkStatus === 404 || linkStatus === 400;

  function handleCodeChange(value: string) {
    if (link.isPending) return;

    const code = value.replace(/[\s-]/g, "").toUpperCase();
    const formattedCode = code.match(/.{1,4}/g)?.join("-") ?? "";
    if (formattedCode === codeForm.getValues("code")) return;

    codeForm.setValue("code", formattedCode);
    codeForm.clearErrors("code");
    if (link.isError) link.reset();

    if (code.length >= 16) {
      void codeForm.handleSubmit(({ code }) => {
        link.mutate(code, { onSuccess: setDevice });
      })();
    }
  }

  return (
    <main className="h-full overflow-y-auto">
      <div className="flex min-h-full items-center justify-center px-4 py-8">
        <BasicSurface className="w-full max-w-md rounded-3xl border border-border p-6 shadow-sm">
          <header className="mb-6 flex flex-col items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}app-icon.png`} alt="" className="mb-2 size-12 rounded-2xl object-contain" />
            <Typography type="h1" align="center" className="text-2xl font-bold">
              {enteringCode ? "Вход на новом устройстве" : "График смен"}
            </Typography>
            {enteringCode && (
              <Typography align="center" className="text-muted">
                На устройстве, где вы уже пользуетесь приложением, откройте «Настройки → Добавить ID на другое устройство».
              </Typography>
            )}
          </header>

          {enteringCode ? (
            <Form
              className="mx-auto flex w-full max-w-72 flex-col gap-3 text-center"
              validationBehavior="aria"
              onSubmit={(event) => event.preventDefault()}
            >
              <Controller
                name="code"
                control={codeForm.control}
                render={({ field: { ref, ...field }, fieldState }) => {
                  const message = fieldState.error?.message ??
                    (invalidLinkCode ? "Код неверный, просрочен или уже использован." : undefined);

                  return (
                    <TextField
                      {...field}
                      className="flex flex-col gap-1.5"
                      isInvalid={Boolean(message)}
                      isReadOnly={link.isPending}
                      onChange={handleCodeChange}
                    >
                      <Label>Код подключения</Label>
                      <Input
                        ref={ref}
                        autoCapitalize="characters"
                        autoComplete="off"
                        spellCheck={false}
                        className="w-full text-center font-mono uppercase"
                        placeholder="XXXX-XXXX-XXXX-XXXX"
                      />
                      {message && <FieldError>{message}</FieldError>}
                    </TextField>
                  );
                }}
              />
              {link.isError && !invalidLinkCode && (
                <Typography type="body-sm" align="center" className="text-danger" role="alert">
                  {linkStatus === 429
                    ? "Слишком много попыток. Попробуйте через минуту."
                    : "Не удалось подключить устройство. Попробуйте ещё раз."}
                </Typography>
              )}
              {link.isPending && (
                <Typography type="body-sm" align="center" role="status">
                  Подключение…
                </Typography>
              )}
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                isDisabled={link.isPending}
                onPress={() => {
                  setEnteringCode(false);
                  codeForm.reset();
                  link.reset();
                }}
              >
                <ArrowLeft aria-hidden="true" />
                Назад
              </Button>
            </Form>
          ) : (
            <Form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (!registration.isPending) registration.mutate(undefined, { onSuccess: setDevice });
              }}
            >
              <div className="mx-auto grid w-full max-w-72 auto-rows-fr gap-3 [&>button]:h-full [&>button]:min-h-12 [&>button]:w-full [&>button]:text-center [&>button]:whitespace-normal">
                <Button
                  type="button"
                  size="lg"
                  onPress={() => setEnteringCode(true)}
                  isDisabled={registration.isPending}
                >
                  <Smartphone aria-hidden="true" />
                  Войти по коду
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  variant="secondary"
                  isDisabled={registration.isPending}
                >
                  <Plus aria-hidden="true" />
                  {registration.isPending ? "Подготовка…" : "Начать с нуля"}
                </Button>
                <InstallButton />
              </div>
              {registration.isError && (
                <Typography type="body-sm" align="center" className="text-danger" role="alert">
                  Не удалось начать работу. Попробуйте ещё раз.
                </Typography>
              )}
            </Form>
          )}
        </BasicSurface>
      </div>
    </main>
  );
}
