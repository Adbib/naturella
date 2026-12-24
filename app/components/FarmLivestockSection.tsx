import {
  ArrowDownCircle,
  ArrowUpCircle,
  Bell,
  CheckCircle2,
  ClipboardList,
  Minus,
  Plus,
  Syringe,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useFetcher } from "react-router";
import type { Language } from "../i18n/translations";
import {
  getUpcomingLivestockReminders,
  LIVESTOCK_SPECIES,
  livestockCopy,
  SPECIES_EMOJI,
  type LivestockEventItem,
  type LivestockEventType,
  type LivestockGroupItem,
  type LivestockSpecies,
} from "../lib/livestock";

interface FarmLivestockSectionProps {
  lang: Language;
  defaultRegion: string | null;
  groups: LivestockGroupItem[];
  events: LivestockEventItem[];
}

type LedgerMode = "expense" | "sale" | "care";

const MODE_TYPES: Record<LedgerMode, LivestockEventType[]> = {
  expense: ["feed", "purchase", "vet", "other"],
  sale: ["sale", "milk_eggs"],
  care: ["vaccination", "birth", "death", "vet"],
};

export function FarmLivestockSection({
  lang,
  defaultRegion,
  groups,
  events,
}: FarmLivestockSectionProps) {
  const t = livestockCopy[lang];
  const groupFetcher = useFetcher<{ ok?: boolean; livestockError?: string }>();
  const eventFetcher = useFetcher<{
    ok?: boolean;
    livestockSaved?: boolean;
    livestockError?: string;
  }>();

  const [selectedSpecies, setSelectedSpecies] =
    useState<LivestockSpecies>("sheep");
  const [ledgerMode, setLedgerMode] = useState<LedgerMode>("expense");
  const [selectedGroupId, setSelectedGroupId] = useState<string>(
    groups[0]?.id ?? ""
  );
  const [eventType, setEventType] = useState<LivestockEventType>("feed");
  const [showSaved, setShowSaved] = useState(false);

  const eventFormRef = useRef<HTMLFormElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const lastSavedRef = useRef<unknown>(null);

  useEffect(() => {
    if (!groups.some((g) => g.id === selectedGroupId)) {
      setSelectedGroupId(groups[0]?.id ?? "");
    }
  }, [groups, selectedGroupId]);

  useEffect(() => {
    if (
      eventFetcher.state === "idle" &&
      eventFetcher.data?.ok &&
      eventFetcher.data.livestockSaved &&
      eventFetcher.data !== lastSavedRef.current
    ) {
      lastSavedRef.current = eventFetcher.data;
      eventFormRef.current?.reset();
      setShowSaved(true);
      const timer = window.setTimeout(() => setShowSaved(false), 3000);
      return () => window.clearTimeout(timer);
    }
  }, [eventFetcher.state, eventFetcher.data]);

  const groupMap = useMemo(
    () => new Map(groups.map((g) => [g.id, g])),
    [groups]
  );
  const reminders = getUpcomingLivestockReminders(events);

  const { totalCost, totalRevenue, perGroupTotals } = useMemo(() => {
    let cost = 0;
    let rev = 0;
    const perGroup = new Map<string, { cost: number; revenue: number }>();

    for (const ev of events) {
      cost += ev.costMad;
      rev += ev.revenueMad;
      const cur = perGroup.get(ev.groupId) ?? { cost: 0, revenue: 0 };
      cur.cost += ev.costMad;
      cur.revenue += ev.revenueMad;
      perGroup.set(ev.groupId, cur);
    }

    return { totalCost: cost, totalRevenue: rev, perGroupTotals: perGroup };
  }, [events]);

  const netBalance = totalRevenue - totalCost;

  const switchMode = (nextMode: LedgerMode, targetGroupId?: string) => {
    setLedgerMode(nextMode);
    setEventType(MODE_TYPES[nextMode][0]);
    if (targetGroupId) {
      setSelectedGroupId(targetGroupId);
    }
    setShowSaved(false);
    if (targetGroupId) {
      eventFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      window.setTimeout(() => titleInputRef.current?.focus(), 250);
    }
  };

  const titlePlaceholder =
    ledgerMode === "sale"
      ? t.titlePlaceholderSale
      : ledgerMode === "care"
        ? t.titlePlaceholderCare
        : t.titlePlaceholderExpense;

  const isSubmittingEvent = eventFetcher.state !== "idle";

  return (
    <div className="space-y-8">
      {/* Livestock Financial Summary Strip */}
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-clay/30 bg-red-50/50 p-4">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-clay">
            <ArrowDownCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t.groupExpenses}</span>
          </dt>
          <dd className="mt-1 font-serif text-2xl font-semibold text-red-950">
            {totalCost.toFixed(0)} {t.currency}
          </dd>
        </div>
        <div className="rounded-2xl border border-emerald-700/25 bg-emerald-50/50 p-4">
          <dt className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
            <ArrowUpCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t.groupRevenue}</span>
          </dt>
          <dd className="mt-1 font-serif text-2xl font-semibold text-emerald-950">
            {totalRevenue.toFixed(0)} {t.currency}
          </dd>
        </div>
        <div className="rounded-2xl border border-gold/45 bg-parchment/70 p-4">
          <dt className="text-xs font-semibold text-gold-muted">
            {t.groupNet}
          </dt>
          <dd className="mt-1 font-serif text-2xl font-semibold text-forest">
            {netBalance >= 0 ? "+" : ""}
            {netBalance.toFixed(0)} {t.currency}
          </dd>
        </div>
      </dl>

      {/* Upcoming Vaccination / Vet Reminders */}
      {reminders.length > 0 && (
        <section
          aria-labelledby="livestock-reminders-title"
          className="rounded-2xl border border-amber-700/30 bg-amber-50 p-5"
        >
          <div className="flex items-center gap-2 text-amber-950">
            <Bell className="h-4 w-4 text-amber-700" aria-hidden="true" />
            <h2
              id="livestock-reminders-title"
              className="font-serif text-lg font-semibold"
            >
              {t.remindersTitle}
            </h2>
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {reminders.map((ev) => {
              const grp = groupMap.get(ev.groupId);
              return (
                <li
                  key={ev.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-amber-700/20 bg-white px-3.5 py-2.5 text-xs text-amber-950"
                >
                  <div className="flex items-center gap-2">
                    <Syringe
                      className="h-3.5 w-3.5 shrink-0 text-amber-700"
                      aria-hidden="true"
                    />
                    <span>
                      <strong>{grp ? grp.name : ""}</strong> — {ev.title}
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold text-amber-800">
                    {t.dueLabel}{" "}
                    {ev.nextDueDate
                      ? new Date(ev.nextDueDate).toLocaleDateString()
                      : ""}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Groups Add Form & Cards */}
      <div className="grid gap-8 lg:grid-cols-12">
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-beige bg-white p-5 shadow-xs sm:p-6">
            <h2 className="font-serif text-xl font-semibold text-forest">
              {t.addGroupTitle}
            </h2>

            <groupFetcher.Form method="post" className="mt-4 space-y-3">
              <input type="hidden" name="intent" value="add_livestock" />
              <input
                type="hidden"
                name="region"
                value={defaultRegion || "marrakech_safi"}
              />
              <input type="hidden" name="species" value={selectedSpecies} />

              <div>
                <p className="mb-1.5 text-xs font-semibold text-earth">
                  {t.speciesLabel}
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
                  {LIVESTOCK_SPECIES.map((sp) => {
                    const active = selectedSpecies === sp;
                    return (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setSelectedSpecies(sp)}
                        className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "border-forest bg-forest text-ivory"
                            : "border-beige bg-ivory text-earth hover:border-gold"
                        }`}
                      >
                        <span aria-hidden="true">{SPECIES_EMOJI[sp]}</span>
                        <span className="truncate">{t.species[sp]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-earth">
                  {t.nameLabel}
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  maxLength={80}
                  placeholder={t.namePlaceholder}
                  className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-earth">
                    {t.countLabel}
                  </label>
                  <input
                    type="number"
                    name="count"
                    min="0"
                    defaultValue="1"
                    required
                    className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-earth">
                    {t.breedLabel}
                  </label>
                  <input
                    type="text"
                    name="breed"
                    maxLength={60}
                    placeholder={t.breedPlaceholder}
                    className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                  />
                </div>
              </div>

              {groupFetcher.data && !groupFetcher.data.ok && (
                <p
                  role="alert"
                  className="rounded-xl border border-clay/35 bg-red-50 px-3 py-2 text-xs text-red-950"
                >
                  {t.saveError}
                </p>
              )}

              <button
                type="submit"
                className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.addGroupButton}</span>
              </button>
            </groupFetcher.Form>
          </div>
        </section>

        <section className="lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-forest">
            {t.title}
          </h2>
          <p className="mt-1 mb-4 text-xs text-olive">{t.subtitle}</p>

          {groups.length === 0 ? (
            <p className="rounded-2xl border border-beige bg-white p-6 text-sm text-olive">
              {t.emptyGroups}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {groups.map((grp) => {
                const unit =
                  grp.species === "beehive" ? t.hiveUnit : t.headUnit;
                const totals = perGroupTotals.get(grp.id) ?? {
                  cost: 0,
                  revenue: 0,
                };
                return (
                  <article
                    key={grp.id}
                    className="flex flex-col justify-between rounded-2xl border border-beige bg-white p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-3">
                          <span
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-beige bg-parchment text-2xl"
                            aria-hidden="true"
                          >
                            {SPECIES_EMOJI[grp.species]}
                          </span>
                          <div>
                            <h3 className="font-serif text-xl font-semibold text-forest">
                              {grp.name}
                            </h3>
                            <p className="text-xs text-olive">
                              {t.species[grp.species]}
                              {grp.breed ? ` • ${grp.breed}` : ""}
                            </p>
                          </div>
                        </div>

                        <groupFetcher.Form method="post">
                          <input
                            type="hidden"
                            name="intent"
                            value="delete_livestock"
                          />
                          <input type="hidden" name="groupId" value={grp.id} />
                          <button
                            type="submit"
                            aria-label={t.deleteButton}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-olive hover:bg-parchment hover:text-clay"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </groupFetcher.Form>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-beige pt-3">
                        <p className="font-serif text-2xl font-semibold text-forest">
                          {grp.count}{" "}
                          <span className="font-sans text-xs font-medium text-olive">
                            {unit}
                          </span>
                        </p>

                        <div className="flex items-center gap-1.5">
                          <groupFetcher.Form method="post">
                            <input
                              type="hidden"
                              name="intent"
                              value="update_livestock_count"
                            />
                            <input
                              type="hidden"
                              name="groupId"
                              value={grp.id}
                            />
                            <input type="hidden" name="delta" value="-1" />
                            <button
                              type="submit"
                              aria-label="-1"
                              disabled={grp.count <= 0}
                              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-beige bg-ivory text-forest hover:border-gold disabled:opacity-40"
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </groupFetcher.Form>
                          <groupFetcher.Form method="post">
                            <input
                              type="hidden"
                              name="intent"
                              value="update_livestock_count"
                            />
                            <input
                              type="hidden"
                              name="groupId"
                              value={grp.id}
                            />
                            <input type="hidden" name="delta" value="1" />
                            <button
                              type="submit"
                              aria-label="+1"
                              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-forest bg-forest text-ivory hover:bg-forest-deep"
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </groupFetcher.Form>
                        </div>
                      </div>

                      {(totals.cost > 0 || totals.revenue > 0) && (
                        <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                          <span className="text-clay">
                            -{totals.cost.toFixed(0)} {t.currency}
                          </span>
                          <span className="text-emerald-800">
                            +{totals.revenue.toFixed(0)} {t.currency}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Quick Expense & Sale shortcuts right on each animal card */}
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-beige pt-3">
                      <button
                        type="button"
                        onClick={() => switchMode("expense", grp.id)}
                        className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-clay/35 bg-red-50/70 px-3 py-1 text-xs font-semibold text-red-950 transition-colors hover:bg-red-100"
                      >
                        {t.quickExpense}
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode("sale", grp.id)}
                        className="inline-flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-1 rounded-full border border-emerald-700/35 bg-emerald-50/70 px-3 py-1 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-100"
                      >
                        {t.quickSale}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Livestock Expenses, Sales & Care Ledger (matches agriculture layout) */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-beige bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-2">
            <ClipboardList
              className="h-5 w-5 text-gold-muted"
              aria-hidden="true"
            />
            <h2 className="font-serif text-xl font-semibold text-forest">
              {t.eventsTitle}
            </h2>
          </div>

          {groups.length === 0 ? (
            <p className="mt-4 rounded-xl border border-amber-700/25 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
              {t.needGroupFirst}
            </p>
          ) : (
            <eventFetcher.Form
              ref={eventFormRef}
              method="post"
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                // Convert unsigned headCount input to signed delta for sales/losses vs purchases/births
                const form = e.currentTarget;
                const rawQtyEl = form.elements.namedItem(
                  "qtyAbs"
                ) as HTMLInputElement | null;
                const deltaEl = form.elements.namedItem(
                  "headCountDelta"
                ) as HTMLInputElement | null;
                if (rawQtyEl && deltaEl) {
                  const qty = Math.max(0, Math.round(Number(rawQtyEl.value || 0)));
                  const isNegative =
                    eventType === "sale" || eventType === "death";
                  deltaEl.value = String(
                    qty > 0 ? (isNegative ? -qty : qty) : 0
                  );
                }
              }}
            >
              <input type="hidden" name="intent" value="add_livestock_event" />
              <input type="hidden" name="headCountDelta" defaultValue="0" />

              {/* Clear Expense / Sale / Care Mode Switcher */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-beige bg-parchment/70 p-1">
                {(
                  [
                    {
                      id: "expense" as const,
                      label: t.modeExpense,
                      activeClass: "bg-clay text-white",
                    },
                    {
                      id: "sale" as const,
                      label: t.modeSale,
                      activeClass: "bg-emerald-700 text-white",
                    },
                    {
                      id: "care" as const,
                      label: t.modeCare,
                      activeClass: "bg-forest text-ivory",
                    },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => switchMode(mode.id)}
                    className={`min-h-10 cursor-pointer rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${
                      ledgerMode === mode.id
                        ? mode.activeClass
                        : "text-earth hover:bg-white/80"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-earth">
                    {t.groupLabel}
                  </label>
                  <select
                    name="groupId"
                    required
                    value={selectedGroupId}
                    onChange={(e) => setSelectedGroupId(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                  >
                    {groups.map((grp) => (
                      <option key={grp.id} value={grp.id}>
                        {SPECIES_EMOJI[grp.species]} {grp.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-earth">
                    {t.eventTypeLabel}
                  </label>
                  <select
                    name="type"
                    value={eventType}
                    onChange={(e) =>
                      setEventType(e.target.value as LivestockEventType)
                    }
                    className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                  >
                    {MODE_TYPES[ledgerMode].map((typeKey) => (
                      <option key={typeKey} value={typeKey}>
                        {t.eventTypes[typeKey]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-earth">
                  {t.eventTitleLabel}
                </label>
                <input
                  ref={titleInputRef}
                  type="text"
                  name="title"
                  required
                  maxLength={120}
                  placeholder={titlePlaceholder}
                  className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {ledgerMode === "sale" ? (
                  <div key="sale-amount">
                    <label className="mb-1 block text-xs font-semibold text-emerald-900">
                      {t.revenueLabel}
                    </label>
                    <input
                      type="number"
                      name="revenueMad"
                      min="0"
                      step="1"
                      required
                      placeholder={t.amountPlaceholder}
                      className="min-h-11 w-full rounded-xl border border-emerald-700/35 bg-emerald-50/40 px-3 py-2 text-sm font-semibold text-ink"
                    />
                    <input type="hidden" name="costMad" value="0" />
                  </div>
                ) : (
                  <div key={`cost-amount-${ledgerMode}`}>
                    <label className="mb-1 block text-xs font-semibold text-clay">
                      {t.costLabel}
                    </label>
                    <input
                      type="number"
                      name="costMad"
                      min="0"
                      step="1"
                      defaultValue={ledgerMode === "care" ? "0" : ""}
                      required={ledgerMode === "expense"}
                      placeholder={t.amountPlaceholder}
                      className="min-h-11 w-full rounded-xl border border-clay/35 bg-red-50/35 px-3 py-2 text-sm font-semibold text-ink"
                    />
                    <input type="hidden" name="revenueMad" value="0" />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-semibold text-earth">
                    {t.dateLabel}
                  </label>
                  <input
                    type="date"
                    name="date"
                    defaultValue={new Date().toISOString().slice(0, 10)}
                    className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                  />
                </div>
              </div>

              {(eventType === "sale" ||
                eventType === "purchase" ||
                eventType === "birth" ||
                eventType === "death") && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-earth">
                    {eventType === "sale" || eventType === "death"
                      ? t.soldCountHint
                      : t.boughtCountHint}
                  </label>
                  <input
                    type="number"
                    name="qtyAbs"
                    min="0"
                    step="1"
                    defaultValue="0"
                    className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                  />
                </div>
              )}

              {ledgerMode === "care" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-earth">
                    {t.nextDueLabel}
                  </label>
                  <input
                    type="date"
                    name="nextDueDate"
                    className="min-h-11 w-full rounded-xl border border-beige bg-ivory px-3 py-2 text-sm text-ink"
                  />
                </div>
              )}

              {eventFetcher.data && !eventFetcher.data.ok && (
                <p
                  role="alert"
                  className="rounded-xl border border-clay/35 bg-red-50 px-3 py-2 text-xs text-red-950"
                >
                  {t.saveError}
                </p>
              )}

              {showSaved && (
                <p
                  role="status"
                  className="flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{t.savedBadge}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmittingEvent}
                className={`flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                  ledgerMode === "sale"
                    ? "bg-emerald-700 text-white hover:bg-emerald-800"
                    : "bg-gold text-forest-deep hover:bg-forest hover:text-ivory"
                }`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.addEventButton}</span>
              </button>
            </eventFetcher.Form>
          )}
        </div>

        <div className="rounded-2xl border border-beige bg-white p-6 shadow-xs lg:col-span-7">
          {events.length === 0 ? (
            <p className="text-sm text-olive">{t.emptyEvents}</p>
          ) : (
            <ul className="divide-y divide-beige">
              {events.map((ev) => {
                const grp = groupMap.get(ev.groupId);
                return (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-forest">
                        {grp ? `${SPECIES_EMOJI[grp.species]} ` : ""}
                        {ev.title}
                      </p>
                      <p className="text-xs text-olive">
                        {t.eventTypes[ev.type]} • {grp?.name || ""} •{" "}
                        {new Date(ev.date).toLocaleDateString()}
                        {ev.headCountDelta !== 0
                          ? ` • ${ev.headCountDelta > 0 ? `+${ev.headCountDelta}` : ev.headCountDelta}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 text-xs font-semibold">
                      {ev.costMad > 0 && (
                        <span className="text-clay">
                          -{ev.costMad} {t.currency}
                        </span>
                      )}
                      {ev.revenueMad > 0 && (
                        <span className="text-emerald-800">
                          +{ev.revenueMad} {t.currency}
                        </span>
                      )}
                      <eventFetcher.Form method="post">
                        <input
                          type="hidden"
                          name="intent"
                          value="delete_livestock_event"
                        />
                        <input type="hidden" name="eventId" value={ev.id} />
                        <button
                          type="submit"
                          aria-label={t.deleteButton}
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-olive hover:bg-parchment hover:text-clay"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </eventFetcher.Form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
