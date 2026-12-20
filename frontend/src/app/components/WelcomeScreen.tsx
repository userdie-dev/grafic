import { Typography } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { linkCodeDefaults, linkCodeSchema, type LinkCodeFormValues } from "@/app/models/link-code.schema";
import { useDeviceActions } from "@/app/store/device.hooks";
import { useDeviceRegistration, useLinkDevice } from "@/shared/api/queries";
import { BasicSurface } from "@/shared/components/Surface/Surface";
import DeviceRegistrationForm from "./DeviceRegistrationForm";
import LinkCodeForm from "./LinkCodeForm";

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

  function registerDevice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!registration.isPending) registration.mutate(undefined, { onSuccess: setDevice });
  }

  function back() {
    setEnteringCode(false);
    codeForm.reset();
    link.reset();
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
            <LinkCodeForm
              control={codeForm.control}
              isPending={link.isPending}
              isError={link.isError}
              invalidLinkCode={invalidLinkCode}
              linkStatus={linkStatus}
              onCodeChange={handleCodeChange}
              onBack={back}
            />
          ) : (
            <DeviceRegistrationForm
              isPending={registration.isPending}
              isError={registration.isError}
              onEnterCode={() => setEnteringCode(true)}
              onSubmit={registerDevice}
            />
          )}
        </BasicSurface>
      </div>
    </main>
  );
}
