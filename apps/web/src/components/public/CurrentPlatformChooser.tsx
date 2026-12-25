"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Mail } from "lucide-react";
import { useCurrentInstall } from "./CurrentInstall";
import UpdatesInstall from "./UpdatesInstall";
import { BadgeInvitation } from "./CurrentBadge";
import CurrentPanel from "./CurrentPanel";

const platforms = [
  "Android",
  "iPhone/iPad",
  "Windows",
  "macOS",
  "Linux",
  "The Current (web app)",
] as const;
type Platform = (typeof platforms)[number];
const webApp = platforms[5],
  sky = "/updates?view=next&domain=tempus&guide=sky#sky-clock";
const platformLinks = new Map<string, Platform>([
  ["android", "Android"],
  ["iphone", "iPhone/iPad"],
  ["ipad", "iPhone/iPad"],
  ["windows", "Windows"],
  ["macos", "macOS"],
  ["linux", "Linux"],
  ["web", webApp],
]);

function devicePlatform(): Platform {
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "Android";
  if (
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  )
    return "iPhone/iPad";
  if (/Windows/i.test(ua)) return "Windows";
  if (/Macintosh/i.test(ua)) return "macOS";
  if (/Linux/i.test(ua)) return "Linux";
  return webApp;
}

export default function CurrentPlatformChooser({
  initialPlatform,
}: {
  initialPlatform?: string;
}) {
  const [selection, setSelection] = useState<Platform | null>(
    platformLinks.get(initialPlatform?.toLowerCase() ?? "") ?? null,
  );
  const [device, setDevice] = useState<Platform>(webApp);
  const [menuOpen, setMenuOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const chosen = useRef<Platform | null>(null);

  const install = useCurrentInstall();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => setDevice(devicePlatform()), []);

  const platform = selection === webApp || !selection ? device : selection;

  const apple =
    platform === "iPhone/iPad" ||
    (platform === webApp && device === "iPhone/iPad");
  const desktop =
    platform === "Windows" || platform === "macOS" || platform === "Linux"
      ? platform
      : undefined;
  const platformName = apple ? "iPhone and iPad" : desktop;
  const browserExperience = desktop
    ? "/updates?view=next"
    : "/updates?view=next&domain=application&from=iphone";
  function finishChoice() {
    setMenuOpen(false);
    const value = chosen.current;
    chosen.current = null;
    if (!value) return;
    setSelection(value);
    requestAnimationFrame(() => {
      opener.current
        ?.closest(".download-scroll")
        ?.scrollTo({ top: 0, behavior: "instant" });
      heading.current?.focus({ preventScroll: true });
    });
  }
  if (!install?.ready) return <div aria-busy="true" />;
  if (install.standalone) return <InstalledExperience />;
  return (
    <>
      <div className="experience-identity">
        <img
          src="/current-icons/native-mark.svg"
          alt=""
          width="96"
          height="96"
        />
        <button
          ref={opener}
          className="platform-picker-trigger"
          type="button"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          Change platform
        </button>
      </div>
      {menuOpen && (
        <CurrentPanel
          title="Choose your platform"
          returnFocusRef={opener}
          onClose={finishChoice}
        >
          {(close) => (
            <div id="current-platforms" role="group" aria-label="Platforms">
              {platforms.map((value) => (
                <button
                  key={value}
                  type="button"
                  className="download-option"
                  aria-pressed={platform === value}
                  onClick={() => {
                    chosen.current = value;
                    close();
                  }}
                >
                  {value}
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </CurrentPanel>
      )}
      <div className="download-result experience-package">
        <h2 ref={heading} tabIndex={-1} className="package-heading">
          The Current
          {platformName
            ? " on " + platformName
            : platform === "Android"
              ? " on Android"
              : ""}
        </h2>
        <p>
          {install.installed
            ? "Open The Current from your Home Screen or apps menu."
            : "Read in your browser or install The Current for quicker access."}
        </p>
        {!install.installed && (
          <UpdatesInstall
            key={platform}
            android={platform === "Android"}
            iphone={apple}
            desktop={desktop}
          />
        )}
        <p>
          Arcanum’s native Alpha is Android-first and invitation-only.
          Installing The Current doesn’t grant access.
        </p>
        <a id={apple ? "iphone-browser" : undefined} href={browserExperience}>
          Explore in your browser
        </a>
      </div>
    </>
  );
}

const support = "support@the-arcanum.net";
const requestLink = `mailto:${support}?subject=${encodeURIComponent("Arcanum Alpha access request")}&body=${encodeURIComponent("Hello, I’d like to request an invitation to the Arcanum Alpha.")}`;

function InstalledExperience() {
  return (
    <div className="installed-experience">
      <TempusSample />
      <section className="alpha-invitation" aria-labelledby="alpha-title">
        <h2 id="alpha-title">Arcanum Alpha</h2>
        <p>
          We’re starting with Android. Access is by invitation only and requires
          approval.
        </p>
        <a
          className="download-primary"
          href={requestLink}
          aria-describedby="alpha-email-help"
        >
          <Mail size={19} aria-hidden="true" />
          Request Alpha Access
        </a>
        <p id="alpha-email-help">
          Choose your personal email account, review the draft, then send it
          yourself. A request doesn’t enroll you or unlock a download.
        </p>
        <p className="alpha-fallback">
          No email app? Copy this address and ask for an invitation when you’re
          online.
          <span dir="ltr">{support}</span>
        </p>
      </section>
      <BadgeInvitation settings />
    </div>
  );
}

function TempusSample() {
  return (
    <section className="sky-sample">
      <h2>Tempus sky clock</h2>
      <p>
        <strong>Fixed example · Greenwich, London</strong>
        <br />
        November 18, 2026 · 12:00 GMT
      </p>
      <p>Sun 19° above the horizon. Moon 14° below.</p>
      <a href={sky}>Explore Tempus</a>
    </section>
  );
}
