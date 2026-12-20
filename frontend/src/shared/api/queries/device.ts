import { useMutation } from "@tanstack/react-query";
import { linkDeviceForPlatform, registerDeviceForPlatform } from "@/app/adapters/device.adapter";
import { createDeviceLinkCode } from "../api";

export const useDeviceRegistration = () =>
  useMutation({
    mutationFn: () => registerDeviceForPlatform(),
    gcTime: 0,
    networkMode: "always",
  });

export const useDeviceLinkCode = () =>
  useMutation({
    mutationFn: createDeviceLinkCode,
    gcTime: 0,
    networkMode: "always",
  });

export const useLinkDevice = () =>
  useMutation({
    mutationFn: linkDeviceForPlatform,
    gcTime: 0,
    networkMode: "always",
  });

