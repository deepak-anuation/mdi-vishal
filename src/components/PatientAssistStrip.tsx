const PATIENT_OUTCOMES = [
  {
    step: '01',
    title: 'In emergencies',
   
  },
  {
    step: '02',
    title: 'With better medicine delivery',
   
  },
  {
    step: '03',
    title: 'Reduced side effects',
  },
  {
    step: '04',
    title: 'Compliance with best practice',
  },
  {
    step: '05',
    title: 'Reduced additional costs',
  },
];

export default function PatientAssistStrip() {
  return (
    <section
      id="innovation"
      aria-labelledby="patient-assist-heading"
      className="scroll-mt-16 bg-[#EFF6F8] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#0B8F81] mb-2">
              Patient-Centered Clinical Value
            </p>
            <h2
              id="patient-assist-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#162768] text-balance"
            >
              This low-cost solution will assist patients:
            </h2>
          </div>
         
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#D8E4EE] rounded-xl border border-[#D8E4EE] bg-white sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-5">
          {PATIENT_OUTCOMES.map((item) => (
            <div
              key={item.step}
              className="flex flex-col justify-between p-6 transition-colors hover:bg-[#F5FAFB]"
            >
              <div>
                <span className="font-serif text-sm italic text-[#0B8F81] tabular-nums block mb-3">
                  [{item.step}]
                </span>
                <h3 className="font-display text-base font-bold leading-snug text-[#162768] mb-2">
                  {item.title}
                </h3>
              </div>
             
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
