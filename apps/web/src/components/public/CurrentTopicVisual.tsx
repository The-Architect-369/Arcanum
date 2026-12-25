export type RoadmapTopic = "arcanum" | "arcnet" | "website";
export type VisualTopic = RoadmapTopic | "hope" | "tempus" | "vitae";
const symbols: Record<VisualTopic, string> = {
  arcanum: "hope-subject",
  hope: "hope-subject",
  arcnet: "arcnet-subject",
  website: "native-mark",
  tempus: "tempus-subject",
  vitae: "vitae-subject",
};
export default function CurrentTopicVisual({
  topic,
  pearlFront = false,
}: {
  topic: VisualTopic;
  pearlFront?: boolean;
}) {
  return (
    <span className={`doorway-art doorway-${topic}`} aria-hidden="true">
      <img
        src={
          pearlFront
            ? "/experience/v07/arcanum.svg"
            : `/current-icons/${symbols[topic]}.svg`
        }
        alt=""
        width="64"
        height="64"
      />
    </span>
  );
}
