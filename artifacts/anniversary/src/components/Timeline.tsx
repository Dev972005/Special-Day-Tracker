import { FlipCard, FlipCardProps } from "./FlipCard";

const MILESTONES: Omit<FlipCardProps, "index" | "position">[] = [
  {
    date: "March 2016",
    title: "First Meet",
    quote: "It happened so fast, we didn't even notice it was the beginning.",
    note: "A fleeting moment that would define the rest of our lives. The spark was silent, but it was there.",
    gradient: "linear-gradient(135deg, #1c0a14, #4a1528)"
  },
  {
    date: "April 2016",
    title: "Connection",
    quote: "We talked until 3am and forgot the world existed.",
    note: "The night we traded sleep for something much better. Every word felt like a secret we were meant to share.",
    gradient: "linear-gradient(135deg, #2a081a, #5c1933)"
  },
  {
    date: "June 2016",
    title: "First Date",
    quote: "I was so nervous. You were so calm. It made everything okay.",
    note: "Awkward smiles and stolen glances. It wasn't perfect, but it was ours.",
    gradient: "linear-gradient(135deg, #380b22, #731e40)"
  },
  {
    date: "December 2016",
    title: "Getting Closer",
    quote: "The distance between us kept shrinking, without us trying.",
    note: "Winter air and warm hands. We became a constant in each other's days.",
    gradient: "linear-gradient(135deg, #4d0d2b, #8a244b)"
  },
  {
    date: "August 2017",
    title: "Long Distance",
    quote: "Miles apart, but somehow closer than ever before.",
    note: "Screens and late-night calls became our lifeline. We learned that love doesn't need proximity to survive.",
    gradient: "linear-gradient(135deg, #591033, #a12b59)"
  },
  {
    date: "2019",
    title: "Hard Times",
    quote: "We broke, but we didn't break up. That's when I knew.",
    note: "Storms hit. We bent, we struggled, but we never let go of the anchor.",
    gradient: "linear-gradient(135deg, #3d0c26, #b52f63)"
  },
  {
    date: "2021",
    title: "Strong Bond",
    quote: "We made it through everything. Together. Always together.",
    note: "Rebuilt stronger. The cracks filled with gold. We became undeniably sure of us.",
    gradient: "linear-gradient(135deg, #5c1439, #d13875)"
  },
  {
    date: "2024",
    title: "Still Together ❤️",
    quote: "Eight years later, and you still make me nervous in the best way.",
    note: "The journey continues. Every day, I choose you over again.",
    gradient: "linear-gradient(135deg, #7a1b4c, #e8526a)"
  }
];

export function Timeline() {
  return (
    <div className="relative w-full max-w-5xl mx-auto py-24 px-4 md:px-8">
      {/* Center Line */}
      <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-primary/50 to-transparent animate-pulse-glow" />

      <div className="relative flex flex-col gap-16 md:gap-32">
        {MILESTONES.map((milestone, i) => {
          const position = i % 2 === 0 ? "left" : "right";

          return (
            <div key={i} className="relative flex items-center justify-start md:justify-center w-full">
              {/* Connector Dot */}
              <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background shadow-[0_0_15px_rgba(232,82,106,0.6)] z-20" />

              {/* Desktop layout wrapper */}
              <div className="w-full flex md:block pl-12 md:pl-0">
                <div className={`w-full md:w-1/2 ${position === 'left' ? 'md:pr-16 md:text-right' : 'md:ml-auto md:pl-16'}`}>
                  <FlipCard
                    index={i}
                    position={position}
                    {...milestone}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
