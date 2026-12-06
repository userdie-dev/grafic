import { useMediaQuery as ReactUseMediaQuery } from "@reactuses/core";

export const useMediaQuery = () => {
  const isDesktop = ReactUseMediaQuery("(min-width: 48rem)");
  const isMobile = !isDesktop;

  return {
    isDesktop,
    isMobile,
  };
};
