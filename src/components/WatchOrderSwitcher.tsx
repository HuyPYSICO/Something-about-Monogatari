import { WATCH_ORDERS, type WatchOrderId } from '../data/monogatari-catalog';
import { getUiText, WATCH_ORDER_TRANSLATIONS_EN, type UiLanguage } from '../lib/i18n';

interface WatchOrderSwitcherProps {
  value: WatchOrderId;
  lang: UiLanguage;
  onChange: (order: WatchOrderId) => void;
  compact?: boolean;
}

export function WatchOrderSwitcher({
  value,
  lang,
  onChange,
  compact = false,
}: WatchOrderSwitcherProps) {
  const t = getUiText(lang);
  const rawActive = WATCH_ORDERS.find((o) => o.id === value) ?? WATCH_ORDERS[0];
  const activeInfo =
    lang === 'en' ? { ...rawActive, ...WATCH_ORDER_TRANSLATIONS_EN[rawActive.id] } : rawActive;

  if (compact) {
    return (
      <div className="space-y-2">
        <div className="text-xs font-mono text-[#F5F5F0]/60">{t.orderSection.autoNextTitle}</div>
        <div
          role="tablist"
          aria-label={t.orderSection.title}
          className="grid grid-cols-3 border border-[#F5F5F0]/15 bg-[#121212]"
        >
          {WATCH_ORDERS.map((order) => {
            const selected = order.id === value;
            const localized =
              lang === 'en' ? WATCH_ORDER_TRANSLATIONS_EN[order.id] : order;
            const compactLabel =
              lang === 'vi' && order.id === 'chronological'
                ? 'Niên đại'
                : localized.shortName;
            return (
              <button
                key={order.id}
                role="tab"
                aria-selected={selected}
                aria-label={localized.name}
                type="button"
                onClick={() => onChange(order.id)}
                className={`px-1.5 py-2 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'bg-[#D90429] text-[#F5F5F0] font-semibold'
                    : 'text-[#F5F5F0]/70 hover:text-[#F5F5F0] hover:bg-[#1B1B1B]'
                }`}
              >
                {compactLabel}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <section
      id="watch-order-section"
      aria-labelledby="watch-order-heading"
      className="border-y border-[#F5F5F0]/12 bg-[#0F0F0F] py-8"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-6">
          <div>
            <p className="text-xs font-mono tracking-wider text-[#E0A800] mb-2">
              {t.orderSection.kicker}
            </p>
            <h2 id="watch-order-heading" className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F5F0]">
              {t.orderSection.title}
            </h2>
          </div>
          <p className="max-w-xl text-sm text-[#F5F5F0]/70 leading-relaxed">
            {activeInfo.description}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.orderSection.title}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {WATCH_ORDERS.map((order, idx) => {
            const selected = order.id === value;
            const localized =
              lang === 'en' ? WATCH_ORDER_TRANSLATIONS_EN[order.id] : order;
            return (
              <button
                key={order.id}
                role="tab"
                aria-selected={selected}
                type="button"
                onClick={() => onChange(order.id)}
                className={`text-left p-5 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E0A800] ${
                  selected
                    ? 'bg-[#F5F5F0] text-[#0A0A0A] border-[#F5F5F0]'
                    : 'bg-[#141414] text-[#F5F5F0] border-[#F5F5F0]/15 hover:border-[#F5F5F0]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="font-mono text-xs font-semibold opacity-75">
                    0{idx + 1} · {localized.badge}
                  </span>
                  <span
                    className={`font-mono text-xs ${
                      selected ? 'text-[#D90429] font-semibold' : 'text-[#F5F5F0]/45'
                    }`}
                  >
                    {selected ? t.orderSection.active : t.orderSection.select}
                  </span>
                </div>
                <div className="font-display text-xl font-semibold leading-snug mb-1.5">
                  {localized.name}
                </div>
                <p className={`text-xs leading-relaxed ${selected ? 'text-[#0A0A0A]/75' : 'text-[#F5F5F0]/65'}`}>
                  {localized.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
