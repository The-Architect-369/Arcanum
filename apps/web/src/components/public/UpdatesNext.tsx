import ArcnetSubjects from "./ArcnetSubjects";
import { VitaeSubjects, TempusSubjects } from "./LearningSubjects";
import { allUpdatePosts, type UpdatePost } from "@/lib/update-posts";
import CurrentCards from "./CurrentCards";
import ExploreSubject from "./ExploreSubject";

function PostLinks({ topic }: { topic: "website" | "arcanum" }) {
  return (
    <ul className="pillar-posts">
      {allUpdatePosts
        .filter((p) => p.topic === topic)
        .map((p) => (
          <li key={p.id}>
            <time dateTime={p.date}>{p.date}</time>{" "}
            <a href={`/updates/${p.id}`}>{p.title}</a>
            {p.source && p.updateType !== "release" && (
              <>
                {" "}
                · <a href={p.source}>Source</a>
              </>
            )}
          </li>
        ))}
    </ul>
  );
}
export default function UpdatesNext({
  posts = allUpdatePosts,
}: {
  posts?: UpdatePost[];
}) {
  return (
    <section className="roadmap" aria-label="Explore">
      <CurrentCards
        posts={posts}
        entries={[
          {
            id: "arcanum",
            title: "The Arcanum",
            topic: "website",
            content: (
              <>
                <ExploreSubject
                  title="Web introduction"
                  description="Meet the world behind The Current."
                >
                  <p>
                    The visual introduction follows the Arcanum mark through a
                    sequence you can explore in your browser.
                  </p>
                  <a href="/">Visit The Arcanum homepage</a>
                  <a href="https://the-arcanum.net/principles">
                    Governance and source documents
                  </a>
                  <a href="https://github.com/The-Architect-369/Arcanum/blob/main/docs/governance/alpha-founder-transition.md">
                    Alpha participation terms and protections
                  </a>
                  <a href="https://github.com/The-Architect-369/Arcanum/blob/main/docs/compliance/license-and-attribution.md">
                    Proposed licensing and attribution terms
                  </a>
                </ExploreSubject>
                <ExploreSubject
                  title="Website journal"
                  description="See how the public web experience has changed."
                >
                  <PostLinks topic="website" />
                  <a href="/updates/archive?category=website">
                    Browse the journal →
                  </a>
                </ExploreSubject>
                <ExploreSubject
                  title="Great Journey"
                  description="Take a question with you to Colorado Springs."
                >
                  <p>
                    The five-part Tesla-inspired pilot invites you to orient
                    yourself, investigate the history, notice the landscape,
                    listen to other perspectives and return to your question.
                  </p>
                  <p>
                    Before visiting, what do you expect to find? While there,
                    what catches your attention? Afterward, what would you like
                    to understand better?
                  </p>
                  <p>
                    The published outline is an invitation to explore. Booking,
                    affiliate relationships, a native Market connection and
                    future publishing are exploratory.
                  </p>
                  <a href="https://journeys.the-arcanum.net/">
                    Explore the pilot outline
                  </a>
                </ExploreSubject>
              </>
            ),
          },
          {
            id: "hope",
            title: "Hope",
            topic: "hope",
            content: (
              <>
                <ExploreSubject
                  title="Experience"
                  description="Follow the light through the Hope chapter."
                  guide="opening"
                  id="opening-guide"
                >
                  <p>
                    In A Human Journey, the light becomes a pink octahedron.
                    Follow the seven movements at your own pace, or read the
                    words with motion turned off.
                  </p>
                  <a href="/#AX4-03?journey=hope">Open Hope on the web</a>{" "}
                </ExploreSubject>
                <ExploreSubject
                  title="Capabilities"
                  description="Keep a thought and return to it later."
                  guide="reflections"
                  id="reflections-guide"
                >
                  <blockquote className="reflection-sample">
                    <small>Sample reflection</small>
                    <p>Tomorrow I want to leave time for a walk.</p>
                  </blockquote>
                  <p>
                    In the Android app you can save a reflection on your phone.
                    Protected collections are integrated in development. Build
                    34 has no verified cross-device recovery path.
                  </p>
                  <a href="/updates?view=available&platform=android">
                    Open Experience →
                  </a>
                  <p>
                    Planned work includes a wider offline reference library.
                  </p>
                  <PostLinks topic="arcanum" />
                </ExploreSubject>
                <ExploreSubject
                  title="Last Light Principle"
                  description="How could useful knowledge remain within reach offline?"
                >
                  <p>
                    The proposed Last Light Atlas connects related ideas. In its
                    gardening example, a question about growing food leads to
                    soil, water and seasons, then back to sources you can read.
                  </p>
                  <p>
                    The language proposal asks each resource to identify its
                    language, dialect or register, usage examples and who
                    reviewed them. For example, “lift” in British English and
                    “elevator” in American English can point to the same
                    machine. “Lift” in “lift the lid” has a different meaning.
                  </p>
                  <p>
                    A wider offline library is an ambition. Speakers and
                    community stewards would help decide which examples
                    represent their usage.
                  </p>
                </ExploreSubject>
              </>
            ),
          },
          {
            id: "arcnet",
            title: "ARCnet",
            topic: "arcnet",
            content: <ArcnetSubjects />,
          },
          {
            id: "vitae",
            title: "Vitae",
            topic: "vitae",
            content: <VitaeSubjects />,
          },
          {
            id: "tempus",
            title: "Tempus",
            topic: "tempus",
            content: <TempusSubjects />,
          },
        ]}
      />
    </section>
  );
}
