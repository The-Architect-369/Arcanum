import CurrentPlatformChooser from "./CurrentPlatformChooser";

export default function UpdatesAvailable({ platform }: { platform?: string }) {
  return (
    <section className="current-download-card" aria-label="Experience">
      <div className="download-scroll">
        <CurrentPlatformChooser key={platform} initialPlatform={platform} />
      </div>
    </section>
  );
}
