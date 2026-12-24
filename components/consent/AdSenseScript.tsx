"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import { ADSENSE_SCRIPT_ID, adsAllowed, type ConsentRegion } from "@/lib/consent";
import { useConsent } from "./useConsent";

const subscribeNothing = () => () => {};

export default function AdSenseScript({ region }: { region: ConsentRegion }) {
  const { choice } = useConsent();

  // Until mounted, `choice` is the server's null, which would load ads over a stored rejection.
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);

  if (!mounted || !adsAllowed(choice, region)) return null;

  return (
    <Script
      id={ADSENSE_SCRIPT_ID}
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6779169274814993"
    />
  );
}
