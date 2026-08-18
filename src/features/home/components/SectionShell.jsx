export function SectionShell({ section, index }) {
  return (
    <section
      id={section.id}
      className="mx-auto grid h-screen w-full max-w-[93.75vw] grid-cols-1 items-center overflow-hidden border-b border-[#111]/12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(320px,0.55fr)] lg:gap-16 lg:px-10"
    >
      <div className="max-w-3xl">
        <div className="mb-9 flex items-center gap-4">
          <span className={`h-3 w-12 ${section.accent}`} />
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#111]/48">
            {section.eyebrow}
          </span>
        </div>

        <h1 className="max-w-[10ch] text-[clamp(4rem,12vw,11rem)] font-normal leading-[0.86] tracking-[-0.04em]">
          {section.title}
        </h1>

        <p className="mt-8 max-w-xl text-sm leading-6 text-[#111]/58 sm:text-base">
          {section.tone}
        </p>
      </div>

      <aside className="mt-14 hidden min-h-[62vh] border-l border-[#111]/12 pl-10 lg:block">
        <div className="sticky top-30">
          <div className="mb-7 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.08em] text-[#111]/45">
            <span>Module</span>
            <span>{String(index + 1).padStart(2, '0')}</span>
          </div>

          <div className="relative aspect-[4/5] overflow-hidden border border-[#111]/18 bg-[#f1f1f1]">
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(17,17,17,0.08)_1px,transparent_1px)] bg-[length:22px_22px]" />
            <div className={`absolute bottom-0 left-0 h-1/2 w-2/3 ${section.accent}`} />
            <div className="absolute right-8 top-8 h-28 w-28 rounded-full border border-[#111]/24" />
            <div className="absolute inset-x-8 bottom-8 h-20 border-t border-[#111]/25" />
          </div>
        </div>
      </aside>
    </section>
  )
}
