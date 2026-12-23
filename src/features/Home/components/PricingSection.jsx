import React from 'react';
import { Link } from 'react-router-dom';
import { featureGroups, plans } from '../data/pricingData.js';

const visiblePlans = plans.filter((plan) => plan.visible);
const visibleFeatureGroups = featureGroups
  .map((group) => ({
    ...group,
    features: group.features.filter((feature) => feature.visible),
  }))
  .filter((group) => group.features.length > 0);

const desktopColumns = `minmax(0, 1.65fr) repeat(${visiblePlans.length}, minmax(0, 1fr))`;

function PlanButton({ plan }) {
  return (
    <Link
      className={`inline-flex min-h-10 w-full items-center justify-center rounded-xl px-3 text-center text-xs font-bold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070d1a] ${
        plan.popular
          ? 'bg-gradient-to-r from-[#ff9a4d] to-[#ff3d6e] text-white shadow-lg shadow-pink-950/25 hover:brightness-110'
          : 'border border-white/15 bg-white/[0.06] text-white hover:border-white/30 hover:bg-white/10'
      }`}
      to={plan.buttonLink}
    >
      {plan.buttonText}
    </Link>
  );
}

function PlanPrice({ plan }) {
  return (
    <div className="mt-3 min-h-[76px]">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-2xl font-extrabold tracking-tight text-white">{plan.price}</span>
        {plan.billingText && <span className="text-xs text-slate-400">{plan.billingText}</span>}
      </div>
      <p className="mt-2 min-h-5 text-xs text-slate-300">{plan.description}</p>
    </div>
  );
}

function Availability({ included }) {
  return (
    <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${included ? 'bg-emerald-400/15 text-emerald-300' : 'text-slate-500'}`}>
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
        {included ? (
          <path d="m4 10 4 4 8-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M4 10h12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        )}
      </svg>
      <span className="sr-only">{included ? 'Included' : 'Not included'}</span>
    </span>
  );
}

function FeatureList({ plan }) {
  return (
    <div className="mt-6 space-y-5">
      {visibleFeatureGroups.map((group) => (
        <section key={group.name}>
          <h4 className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#ff9a4d]">{group.name}</h4>
          <ul className="space-y-2.5">
            {group.features.map((feature) => {
              const included = feature.planIds.includes(plan.id);
              return (
                <li key={feature.id} className="flex items-start gap-2.5 text-xs leading-5 text-slate-300">
                  <Availability included={included} />
                  <span>{feature.name}</span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function MobilePlanCard({ plan }) {
  return (
    <article className={`rounded-2xl border p-5 ${plan.popular ? 'border-pink-400/70 bg-[#151322]' : 'border-white/10 bg-[#111827]'}`}>
      <div className="flex min-h-[230px] flex-col">
        <div className="flex min-h-7 items-start justify-between gap-3">
          <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-slate-200">{plan.name}</h3>
          {plan.popular && <span className="shrink-0 rounded-full bg-gradient-to-r from-[#ff9a4d] to-[#ff3d6e] px-3 py-1 text-[10px] font-extrabold tracking-widest text-white">POPULAR</span>}
        </div>
        <PlanPrice plan={plan} />
        <div className="mt-auto pt-4"><PlanButton plan={plan} /></div>
      </div>
      <FeatureList plan={plan} />
    </article>
  );
}

function DesktopPlanHeader({ plan }) {
  return (
    <div className={`flex h-[218px] flex-col rounded-2xl border p-4 ${plan.popular ? 'border-pink-400/80 bg-[#151322] shadow-[0_0_24px_rgba(109,93,252,0.12)]' : 'border-white/10 bg-[#111827]'}`}>
      <div className="flex min-h-7 items-start justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-200">{plan.name}</h3>
        {plan.popular && <span className="shrink-0 rounded-full bg-gradient-to-r from-[#ff9a4d] to-[#ff3d6e] px-2 py-1 text-[9px] font-extrabold tracking-widest text-white">POPULAR</span>}
      </div>
      <PlanPrice plan={plan} />
      <div className="mt-auto"><PlanButton plan={plan} /></div>
    </div>
  );
}

export default function PricingSection() {
  return (
    <section id="pricing" className="scroll-mt-20 bg-[#F7F8FA] px-4 py-10 sm:px-6 lg:py-12">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-white/10 bg-[#070d1a] px-4 py-7 shadow-2xl shadow-slate-900/10 sm:px-6 sm:py-8 lg:px-8 lg:py-9">
        <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full bg-[#6d5dfc]/20 blur-[110px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -right-24 h-96 w-96 rounded-full bg-[#ff6b35]/15 blur-[120px]" />
        <div className="relative">
          <header className="mx-auto mb-5 text-center">
            <p className="mb-1.5 text-[11px] font-bold tracking-[0.22em] text-[#ff9a4d]">HONEST PRICING</p>
            <h2 className="fd whitespace-normal text-3xl font-black leading-tight text-white md:whitespace-nowrap md:text-4xl">
              Grow freely.{' '}
              <span className="bg-gradient-to-r from-[#ff9a4d] to-[#ff3d6e] bg-clip-text text-transparent">Pay fairly.</span>
            </h2>
            <p className="mt-2 text-sm leading-5 text-slate-300">No hidden fees. Clear plans for every team.</p>
          </header>

          <div
            className="pricing-scrollbox h-[70vh] min-h-[420px] overflow-x-hidden overflow-y-auto overscroll-y-auto rounded-2xl border border-white/15 bg-[#070d1a] p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff9a4d] sm:p-4"
            tabIndex={0}
            aria-label="Pricing plans and feature comparison. Scroll vertically to compare all features."
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#94a3b8 #111827', scrollbarGutter: 'stable' }}
          >
            <div className="space-y-4 lg:hidden">
              {visiblePlans.map((plan) => <MobilePlanCard key={plan.id} plan={plan} />)}
            </div>

            <div
              className="hidden lg:grid lg:items-start"
              role="table"
              aria-label="SamayaHR plans and feature comparison"
              aria-colcount={visiblePlans.length + 1}
              style={{ gridTemplateColumns: desktopColumns }}
            >
              <div className="sticky top-0 z-20 grid border-b border-white/10 bg-[#070d1a] pb-3" role="row" aria-rowindex={1} style={{ gridColumn: '1 / -1', gridTemplateColumns: desktopColumns }}>
                <div role="columnheader" className="flex min-h-[218px] items-end px-2 pb-5 text-lg font-bold text-white">Compare features</div>
                {visiblePlans.map((plan) => (
                  <div key={plan.id} role="columnheader" className="pt-1">
                    <DesktopPlanHeader plan={plan} />
                  </div>
                ))}
              </div>

              {visibleFeatureGroups.map((group, groupIndex) => (
                <React.Fragment key={group.name}>
                  <div role="row" aria-rowindex={groupIndex + 2} className="border-b border-white/10 px-2 pb-2 pt-5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#ff9a4d]" style={{ gridColumn: '1 / -1' }}>
                    <span role="rowheader">{group.name}</span>
                  </div>
                  {group.features.map((feature) => (
                    <div key={feature.id} role="row" className="grid min-h-[46px] items-center border-b border-white/[0.07] transition-colors hover:bg-white/[0.025]" style={{ gridColumn: '1 / -1', gridTemplateColumns: desktopColumns }}>
                      <div role="rowheader" className="px-2 py-2 text-xs font-medium leading-5 text-slate-300">{feature.name}</div>
                      {visiblePlans.map((plan) => (
                        <div key={plan.id} role="cell" className={`flex h-full items-center justify-center px-2 py-2 ${plan.popular ? 'bg-white/[0.035]' : ''}`}>
                          <Availability included={feature.planIds.includes(plan.id)} />
                        </div>
                      ))}
                    </div>
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
          <p className="mt-3 text-center text-[11px] text-slate-400">* Local taxes will be charged in addition.</p>
        </div>
      </div>
      <style>{`
        .pricing-scrollbox::-webkit-scrollbar { width: 8px; }
        .pricing-scrollbox::-webkit-scrollbar-track { background: #111827; border-radius: 999px; }
        .pricing-scrollbox::-webkit-scrollbar-thumb { background: #94a3b8; border: 2px solid #111827; border-radius: 999px; }
        .pricing-scrollbox::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </section>
  );
}