import { IPadFrame, IPhoneFrame, MacBookFrame } from "./DeviceFrames";

// One column per platform, iPhone and iPad sharing one: a screenshot of what
// differs there, then the same spec rows for each so they read across as a
// comparison. `memory` is one device and a main-list model the app's fit
// check admits on it (ModelConfiguration.fitsRAM), with the catalog's
// resident size as `weights`. Check both when the catalog or the fit rule
// changes.
const DEVICES = [
  {
    name: "iPhone & iPad",
    requires: "iPhone 13 or newer, iPad A14 or M1 or newer",
    specs: [["RAM", "4-16 GB"]],
    memory: { ram: 12, device: "12 GB iPad", model: "Bonsai 2.5 27B", weights: 7.15 },
    caption:
      "Bonsai 2.5 27B is Qwen3.8 27B with ternary weights: 7.2 GB in memory, against 18.1 GB for the same model at 4-bit. That is what puts a 27B model on a 12 GB iPad.",
    // iPhone on the left at 80% of the iPad's height, drawn over it; the
    // outline parts the two bezels.
    frame: (
      <div className="flex w-full max-w-[232px] items-end">
        <IPhoneFrame
          src="/images/home-iphone-chat"
          height={2609}
          alt="Enigmus on iPhone - a chat about Euler's formula with the bundled Bonsai 2 2B, and the Fast toggle in the message bar"
          sizes="90px"
          className="relative z-10 !ml-0 !mr-[-17.4%] w-[38.6%] shrink-0 [&>div]:[outline:3px_solid_var(--bg)]"
        />
        <IPadFrame
          src="/images/home-ipad-models"
          alt="Enigmus on iPad - the model list on a 12 GB device: the bundled Bonsai 2 2B and six models to install, each with its score, and Bonsai 2.5 27B marked Most capable download"
          sizes="182px"
          className="!mx-0 w-[78.6%] shrink-0"
        />
      </div>
    ),
  },
  {
    name: "Mac",
    requires: "Apple silicon",
    specs: [["RAM", "8 GB and up"]],
    memory: { ram: 24, device: "24 GB Mac", model: "Qwen4 35B-A3B oQ3e", weights: 15.51 },
    caption:
      "A Mac has room for the 4-bit Qwen3.8 27B, and for Qwen4 35B-A3B in mixed 3- to 8-bit weights. Its 12 GB of n-gram tables stay on disk, so the 30.9 GB download holds 15.5 GB in memory, and each token reads 3B of its 35B parameters.",
    // As tall as the iPad.
    frame: (
      <MacBookFrame
        src="/images/home-mac-chat"
        height={1150}
        alt="Enigmus on Mac - a chat about Euler's formula with the bundled Bonsai 2 2B, and the Think chip in the message bar"
        sizes="393px"
        className="w-full max-w-[393px]"
      />
    ),
  },
];

// A device's RAM split the way the app's fit rule sees it: the fit rule's
// ceiling is min(0.8 x RAM, RAM - 2) GB (MemoryBudget.maxModelDiskSize, before
// its / 1.2), so what is above it goes to the system and what the model's
// weights leave under it to the KV cache. Rounded to 0.1 GB, with the KV cache
// taking the remainder so the three add up to the RAM.
const memorySplit = ({ ram, weights }) => {
  const round = (n) => Number(n.toFixed(1));
  const model = round(weights);
  const system = round(ram - Math.min(0.8 * ram, ram - 2));
  return [
    { label: "Model weights", gb: model, color: "bg-[var(--text-faint)]" },
    {
      label: "KV cache (up to)",
      gb: round(ram - model - system),
      color: "bg-brand",
    },
    { label: "System", gb: system, color: "bg-[var(--text-faint)] opacity-30" },
  ];
};

const gb = (n) => `${n} GB`;

const MemoryBar = ({ memory }) => {
  const [weights, kv, system] = memorySplit(memory);
  const width = (part) => ({ width: `${(part.gb / memory.ram) * 100}%` });
  return (
    <>
      <div aria-hidden="true" className="mt-2.5 flex h-1.5 gap-[2px]">
        <div className={`rounded-[2px] ${weights.color}`} style={width(weights)} />
        <div className={`rounded-[2px] ${kv.color}`} style={width(kv)} />
        <div className={`min-w-0 flex-1 rounded-[2px] ${system.color}`} />
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[var(--text-dim)]">
        {[weights, kv, system].map((part) => (
          <li key={part.label} className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${part.color}`} />
            {part.label}
            <span className="font-medium text-[var(--text)]">
              {gb(part.gb)}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
};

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
      {DEVICES.map(({ name, requires, specs, memory, caption, frame }) => (
        <div key={name} className="bg-[var(--bg)] px-4 pb-8 pt-10 md:px-6">
          <div className="mb-8 flex h-[242px] items-end justify-center">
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
            <div className="grid grid-cols-[auto_1fr] gap-x-4 border-b border-[var(--border)] pb-3 pt-2">
              <dt className="text-[var(--text-faint)]">On a {memory.device}</dt>
              <dd className="text-right font-medium text-[var(--text-dim)]">
                {memory.model}
              </dd>
              <dd className="col-span-2">
                <MemoryBar memory={memory} />
              </dd>
            </div>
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
