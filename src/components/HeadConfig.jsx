import { useEffect } from "react";
import { useDomainConfig } from "@/Context/DomainProvider";

export default function HeadConfig() {
  const config = useDomainConfig();

  useEffect(() => {
    if (!config) return;

    if (config.title) {
      document.title = config.title;
      const ogTitle = document.querySelector("meta[property='og:title']");
      if (ogTitle) ogTitle.setAttribute("content", config.title);
      const twitterTitle = document.querySelector("meta[name='twitter:title']");
      if (twitterTitle) twitterTitle.setAttribute("content", config.title);
    }

    if (config.header_logo) {
      const STORE_URL = import.meta.env.VITE_API_STORAGE;
      const logoUrl = `${STORE_URL}${config.header_logo}`;
      const ogImage = document.querySelector("meta[property='og:image']");
      if (ogImage) ogImage.setAttribute("content", logoUrl);
      const twitterImage = document.querySelector("meta[name='twitter:image']");
      if (twitterImage) twitterImage.setAttribute("content", logoUrl);
    }

    if (config.favicon) {
      const link =
        document.querySelector("link[rel~='icon']") ||
        document.createElement("link");
      link.rel = "icon";
      link.href = config.favicon;
      document.head.appendChild(link);
    }
  }, [config]);

  return null;
}
