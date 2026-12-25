import ExploreSubject from "./ExploreSubject";
const calendar = [
  ["December 8", "New Moon"],
  ["December 17", "First Quarter"],
  ["December 21", "Yule / Winter Solstice"],
  ["December 23", "Cold Moon / Full Moon"],
];
export function VitaeSubjects() {
  return (
    <>
      <ExploreSubject
        title="Meet Vitae"
        description="Follow one line into twenty triangular faces."
      >
        <p>
          In the web chapter, a single blue point becomes an edge, then a
          triangle. Five faces meet at one vertex as a twenty-sided form takes
          shape.
        </p>
        <a href="/#AX4-03?journey=vitae">Open the Vitae chapter</a>{" "}
      </ExploreSubject>
      <ExploreSubject
        title="Find a learning path"
        description="Try a sequence of observation and reflection."
      >
        <p>
          Start with a question about something you notice. Try an observation,
          return to the question, then explain what changed in your
          understanding. This is an example. No enrollment is needed.
        </p>{" "}
        <a href="https://the-arcanum.net/explore/vitae">
          Read about the learning model
        </a>
      </ExploreSubject>
      <ExploreSubject
        title="Try a practice"
        description="Take one observation away from the screen."
      >
        <blockquote>
          If you like, notice where your hand rests. What can you feel at that
          point of contact?
        </blockquote>
        <p>
          You can keep the answer to yourself and leave the practice at any
          time. This page has no response field.
        </p>
      </ExploreSubject>
    </>
  );
}
export function TempusSubjects() {
  return (
    <>
      <ExploreSubject
        title="Read the sky clock"
        description="One sky, seen from Greenwich at noon."
        guide="sky"
        id="sky-clock"
      >
        <p>
          <strong>Fixed example · Greenwich, London</strong>
          <br />
          November 18, 2026 at 12:00 GMT · Europe/London
        </p>
        <p>
          Face south. The calculated Sun is about 19° above the horizon,
          slightly to the west of due south. At the same instant the Moon is
          about 14° below the eastern horizon.
        </p>
        <small>
          Computed for 51.48° N, 0° longitude, at sea level, using Astronomy
          Engine and a geometric horizon. Everyone sees the same example.
        </small>
      </ExploreSubject>
      <ExploreSubject
        title="Follow the lunar and seasonal calendar"
        description="Four planned markers in December."
      >
        <p>
          December 2026 · New York time. These are all-day editorial calendar
          entries. They give a date for returning to a theme. Exact astronomical
          event times are a separate calculation.
        </p>
        <dl className="calendar-markers">
          {calendar.map(([date, name]) => (
            <div key={date}>
              <dt>{date}</dt>
              <dd>{name}</dd>
            </div>
          ))}
        </dl>
      </ExploreSubject>
      <ExploreSubject
        title="See time in three dimensions"
        description="Follow the five-sided frame into a solid."
      >
        <p>
          The five edges of a pentagon outline one face of the violet
          dodecahedron. Watch it turn in the web chapter or read along with
          motion off.
        </p>
        <a href="/#AX4-03?journey=tempus">Open the Tempus chapter</a>{" "}
      </ExploreSubject>
    </>
  );
}
