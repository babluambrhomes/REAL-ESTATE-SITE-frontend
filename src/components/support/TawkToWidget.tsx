"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAppSelector } from "@/store/hooks";

const TAWK_SRC =
  "https://embed.tawk.to/6b2a0e65ba0c3b43c8755ab1/1kae4gfne";

const ALLOWED_PATHS = [
  "/",
  "/contact",
  "/properties",
  "/pricing",
  "/become-a-seller",
];

declare global {
  interface Window {
    Tawk_API?: {
      hideWidget?: () => void;
      showWidget?: () => void;
      setAttributes?: (
        attributes: Record<string, string>,
        callback?: (error: unknown) => void
      ) => void;
      onLoad?: () => void;
      [key: string]: unknown;
    };
    Tawk_LoadStart?: Date;
    __tawkLoaded?: boolean;
  }
}

function getDisplayName(user: {
  person?: { firstName?: string; lastName?: string };
} | null) {
  if (!user?.person) return "";
  const first = user.person.firstName?.trim() || "";
  const last = user.person.lastName?.trim() || "";
  return [first, last].filter(Boolean).join(" ");
}

function isAllowedPath(pathname: string | null) {
  if (!pathname) return false;
  if (ALLOWED_PATHS.includes(pathname)) return true;
  return pathname.startsWith("/properties/");
}

function applyTawkUser(user: {
  email?: string | null;
  phone?: string | null;
  person?: { firstName?: string; lastName?: string };
} | null) {
  const api = window.Tawk_API;
  if (!api?.setAttributes || !user) return;

  const name = getDisplayName(user);
  const attrs: Record<string, string> = {};
  if (name) attrs.name = name;
  if (user.email) attrs.email = user.email;
  if (user.phone) attrs.phone = user.phone;

  if (Object.keys(attrs).length > 0) {
    api.setAttributes(attrs, () => {});
  }
}

export function TawkToWidget() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);

  const allowed = isAuthenticated && isAllowedPath(pathname);

  useEffect(() => {
    const api = (window.Tawk_API = window.Tawk_API || {});

    if (!allowed) {
      api.hideWidget?.();
      return;
    }

    const sync = () => {
      api.showWidget?.();
      applyTawkUser(user);
    };

    if (window.__tawkLoaded && typeof api.setAttributes === "function") {
      sync();
      return;
    }

    const prevOnLoad = api.onLoad;
    api.onLoad = function () {
      if (typeof prevOnLoad === "function") prevOnLoad();
      window.__tawkLoaded = true;
      sync();
    };

    window.Tawk_LoadStart = window.Tawk_LoadStart || new Date();

    if (!document.querySelector(`script[src="${TAWK_SRC}"]`)) {
      const s1 = document.createElement("script");
      const s0 = document.getElementsByTagName("script")[0];
      s1.async = true;
      s1.src = TAWK_SRC;
      s1.charset = "UTF-8";
      s1.setAttribute("crossorigin", "*");
      s0?.parentNode?.insertBefore(s1, s0);
    }
  }, [allowed, user]);

  return null;
}

