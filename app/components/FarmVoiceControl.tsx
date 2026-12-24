import {
  Check,
  Coins,
  Droplets,
  Leaf,
  Loader2,
  MapPin,
  Mic,
  Scissors,
  Sparkles,
  Sprout,
  Square,
  Trees,
  TrendingUp,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";
import { farmCopy, type ParcelActivityType } from "../i18n/farm";
import type { Language } from "../i18n/translations";
import type { FarmVoiceCommand } from "../lib/farm-voice.server";
import {
  livestockCopy,
  SPECIES_EMOJI,
  type LivestockGroupItem,
} from "../lib/livestock";
import {
  MOROCCO_REGION_LABELS,
  resolveCanonicalRegionId,
} from "../lib/morocco-regions";
import { speakTextAloud, stopSpeechAloud } from "../lib/speech.client";
import type { ParcelItem } from "./FarmLedgerView";

interface FarmVoiceControlProps {
  lang: Language;
  parcels: ParcelItem[];
  livestockGroups?: LivestockGroupItem[];
  isOnline: boolean;
}

type VoiceParseFetcherData =
  | { ok: true; voiceResult: FarmVoiceCommand }
  | { ok: false; voiceError?: "not_configured" | "rate_limited" | "upstream_failed" };

type SaveFetcherData = { ok: boolean };

function ActivityIcon({ type }: { type: ParcelActivityType }) {
  switch (type) {
    case "irrigation":
      return <Droplets className="h-6 w-6 text-sky-700" aria-hidden="true" />;
    case "pruning":
      return <Scissors className="h-6 w-6 text-amber-800" aria-hidden="true" />;
    case "fertilizing":
      return <Sparkles className="h-6 w-6 text-emerald-700" aria-hidden="true" />;
    case "spray":
      return <Leaf className="h-6 w-6 text-teal-700" aria-hidden="true" />;
    case "harvest":
      return <TrendingUp className="h-6 w-6 text-emerald-800" aria-hidden="true" />;
    default:
      return <Coins className="h-6 w-6 text-clay" aria-hidden="true" />;
  }
}

export function FarmVoiceControl({
  lang,
  parcels,
  livestockGroups = [],
  isOnline,
}: FarmVoiceControlProps) {
  const t = farmCopy[lang];
  const lt = livestockCopy[lang];
  const tv = t.voice;
  const parseFetcher = useFetcher<VoiceParseFetcherData>();
  const saveFetcher = useFetcher<SaveFetcherData>();

  const [recording, setRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [pendingCommand, setPendingCommand] = useState<FarmVoiceCommand | null>(
    null
  );
  const [selectedParcelId, setSelectedParcelId] = useState<string>("");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("");
  const [speaking, setSpeaking] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const lastParseRef = useRef<unknown>(null);
  const lastSaveRef = useRef<unknown>(null);
  const savedTimerRef = useRef<number | null>(null);

  const isUnderstanding = parseFetcher.state !== "idle";
  const isSaving = saveFetcher.state !== "idle";

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
      mediaRecorderRef.current?.stop();
      stopSpeechAloud();
    };
  }, []);

  const speak = (text: string) => {
    if (!text) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setSpeaking(true);
    speakTextAloud({
      text,
      lang,
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const toggleSpeak = (text: string) => {
    if (speaking) {
      stopSpeechAloud();
      setSpeaking(false);
      return;
    }
    speak(text);
  };

  // Handle parsed voice response from server
  useEffect(() => {
    if (
      parseFetcher.state === "idle" &&
      parseFetcher.data?.ok &&
      "voiceResult" in parseFetcher.data &&
      parseFetcher.data !== lastParseRef.current
    ) {
      lastParseRef.current = parseFetcher.data;
      const cmd = parseFetcher.data.voiceResult;
      setPendingCommand(cmd);
      setSavedBanner(false);

      if (cmd.kind === "add_activity") {
        setSelectedParcelId(cmd.activity.parcelId || parcels[0]?.id || "");
        setSelectedGroupId("");
      } else if (cmd.kind === "add_livestock_event") {
        setSelectedGroupId(
          cmd.livestockEvent.groupId || livestockGroups[0]?.id || ""
        );
        setSelectedParcelId("");
      } else {
        setSelectedParcelId("");
        setSelectedGroupId("");
      }
    }
  }, [parseFetcher.state, parseFetcher.data, parcels, livestockGroups]);

  // Handle save completion
  useEffect(() => {
    if (
      saveFetcher.state === "idle" &&
      saveFetcher.data?.ok &&
      saveFetcher.data !== lastSaveRef.current
    ) {
      lastSaveRef.current = saveFetcher.data;
      setPendingCommand(null);
      setSelectedParcelId("");
      setSelectedGroupId("");
      setSavedBanner(true);

      if (savedTimerRef.current) window.clearTimeout(savedTimerRef.current);
      savedTimerRef.current = window.setTimeout(() => {
        setSavedBanner(false);
      }, 5000);
    }
  }, [saveFetcher.state, saveFetcher.data]);

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const handleToggleRecording = async () => {
    setMicError(null);
    setSavedBanner(false);
    stopSpeechAloud();
    setSpeaking(false);

    if (recording) {
      stopRecording();
      return;
    }

    if (!isOnline) {
      setMicError(tv.offlineNotice);
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(tv.micUnavailable);
      return;
    }

    try {
      setPendingCommand(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredMime = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        const mime = recorder.mimeType || "audio/webm";
        const audioBlob = new Blob(chunksRef.current, { type: mime });
        if (audioBlob.size === 0) return;

        const formData = new FormData();
        formData.append("intent", "voice_parse");
        formData.append("audio", audioBlob, "farm-command.webm");
        formData.append("lang", lang);

        parseFetcher.submit(formData, {
          method: "post",
          encType: "multipart/form-data",
        });
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);

      // Cap at 20s to stay fast on rural 3G/4G connections
      timerRef.current = window.setTimeout(() => {
        stopRecording();
      }, 20000);
    } catch {
      setMicError(tv.micUnavailable);
      setRecording(false);
    }
  };

  const handleTapExample = (example: string) => {
    if (isUnderstanding || recording || !isOnline) return;
    setMicError(null);
    setSavedBanner(false);
    stopSpeechAloud();
    setSpeaking(false);

    const formData = new FormData();
    formData.append("intent", "voice_parse");
    formData.append("textCommand", example);
    formData.append("lang", lang);
    parseFetcher.submit(formData, { method: "post" });
  };

  const handleConfirm = () => {
    if (!pendingCommand || isSaving) return;
    stopSpeechAloud();
    setSpeaking(false);

    const formData = new FormData();
    if (pendingCommand.kind === "add_parcel") {
      const p = pendingCommand.parcel;
      formData.append("intent", "add_parcel");
      formData.append("name", p.name);
      formData.append("cropType", p.cropType);
      formData.append("region", p.region);
      if (p.locationName) formData.append("locationName", p.locationName);
      if (p.areaHa !== null) formData.append("areaHa", String(p.areaHa));
      if (p.treeCount !== null) formData.append("treeCount", String(p.treeCount));
      saveFetcher.submit(formData, { method: "post" });
      return;
    }

    if (pendingCommand.kind === "add_activity") {
      const a = pendingCommand.activity;
      const targetParcelId = selectedParcelId || a.parcelId || parcels[0]?.id;
      if (!targetParcelId) return;

      formData.append("intent", "add_activity");
      formData.append("parcelId", targetParcelId);
      formData.append("type", a.type);
      formData.append("title", a.title);
      formData.append("costMad", String(a.costMad));
      formData.append("revenueMad", String(a.revenueMad));
      formData.append("date", a.date);
      saveFetcher.submit(formData, { method: "post" });
      return;
    }

    if (pendingCommand.kind === "add_livestock") {
      const l = pendingCommand.livestock;
      formData.append("intent", "add_livestock");
      formData.append("name", l.name);
      formData.append("species", l.species);
      formData.append("count", String(l.count));
      if (l.breed) formData.append("breed", l.breed);
      formData.append("region", l.region);
      saveFetcher.submit(formData, { method: "post" });
      return;
    }

    if (pendingCommand.kind === "add_livestock_event") {
      const ev = pendingCommand.livestockEvent;
      const targetGroupId =
        selectedGroupId || ev.groupId || livestockGroups[0]?.id;
      if (!targetGroupId) return;

      formData.append("intent", "add_livestock_event");
      formData.append("groupId", targetGroupId);
      formData.append("type", ev.type);
      formData.append("title", ev.title);
      formData.append("headCountDelta", String(ev.headCountDelta));
      formData.append("costMad", String(ev.costMad));
      formData.append("revenueMad", String(ev.revenueMad));
      formData.append("date", ev.date);
      if (ev.nextDueDate) formData.append("nextDueDate", ev.nextDueDate);
      saveFetcher.submit(formData, { method: "post" });
    }
  };

  const handleCancel = () => {
    stopSpeechAloud();
    setSpeaking(false);
    setPendingCommand(null);
    setSelectedParcelId("");
    setSelectedGroupId("");
  };

  const serverError =
    parseFetcher.state === "idle" &&
    parseFetcher.data &&
    !parseFetcher.data.ok &&
    "voiceError" in parseFetcher.data
      ? parseFetcher.data.voiceError
      : null;

  const matchedParcelName =
    pendingCommand?.kind === "add_activity"
      ? parcels.find((p) => p.id === (selectedParcelId || pendingCommand.activity.parcelId))
          ?.name || ""
      : "";

  const matchedGroupName =
    pendingCommand?.kind === "add_livestock_event"
      ? livestockGroups.find(
          (g) => g.id === (selectedGroupId || pendingCommand.livestockEvent.groupId)
        )?.name || ""
      : "";

  const needsParcelBeforeSaving =
    pendingCommand?.kind === "add_activity" && parcels.length === 0;
  const needsGroupBeforeSaving =
    pendingCommand?.kind === "add_livestock_event" && livestockGroups.length === 0;

  const animalExamples =
    lang === "ar"
      ? [
          "شريت علف ب 300 درهم للغنم",
          "بعت 2 خرفان ب 3200 درهم",
          "زيد 10 نعاج صردي",
        ]
      : lang === "fr"
        ? [
            "J'ai acheté 300 dh d'aliment pour les moutons",
            "J'ai vendu 2 agneaux à 3200 dh",
            "Ajoute 10 brebis Sardi",
          ]
        : [
            "Spent 300 dirhams on sheep feed",
            "Sold 2 lambs for 3200 dirhams",
            "Add 10 Sardi sheep",
          ];

  return (
    <section
      aria-labelledby="farm-voice-heading"
      className="rounded-3xl border-2 border-forest/20 bg-gradient-to-br from-white via-ivory to-parchment/70 p-6 shadow-[0_20px_50px_-24px_rgba(16,64,39,0.2)] sm:p-8"
    >
      <div className="flex flex-col items-center gap-6 text-center md:flex-row md:items-center md:justify-between md:text-start">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-forest/10 px-3 py-1 text-xs font-bold text-forest">
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {lang === "ar"
                ? "تحكم صوتي سهل"
                : lang === "fr"
                  ? "Commande vocale facile"
                  : "Easy voice control"}
            </span>
          </div>
          <h2
            id="farm-voice-heading"
            className="mt-3 font-serif text-2xl font-semibold text-forest sm:text-3xl"
          >
            {tv.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-earth sm:text-base">
            {tv.subtitle}
          </p>
        </div>

        {/* Big Microphone Button */}
        <div className="flex shrink-0 flex-col items-center">
          <button
            type="button"
            disabled={isUnderstanding || isSaving}
            onClick={handleToggleRecording}
            aria-pressed={recording}
            aria-label={
              isUnderstanding
                ? tv.understanding
                : recording
                  ? tv.tapToStop
                  : tv.tapToSpeak
            }
            className={`flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-full shadow-lg transition-all active:scale-95 disabled:opacity-60 sm:h-28 sm:w-28 ${
              recording
                ? "animate-pulse bg-clay text-white ring-8 ring-clay/25"
                : "bg-forest text-gold hover:bg-forest-deep hover:ring-8 hover:ring-gold/20"
            }`}
          >
            {isUnderstanding ? (
              <Loader2 className="h-9 w-9 animate-spin" aria-hidden="true" />
            ) : recording ? (
              <Square className="h-8 w-8 fill-current" aria-hidden="true" />
            ) : (
              <Mic className="h-10 w-10" aria-hidden="true" />
            )}
          </button>
          <span
            aria-live="polite"
            className={`mt-2.5 text-sm font-bold ${
              recording ? "text-clay" : "text-forest"
            }`}
          >
            {isUnderstanding
              ? tv.understanding
              : recording
                ? tv.tapToStop
                : tv.tapToSpeak}
          </span>
          {recording && (
            <span className="mt-0.5 text-xs font-medium text-clay">
              {tv.recording}
            </span>
          )}
        </div>
      </div>

      {/* Offline Notice */}
      {!isOnline && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2 rounded-2xl border border-amber-700/30 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <WifiOff className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{tv.offlineNotice}</span>
        </div>
      )}

      {/* Mic / Server Errors */}
      {micError && (
        <p
          role="alert"
          className="mt-5 rounded-2xl border border-amber-700/30 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
        >
          {micError}
        </p>
      )}
      {serverError && (
        <p
          role="alert"
          className="mt-5 rounded-2xl border border-clay/35 bg-red-50 px-4 py-3 text-sm font-medium text-red-950"
        >
          {serverError === "not_configured"
            ? tv.errors.notConfigured
            : serverError === "rate_limited"
              ? tv.errors.rateLimited
              : tv.errors.upstreamFailed}
        </p>
      )}

      {/* Saved Success Banner */}
      {savedBanner && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex items-center justify-center gap-2.5 rounded-2xl border-2 border-emerald-600/40 bg-emerald-50 px-5 py-4 text-base font-bold text-emerald-950"
        >
          <Check className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          <span>{tv.savedMessage}</span>
        </div>
      )}

      {/* Big Visual Confirmation Card */}
      {pendingCommand && (
        <div
          role="region"
          aria-live="polite"
          className="mt-6 rounded-2xl border-2 border-gold bg-white p-5 shadow-md sm:p-6"
        >
          {/* Transcript + Replay */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-beige pb-4">
            <div className="min-w-0 flex-1">
              {pendingCommand.transcript && (
                <p className="text-xs font-semibold text-olive">
                  {tv.youSaid}{" "}
                  <span className="text-forest">
                    “{pendingCommand.transcript}”
                  </span>
                </p>
              )}
              <p className="mt-1.5 text-lg font-bold leading-snug text-forest">
                {pendingCommand.spokenSummary}
              </p>
            </div>
            {speechSupported && (
              <button
                type="button"
                onClick={() => toggleSpeak(pendingCommand.spokenSummary)}
                aria-pressed={speaking}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-forest/25 bg-parchment px-4 py-2 text-xs font-bold text-forest hover:bg-beige"
              >
                {speaking ? (
                  <>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    <span>{tv.stopAudio}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>{tv.replay}</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Parsed Parcel Visual Card */}
          {pendingCommand.kind === "add_parcel" && (
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-parchment/60 p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest text-gold">
                <Sprout className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gold-muted">
                  {tv.newParcelBadge}
                </p>
                <p className="font-serif text-2xl font-semibold text-forest">
                  {pendingCommand.parcel.name}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-3 text-sm font-medium text-earth">
                  <span className="inline-flex items-center gap-1">
                    <Leaf className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    {tv.crops[pendingCommand.parcel.cropType] ||
                      pendingCommand.parcel.cropType}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-olive" aria-hidden="true" />
                    {pendingCommand.parcel.locationName ||
                      MOROCCO_REGION_LABELS[
                        resolveCanonicalRegionId(pendingCommand.parcel.region)
                      ][lang] ||
                      tv.regions[pendingCommand.parcel.region] ||
                      pendingCommand.parcel.region}
                  </span>
                  {pendingCommand.parcel.treeCount !== null && (
                    <span className="inline-flex items-center gap-1 font-bold text-forest">
                      <Trees className="h-4 w-4 text-forest" aria-hidden="true" />
                      {pendingCommand.parcel.treeCount} {t.parcels.treesUnit}
                    </span>
                  )}
                  {pendingCommand.parcel.areaHa !== null && (
                    <span className="font-bold text-forest">
                      {pendingCommand.parcel.areaHa} {t.parcels.haUnit}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Parsed Activity / Expense Visual Card */}
          {pendingCommand.kind === "add_activity" && (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-parchment/60 p-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-xs">
                    <ActivityIcon type={pendingCommand.activity.type} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-olive">
                      {t.activities.types[pendingCommand.activity.type]}
                      {matchedParcelName ? ` • ${matchedParcelName}` : ""}
                    </p>
                    <p className="text-xl font-bold text-forest">
                      {pendingCommand.activity.title}
                    </p>
                    <p className="text-xs text-olive">
                      {pendingCommand.activity.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {pendingCommand.activity.costMad > 0 && (
                    <div className="rounded-xl bg-red-50 px-4 py-2 text-center ring-1 ring-clay/30">
                      <p className="text-[11px] font-semibold text-clay">
                        {tv.expenseLabel}
                      </p>
                      <p className="font-serif text-2xl font-bold text-clay">
                        -{pendingCommand.activity.costMad} {t.summary.currency}
                      </p>
                    </div>
                  )}
                  {pendingCommand.activity.revenueMad > 0 && (
                    <div className="rounded-xl bg-emerald-50 px-4 py-2 text-center ring-1 ring-emerald-700/30">
                      <p className="text-[11px] font-semibold text-emerald-800">
                        {tv.revenueLabel}
                      </p>
                      <p className="font-serif text-2xl font-bold text-emerald-800">
                        +{pendingCommand.activity.revenueMad} {t.summary.currency}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {needsParcelBeforeSaving ? (
                <p
                  role="alert"
                  className="rounded-xl border border-amber-700/30 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
                >
                  {tv.noParcelsYet}
                </p>
              ) : (
                parcels.length > 1 && (
                  <div>
                    <p className="mb-2 text-xs font-bold text-earth">
                      {tv.chooseParcelPrompt}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {parcels.map((p) => {
                        const active = selectedParcelId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelectedParcelId(p.id)}
                            aria-pressed={active}
                            className={`min-h-11 cursor-pointer rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors ${
                              active
                                ? "border-forest bg-forest text-ivory"
                                : "border-beige bg-ivory text-forest hover:border-gold"
                            }`}
                          >
                            {p.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* Parsed Livestock Group Visual Card */}
          {pendingCommand.kind === "add_livestock" && (
            <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-parchment/60 p-4">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-beige bg-white text-2xl shadow-xs"
                aria-hidden="true"
              >
                {SPECIES_EMOJI[pendingCommand.livestock.species]}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gold-muted">
                  {lt.tabLabel}
                </p>
                <p className="font-serif text-2xl font-semibold text-forest">
                  {pendingCommand.livestock.name}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-3 text-sm font-medium text-earth">
                  <span>{lt.species[pendingCommand.livestock.species]}</span>
                  <span className="font-bold text-forest">
                    {pendingCommand.livestock.count}{" "}
                    {pendingCommand.livestock.species === "beehive"
                      ? lt.hiveUnit
                      : lt.headUnit}
                  </span>
                  {pendingCommand.livestock.breed && (
                    <span>• {pendingCommand.livestock.breed}</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Parsed Livestock Event Visual Card */}
          {pendingCommand.kind === "add_livestock_event" && (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-parchment/60 p-4">
                <div className="flex items-center gap-3.5">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-xs"
                    aria-hidden="true"
                  >
                    {SPECIES_EMOJI[
                      livestockGroups.find(
                        (g) =>
                          g.id ===
                          (selectedGroupId ||
                            pendingCommand.livestockEvent.groupId)
                      )?.species ||
                        pendingCommand.livestockEvent.speciesHint ||
                        "sheep"
                    ]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-olive">
                      {lt.eventTypes[pendingCommand.livestockEvent.type]}
                      {matchedGroupName ? ` • ${matchedGroupName}` : ""}
                    </p>
                    <p className="text-xl font-bold text-forest">
                      {pendingCommand.livestockEvent.title}
                    </p>
                    <p className="text-xs text-olive">
                      {pendingCommand.livestockEvent.date}
                      {pendingCommand.livestockEvent.headCountDelta !== 0
                        ? ` • ${
                            pendingCommand.livestockEvent.headCountDelta > 0
                              ? `+${pendingCommand.livestockEvent.headCountDelta}`
                              : pendingCommand.livestockEvent.headCountDelta
                          }`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {pendingCommand.livestockEvent.costMad > 0 && (
                    <div className="rounded-xl bg-red-50 px-4 py-2 text-center ring-1 ring-clay/30">
                      <p className="text-[11px] font-semibold text-clay">
                        {tv.expenseLabel}
                      </p>
                      <p className="font-serif text-2xl font-bold text-clay">
                        -{pendingCommand.livestockEvent.costMad}{" "}
                        {t.summary.currency}
                      </p>
                    </div>
                  )}
                  {pendingCommand.livestockEvent.revenueMad > 0 && (
                    <div className="rounded-xl bg-emerald-50 px-4 py-2 text-center ring-1 ring-emerald-700/30">
                      <p className="text-[11px] font-semibold text-emerald-800">
                        {tv.revenueLabel}
                      </p>
                      <p className="font-serif text-2xl font-bold text-emerald-800">
                        +{pendingCommand.livestockEvent.revenueMad}{" "}
                        {t.summary.currency}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {needsGroupBeforeSaving ? (
                <p
                  role="alert"
                  className="rounded-xl border border-amber-700/30 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
                >
                  {lt.needGroupFirst}
                </p>
              ) : (
                livestockGroups.length > 1 && (
                  <div>
                    <p className="mb-2 text-xs font-bold text-earth">
                      {lt.groupLabel}:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {livestockGroups.map((g) => {
                        const active = selectedGroupId === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setSelectedGroupId(g.id)}
                            aria-pressed={active}
                            className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors ${
                              active
                                ? "border-forest bg-forest text-ivory"
                                : "border-beige bg-ivory text-forest hover:border-gold"
                            }`}
                          >
                            <span aria-hidden="true">
                              {SPECIES_EMOJI[g.species]}
                            </span>
                            <span>{g.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* Huge Confirm / Cancel Buttons */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {pendingCommand.kind !== "unknown" &&
              !needsParcelBeforeSaving &&
              !needsGroupBeforeSaving && (
              <button
                type="button"
                disabled={isSaving}
                onClick={handleConfirm}
                className="flex min-h-14 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-emerald-700 px-6 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="h-6 w-6" aria-hidden="true" />
                )}
                <span>{tv.confirmSave}</span>
              </button>
            )}
            <button
              type="button"
              disabled={isSaving}
              onClick={handleCancel}
              className="flex min-h-14 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-clay/40 bg-white px-6 py-3 text-base font-bold text-clay transition-colors hover:bg-red-50 disabled:opacity-60"
            >
              <X className="h-6 w-6" aria-hidden="true" />
              <span>{tv.cancelRetry}</span>
            </button>
          </div>
        </div>
      )}

      {/* Tappable Example Prompts (no typing required) */}
      {!pendingCommand && (
        <div className="mt-5 border-t border-beige pt-4">
          <p className="text-xs font-bold text-olive">{tv.examplesTitle}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {[...tv.examples, ...animalExamples].map((ex, i) => (
              <button
                key={i}
                type="button"
                disabled={isUnderstanding || recording || !isOnline}
                onClick={() => handleTapExample(ex)}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-beige bg-white px-3.5 py-1.5 text-xs font-semibold text-forest transition-colors hover:border-gold hover:bg-parchment disabled:opacity-50"
              >
                <Mic className="h-3.5 w-3.5 text-gold-muted" aria-hidden="true" />
                <span>“{ex}”</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
