import { IPadFrame, IPhoneFrame, MacBookFrame } from "./DeviceFrames";

// One column per platform, iPhone and iPad sharing one: a screenshot of what
// differs there, then the same spec rows for each so they read across as a
// comparison. "Model budget" is the install list's fit rule in the app,
// min(0.8 x RAM, RAM - 2) / 1.2 GB of weights (MemoryBudget.maxModelDiskSize),
// and moves when that rule does.
const DEVICES = [
  {
    name: "iPhone & iPad",
    requires: "iPhone 13 or newer, iPad A14 or M1 or newer",
    specs: [
      ["RAM", "4-16 GB"],
      ["Model budget", "1.7-10.7 GB"],
    ],
    caption:
      "New chats start in fast mode: at iPhone and iPad decode speeds a reasoning preamble would be most of the wait for a first reply, so thinking is one tap away. The model list checks every row against the device's RAM and greys out the ones that don't fit as Not enough RAM.",
    // iPhone on the left at 80% of the iPad's height, drawn over it; the
    // outline parts the two bezels.
    frame: (
      <div className="flex w-full max-w-[290px] items-end">
        <IPhoneFrame
          src="/images/home-iphone-chat"
          height={2609}
          alt="Enigmus on iPhone - a chat about Euler's formula, with the Fast chip in the message bar"
          sizes="112px"
          className="relative z-10 !ml-0 !mr-[-17.4%] w-[38.6%] shrink-0 [&>div]:[outline:3px_solid_var(--bg)]"
        />
        <IPadFrame
          src="/images/home-ipad-models"
          alt="Enigmus on iPad - the model list on a 12 GB device, with Gemma 4 12B and larger rows greyed out as Not enough RAM"
          sizes="228px"
          className="!mx-0 w-[78.6%] shrink-0"
        />
      </div>
    ),
  },
  {
    name: "Mac",
    requires: "Apple silicon",
    specs: [
      ["RAM", "8 GB and up"],
      ["Model budget", "5 GB and up"],
    ],
    caption:
      "New chats think by default, since a Mac decodes fast enough to afford it. Models whose weights pass 10.7 GB, the largest in the list, fit no iPhone or iPad, so they run only on a Mac.",
    frame: (
      <MacBookFrame
        src="/images/home-mac-chat"
        height={1150}
        alt="Enigmus on Mac - a chat about Euler's formula, with the Think chip in the message bar"
        sizes="340px"
        className="w-full max-w-[340px]"
      />
    ),
  },
];

const DeviceShowcase = () => (
  <section className="mx-auto max-w-[1200px] px-4 pt-14 md:px-8 md:pt-20">
    <div className="mb-8 max-w-[680px]">
      <h2 className="text-[20px] font-semibold tracking-[-0.01em]">
        One engine, sized to each device&apos;s memory
      </h2>
      <p className="mt-2 text-[15px] leading-[1.65] text-[var(--text-muted)]">
        Enigmus runs the same MLX engine on iPhone, iPad and Mac. What changes
        is how much memory a model can take: the model list accepts a model
        when its weights fit in about two-thirds of the device&apos;s RAM,
        leaving the rest to the system and to the KV cache that grows with
        each conversation.
      </p>
    </div>
    <div className="grid gap-px border-y border-[var(--border)] bg-[var(--border)] lg:grid-cols-2">
      {DEVICES.map(({ name, requires, specs, caption, frame }) => (
        <div key={name} className="bg-[var(--bg)] px-4 pb-8 pt-10 md:px-6">
          <div className="mb-8 flex h-[300px] items-end justify-center">
            {frame}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 className="text-[15px] font-semibold">{name}</h3>
            <span className="font-mono text-[11.5px] text-[var(--text-faint)]">
              {requires}
            </span>
          </div>
          <dl className="mt-3 border-t border-[var(--border)] text-[13px]">
            {specs.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-[var(--border)] py-2"
              >
                <dt className="shrink-0 text-[var(--text-faint)]">{label}</dt>
                <dd className="text-right font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[13px] leading-[1.6] text-[var(--text-dim)]">
            {caption}
          </p>
        </div>
      ))}
    </div>
  </section>
);

export default DeviceShowcase;
