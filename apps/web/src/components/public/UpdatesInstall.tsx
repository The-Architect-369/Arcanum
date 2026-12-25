"use client";
import { useState } from "react";
import { InstallInstructions, useCurrentInstall } from "./CurrentInstall";
export default function UpdatesInstall({
  iphone = false,
  android = false,
  desktop,
}: {
  iphone?: boolean;
  android?: boolean;
  desktop?: string;
}) {
  const install = useCurrentInstall();
  const [instructions, setInstructions] = useState(false);
  return (
    <aside className="updates-install" aria-label="Current app installation">
      {install?.installed ? (
        <p>Current is running in an installed window.</p>
      ) : (
        <button
          type="button"
          className="download-primary"
          disabled={!install?.ready || install.busy}
          onClick={() => install?.action(() => setInstructions(true))}
        >
          {install?.busy ? "Opening install…" : "Install The Current"}
        </button>
      )}
      {instructions &&
        (android ? (
          <p role="status">
            In Chrome, open the menu and choose Add to Home screen, then Install
            if offered. If installation is unavailable, keep reading in your
            browser.
          </p>
        ) : iphone ? (
          <p role="status">
            In Safari, open Share, then choose Add to Home Screen. Turn on Open
            as Web App if offered, then tap Add.{" "}
            <a href="https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios">
              Apple’s illustrated guide ↗
            </a>
          </p>
        ) : desktop ? (
          <div role="status" className="platform-install-help">
            {desktop === "macOS" && (
              <p>
                In Safari on macOS 14 or later, open Share and choose Add to
                Dock. <a href="https://support.apple.com/104996">Safari help</a>
              </p>
            )}
            {desktop === "Windows" && (
              <p>
                In Edge, open More tools, then Apps, and choose Install this
                site as an app.{" "}
                <a href="https://support.microsoft.com/en-US/edge/install-manage-or-uninstall-apps-in-microsoft-edge">
                  Edge help
                </a>
              </p>
            )}
            <p>
              In desktop Chrome, open Cast, save, and share, then Install page
              as app.{" "}
              <a href="https://support.google.com/chrome/answer/9658361">
                Chrome help
              </a>
            </p>
            <p>You can also keep reading in your browser.</p>
          </div>
        ) : (
          <InstallInstructions />
        ))}
      {!iphone && !android && !desktop && (
        <>
          <p>
            Use Current on supported phones and computers. Browser installation
            is separate from native Arcanum and does not enable alerts.
          </p>
          <p className="updates-footnote">
            Saved offline pages may be older than the latest publication.
            Reconnect to check what’s new.
          </p>
        </>
      )}
    </aside>
  );
}
