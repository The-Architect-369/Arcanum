import ExploreSubject from "./ExploreSubject";

const doors = [
  ["Arcanum", "Learning and exploration", "Market, Studio and Nexus"],
  ["Nexus", "Connections and shared context", "Studio, Market and Arcanum"],
  ["Studio", "Creative work", "Arcanum, Nexus and Market"],
  ["Market", "Exchange and discovery", "Arcanum, Nexus and Studio"],
  ["Vault", "Stewardship of shared resources", "Architect, Shield and Forum"],
  ["Shield", "Protection and boundaries", "Architect, Vault and Forum"],
  ["Forum", "Discussion and deliberation", "Shield, Vault and Architect"],
  ["Architect", "Coordination and oversight", "Vault, Shield and Forum"],
] as const;
export default function ArcnetSubjects() {
  return (
    <>
      <p className="domain-intro">
        Eight proposed areas of ARCnet.{" "}
        <a href="https://the-arcanum.net/explore/arcnet">About ARCnet</a>
      </p>
      <ExploreSubject
        title="What is Chain Code?"
        description="How identity is witnessed and recovery fits in."
      >
        <p>
          ARCnet is the network being developed beneath Arcanum. A Chain Code is
          intended to witness an identity across encounters. Recovery is a
          separate, private step for regaining access to your own workspace.
          Keep recovery information with you. Every guide here opens without
          entering a code.
        </p>
        <a href="https://the-arcanum.net/principles">
          Read the identity principles
        </a>
      </ExploreSubject>
      <ExploreSubject
        title="What is MANA?"
        description="Meet the proposed economic model."
      >
        <p>
          The design describes voluntary exchange and access to optional
          services. Rates, issuance and rules require their own decisions. This
          is a draft economic model.
        </p>
        <a href="https://the-arcanum.net/explore/mana">
          Explore the MANA design
        </a>
      </ExploreSubject>
      <div className="network-doors">
        {doors.map(([name, purpose, neighbors]) => (
          <ExploreSubject key={name} title={name} description={purpose}>
            <p>
              {name} is part of the proposed ARCnet design for{" "}
              {purpose.toLowerCase()}. This guide describes the idea. It does
              not provide access to a service.
            </p>
            <p>Related areas include {neighbors}.</p>{" "}
          </ExploreSubject>
        ))}
      </div>
    </>
  );
}
