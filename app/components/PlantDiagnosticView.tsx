import {
  AlertTriangle,
  Bell,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  History,
  ImagePlus,
  Leaf,
  Loader2,
  MessageCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Link, useFetcher, useNavigate } from "react-router";
import { diagnosticCopy } from "../i18n/diagnostic";
import type { Language } from "../i18n/translations";
import { PUBLIC_AI_LABEL } from "../lib/ai-metrics";
import {
  enqueueOfflineAction,
  flushOfflineQueue,
  getOfflineQueueCount,
  OFFLINE_QUEUE_EVENT,
} from "../lib/offline-queue.client";
import { speakTextAloud, stopSpeechAloud } from "../lib/speech.client";
import type {
  PlantDiagnosisResult,
  PlantFollowUpEntry,
} from "../lib/plant-diagnosis.server";
import type { action } from "../routes/diagnostic";

export interface SavedPlantScan {
  id: string;
  createdAt: string;
  lang: Language;
  parcelId?: string | null;
  thumbnailDataUrl: string;
  imageDataUrl?: string;
  agronomistNote?: string | null;
  reviewedBy?: string | null;
  followUps: PlantFollowUpEntry[];
  result: PlantDiagnosisResult;
}

export interface DiagnosticParcelOption {
  id: string;
  name: string;
  cropType: string;
  region: string | null;
  locationName: string | null;
}

export interface DiagnosticInitialContext {
  cropType: string;
  region: string;
  parcelId?: string;
  lat: string;
  lon: string;
  location: string;
}

interface PlantDiagnosticViewProps {
  lang: Language;
  scans: SavedPlantScan[];
  parcels?: DiagnosticParcelOption[];
  dbConfigured: boolean;
  whatsappPhone: string | null;
  vapidPublicKey?: string | null;
  initialContext?: DiagnosticInitialContext;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface PreparedImage {
  blob: Blob;
  previewUrl: string;
  thumbnailDataUrl: string;
  sizeKb: number;
}

async function decodeWithImageElement(source: Blob): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  const url = URL.createObjectURL(source);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Failed to decode image"));
      el.src = url;
    });
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
      cleanup: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

async function loadImageSource(
  source: Blob
): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(source);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement if createImageBitmap rejects this format
    }
  }

  return decodeWithImageElement(source);
}

async function compressImageBlob(source: Blob): Promise<PreparedImage> {
  const loaded = await loadImageSource(source);
  try {
    const maxDim = 1024;
    const scale = Math.min(1, maxDim / Math.max(loaded.width, loaded.height));
    const targetW = Math.max(1, Math.round(loaded.width * scale));
    const targetH = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable");
    }
    loaded.draw(ctx, targetW, targetH);

    const compressedBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("JPEG encoding failed"))),
        "image/jpeg",
        0.8
      );
    });

    const thumbMax = 180;
    const thumbScale = Math.min(
      1,
      thumbMax / Math.max(loaded.width, loaded.height)
    );
    const thumbCanvas = document.createElement("canvas");
    thumbCanvas.width = Math.max(1, Math.round(loaded.width * thumbScale));
    thumbCanvas.height = Math.max(1, Math.round(loaded.height * thumbScale));
    const thumbCtx = thumbCanvas.getContext("2d");
    if (thumbCtx) {
      loaded.draw(thumbCtx, thumbCanvas.width, thumbCanvas.height);
    }
    const thumbnailDataUrl = thumbCanvas.toDataURL("image/jpeg", 0.65);

    return {
      blob: compressedBlob,
      previewUrl: URL.createObjectURL(compressedBlob),
      thumbnailDataUrl,
      sizeKb: Math.max(1, Math.round(compressedBlob.size / 1024)),
    };
  } finally {
    loaded.cleanup();
  }
}

export function PlantDiagnosticView({
  lang,
  scans,
  parcels = [],
  dbConfigured,
  whatsappPhone,
  vapidPublicKey,
  initialContext,
}: PlantDiagnosticViewProps) {
  const t = diagnosticCopy[lang];
  const formId = useId();
  const navigate = useNavigate();
  const fetcher = useFetcher<typeof action>();
  const historyFetcher = useFetcher<typeof action>();
  const followUpFetcher = useFetcher<typeof action>();

  const [preparedImage, setPreparedImage] = useState<PreparedImage | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const [cropType, setCropType] = useState(initialContext?.cropType ?? "");
  const [plantPart, setPlantPart] = useState("leaf");
  const [region, setRegion] = useState(initialContext?.region ?? "");
  const [parcelId, setParcelId] = useState(initialContext?.parcelId ?? "");
  const [farmerNote, setFarmerNote] = useState("");
  const [queuedCount, setQueuedCount] = useState(0);
  const [offlineQueuedNotice, setOfflineQueuedNotice] = useState(false);

  const [liveCameraOpen, setLiveCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [activeResult, setActiveResult] = useState<{
    id: string | null;
    result: PlantDiagnosisResult;
    thumbnailDataUrl?: string;
    agronomistNote?: string | null;
    reviewedBy?: string | null;
    followUps: PlantFollowUpEntry[];
  } | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  const [followUpQuestion, setFollowUpQuestion] = useState("");
  const [followUpClientError, setFollowUpClientError] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const [isOnline, setIsOnline] = useState(true);
  const [installPromptEvent, setInstallPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [pushSubscribed, setPushSubscribed] = useState(false);

  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const lastSavedFetcherDataRef = useRef<unknown>(null);
  const lastSavedFollowUpRef = useRef<unknown>(null);

  const isAnalyzing = fetcher.state !== "idle";
  const isUpdatingHistory = historyFetcher.state !== "idle";
  const isSendingFollowUp = followUpFetcher.state !== "idle";

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    setVoiceSupported(
      typeof window !== "undefined" &&
        Boolean(win.SpeechRecognition || win.webkitSpeechRecognition)
    );

    if (typeof navigator !== "undefined") {
      setIsOnline(navigator.onLine);
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPromptEvent(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => setInstallPromptEvent(null);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
      stopCameraStream();
      recognitionRef.current?.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      if (preparedImage?.previewUrl) {
        URL.revokeObjectURL(preparedImage.previewUrl);
      }
    };
  }, [preparedImage]);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [lang]);

  useEffect(() => {
    if (
      fetcher.state === "idle" &&
      fetcher.data?.ok &&
      fetcher.data.intent === "analyze" &&
      fetcher.data.result &&
      fetcher.data !== lastSavedFetcherDataRef.current
    ) {
      lastSavedFetcherDataRef.current = fetcher.data;
      const result = fetcher.data.result;
      const thumb = preparedImage?.thumbnailDataUrl || "";
      setActiveResult({
        id: fetcher.data.scanId,
        result,
        thumbnailDataUrl: thumb || undefined,
        followUps: [],
      });
      setFollowUpQuestion("");
      setFollowUpClientError(null);

      requestAnimationFrame(() => {
        resultHeadingRef.current?.focus();
      });
    }
  }, [fetcher.state, fetcher.data, preparedImage]);

  useEffect(() => {
    if (
      followUpFetcher.state === "idle" &&
      followUpFetcher.data?.ok &&
      followUpFetcher.data.intent === "followup" &&
      followUpFetcher.data.followUp &&
      followUpFetcher.data !== lastSavedFollowUpRef.current
    ) {
      lastSavedFollowUpRef.current = followUpFetcher.data;
      const newFollowUp = followUpFetcher.data.followUp;
      const targetScanId = followUpFetcher.data.scanId;
      setFollowUpQuestion("");
      setFollowUpClientError(null);
      setActiveResult((prev) =>
        prev && prev.id === targetScanId
          ? { ...prev, followUps: [...prev.followUps, newFollowUp] }
          : prev
      );
    }
  }, [followUpFetcher.state, followUpFetcher.data]);

  const stopCameraStream = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setLiveCameraOpen(false);
  };

  const handleOpenLiveCamera = async () => {
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraError(t.cameraUnavailable);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setLiveCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      });
    } catch {
      setCameraError(t.cameraUnavailable);
      stopCameraStream();
    }
  };

  const handleCaptureFromLiveVideo = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    setPreparing(true);
    setClientError(null);
    try {
      const captureCanvas = document.createElement("canvas");
      captureCanvas.width = video.videoWidth;
      captureCanvas.height = video.videoHeight;
      const ctx = captureCanvas.getContext("2d");
      if (!ctx) throw new Error("Canvas error");
      ctx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

      const rawBlob = await new Promise<Blob>((resolve, reject) => {
        captureCanvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Capture failed"))),
          "image/jpeg",
          0.9
        );
      });

      const prepared = await compressImageBlob(rawBlob);
      setPreparedImage(prepared);
      setActiveResult(null);
      stopCameraStream();
    } catch {
      setClientError(t.errors.invalidImage);
    } finally {
      setPreparing(false);
    }
  };

  const processSelectedFile = async (file: File) => {
    setClientError(null);
    setCameraError(null);
    setPreparing(true);
    stopCameraStream();

    try {
      const prepared = await compressImageBlob(file);
      setPreparedImage(prepared);
      setActiveResult(null);
    } catch {
      const allowedDirect = new Set(["image/jpeg", "image/png", "image/webp"]);
      if (allowedDirect.has(file.type) && file.size <= 4 * 1024 * 1024) {
        const previewUrl = URL.createObjectURL(file);
        setPreparedImage({
          blob: file,
          previewUrl,
          thumbnailDataUrl: "",
          sizeKb: Math.max(1, Math.round(file.size / 1024)),
        });
        setActiveResult(null);
      } else {
        setClientError(t.errors.invalidImage);
      }
    } finally {
      setPreparing(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await processSelectedFile(file);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processSelectedFile(file);
  };

  useEffect(() => {
    void getOfflineQueueCount().then(setQueuedCount);
    const onQueueChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<{ count?: number }>).detail;
      if (typeof detail?.count === "number") {
        setQueuedCount(detail.count);
      } else {
        void getOfflineQueueCount().then(setQueuedCount);
      }
    };
    window.addEventListener(OFFLINE_QUEUE_EVENT, onQueueChanged);
    return () => window.removeEventListener(OFFLINE_QUEUE_EVENT, onQueueChanged);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setClientError(null);
    setOfflineQueuedNotice(false);

    if (!preparedImage) {
      setClientError(t.noImageError);
      return;
    }

    const resolvedRegion = region || initialContext?.location || "";

    if (!isOnline || (typeof navigator !== "undefined" && !navigator.onLine)) {
      await enqueueOfflineAction({
        kind: "diagnostic_analyze",
        imageBlob: preparedImage.blob,
        thumbnailDataUrl: preparedImage.thumbnailDataUrl,
        lang,
        cropType,
        plantPart,
        region: resolvedRegion,
        parcelId,
        farmerNote: farmerNote.trim(),
      });
      setOfflineQueuedNotice(true);
      setPreparedImage(null);
      setFarmerNote("");
      return;
    }

    const formData = new FormData();
    formData.append("intent", "analyze");
    formData.append("image", preparedImage.blob, "plant-scan.jpg");
    formData.append("thumbnailDataUrl", preparedImage.thumbnailDataUrl);
    formData.append("lang", lang);
    formData.append("cropType", cropType);
    formData.append("plantPart", plantPart);
    formData.append("region", resolvedRegion);
    if (parcelId) {
      formData.append("parcelId", parcelId);
    }
    formData.append("farmerNote", farmerNote.trim());

    fetcher.submit(formData, {
      method: "post",
      encType: "multipart/form-data",
    });
  };

  const handleToggleSpeech = () => {
    if (!speechSupported || !activeResult) return;

    if (isSpeaking) {
      stopSpeechAloud();
      setIsSpeaking(false);
      return;
    }

    const r = activeResult.result;
    const spokenParts = [
      r.plantName,
      r.darijaSummary || r.summary,
      ...r.possibleProblems.map((p) => `${p.name}. ${p.explanation}`),
      ...r.immediateSteps,
    ].filter(Boolean);

    setIsSpeaking(true);
    speakTextAloud({
      text: spokenParts.join(". "),
      lang,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleEscalateToAgronomist = () => {
    if (!activeResult) return;
    if (activeResult.id) {
      navigate(`/?diagnosisId=${encodeURIComponent(activeResult.id)}#contact`);
      return;
    }
    navigate("/#contact");
  };

  const handleResetScan = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setPreparedImage(null);
    setActiveResult(null);
    setClientError(null);
  };

  const handleDeleteHistoryItem = (id: string) => {
    if (activeResult?.id === id) {
      setActiveResult(null);
    }
    const formData = new FormData();
    formData.append("intent", "delete");
    formData.append("scanId", id);
    historyFetcher.submit(formData, { method: "post" });
  };

  const handleClearHistory = () => {
    setActiveResult(null);
    const formData = new FormData();
    formData.append("intent", "clear");
    historyFetcher.submit(formData, { method: "post" });
  };

  const handleInstallPwa = async () => {
    if (!installPromptEvent) return;
    await installPromptEvent.prompt();
    const choice = await installPromptEvent.userChoice.catch(() => null);
    if (choice?.outcome === "accepted") {
      setInstallPromptEvent(null);
    }
  };

  const handleEnablePushNotifications = async () => {
    if (
      !vapidPublicKey ||
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return;

      const reg = await navigator.serviceWorker.ready;
      const base64 = vapidPublicKey.replace(/-/g, "+").replace(/_/g, "/");
      const raw = window.atob(base64);
      const keyArray = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i += 1) {
        keyArray[i] = raw.charCodeAt(i);
      }

      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyArray,
      });

      const res = await fetch("/api/push-subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...subscription.toJSON(),
          region: region || initialContext?.region || undefined,
        }),
      });

      if (res.ok) {
        setPushSubscribed(true);
      }
    } catch {
      // Ignore subscription failures on unsupported browsers
    }
  };

  const handleToggleVoiceQuestion = () => {
    if (!voiceSupported) return;
    if (isListeningVoice) {
      recognitionRef.current?.stop();
      setIsListeningVoice(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    const recognition = new SpeechRec();
    recognition.lang = lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim() || "";
      if (transcript) {
        setFollowUpQuestion((prev) =>
          prev ? `${prev.trim()} ${transcript}` : transcript
        );
        setFollowUpClientError(null);
      }
    };
    recognition.onerror = () => setIsListeningVoice(false);
    recognition.onend = () => setIsListeningVoice(false);

    recognitionRef.current = recognition;
    setIsListeningVoice(true);
    recognition.start();
  };

  const handleFollowUpSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFollowUpClientError(null);
    if (!activeResult?.id) return;

    const trimmed = followUpQuestion.trim();
    if (!trimmed) {
      setFollowUpClientError(t.followUp.emptyQuestion);
      return;
    }

    const formData = new FormData();
    formData.append("intent", "followup");
    formData.append("scanId", activeResult.id);
    formData.append("lang", lang);
    formData.append("question", trimmed);
    if (preparedImage?.blob) {
      formData.append("image", preparedImage.blob, "plant-scan.jpg");
    }

    followUpFetcher.submit(formData, {
      method: "post",
      encType: "multipart/form-data",
    });
  };

  const buildWhatsAppHref = (result: PlantDiagnosisResult): string => {
    const issues =
      result.possibleProblems.map((p) => p.name).join(", ") || "-";
    const summaryText = result.darijaSummary || result.summary;
    const message =
      lang === "ar"
        ? `السلام عليكم، تشخيص ناتوريلا (${result.plantName})\nالحالة: ${t.results.statusLabels[result.healthStatus]}\nالمشاكل المحتملة: ${issues}\nالملخص: ${summaryText}`
        : lang === "fr"
          ? `Bonjour Naturella, pré-diagnostic (${result.plantName})\nStatut : ${t.results.statusLabels[result.healthStatus]}\nCauses probables : ${issues}\nRésumé : ${summaryText}`
          : `Hello Naturella, plant check (${result.plantName})\nStatus: ${t.results.statusLabels[result.healthStatus]}\nLikely issues: ${issues}\nSummary: ${summaryText}`;

    const encoded = encodeURIComponent(message);
    return whatsappPhone
      ? `https://wa.me/${whatsappPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  };

  const followUpServerError =
    followUpFetcher.state === "idle" &&
    followUpFetcher.data &&
    !followUpFetcher.data.ok
      ? followUpFetcher.data.error
      : null;

  const serverError =
    fetcher.state === "idle" && fetcher.data && !fetcher.data.ok
      ? fetcher.data.error
      : null;

  const statusStyles: Record<
    PlantDiagnosisResult["healthStatus"],
    { badge: string; border: string }
  > = {
    healthy: {
      badge: "border-emerald-700/30 bg-emerald-50 text-emerald-900",
      border: "border-emerald-700/25",
    },
    attention: {
      badge: "border-amber-700/30 bg-amber-50 text-amber-950",
      border: "border-amber-700/30",
    },
    urgent: {
      badge: "border-clay/40 bg-red-50 text-red-950",
      border: "border-clay/40",
    },
    uncertain: {
      badge: "border-beige bg-parchment text-earth",
      border: "border-beige",
    },
  };

  const weatherParams = new URLSearchParams();
  if (cropType && cropType !== "other") {
    weatherParams.set("crop", cropType);
  }
  if (region) {
    weatherParams.set("region", region);
  } else if (
    initialContext?.lat &&
    initialContext?.lon &&
    initialContext?.location
  ) {
    weatherParams.set("lat", initialContext.lat);
    weatherParams.set("lon", initialContext.lon);
    weatherParams.set("location", initialContext.location);
  }
  const weatherQuery = weatherParams.toString();
  const weatherHref = weatherQuery ? `/weather?${weatherQuery}` : "/weather";

  return (
    <main id="main-content" tabIndex={-1} className="pt-28 pb-20 sm:pt-32 sm:pb-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        {/* Top Breadcrumb + Hero Header */}
        <div className="mb-10 border-b border-beige pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-olive transition-colors hover:text-forest"
            >
              <ChevronLeft
                className="h-4 w-4 rtl:hidden"
                aria-hidden="true"
              />
              <ChevronRight
                className="hidden h-4 w-4 rtl:inline"
                aria-hidden="true"
              />
              <span>{t.backHome}</span>
            </Link>

            <Link
              to={weatherHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest/25 bg-parchment px-4 py-2 text-xs font-semibold text-forest transition-colors hover:border-forest hover:bg-beige"
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>{t.goToWeather}</span>
            </Link>
          </div>

          <div className="mt-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold-muted">
            <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>{t.eyebrow}</span>
          </div>

          <h1
            className="mt-3 font-serif font-medium leading-[1.08] text-forest"
            style={{ fontSize: "clamp(2.1rem, 1.5rem + 2.2vw, 3.5rem)" }}
          >
            {t.headline}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-earth sm:text-lg">
            {t.subtitle}
          </p>

          {/* Offline Status, Push Opt-In & Android PWA Install Banner */}
          {(!isOnline || installPromptEvent || (vapidPublicKey && !pushSubscribed)) && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              {!isOnline && (
                <div
                  role="status"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-700/35 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950"
                >
                  <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.pwa.offlineBanner}</span>
                </div>
              )}

              {vapidPublicKey && !pushSubscribed && isOnline && (
                <button
                  type="button"
                  onClick={handleEnablePushNotifications}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-forest/25 bg-white px-4 py-2 text-xs font-semibold text-forest transition-colors hover:border-forest hover:bg-parchment"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {lang === "ar"
                      ? "تفعيل إشعار رد المهندس"
                      : lang === "fr"
                        ? "M'alerter quand l'agronome répond"
                        : "Notify me when agronomist replies"}
                  </span>
                </button>
              )}

              {installPromptEvent && (
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gold/45 bg-parchment px-4 py-3">
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-forest-deep"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{t.pwa.installButton}</span>
                  </button>
                  <span className="text-xs text-olive">{t.pwa.installHint}</span>
                </div>
              )}
            </div>
          )}

          {/* Photo Tips */}
          <div className="mt-6 rounded-2xl border border-beige bg-parchment/80 p-5">
            <h2 className="text-sm font-semibold text-forest">{t.tipsTitle}</h2>
            <ul className="mt-2.5 grid gap-2 text-sm text-olive sm:grid-cols-3 sm:gap-4">
              {t.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Main Workspace Grid */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Capture + Context Form */}
          <section className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              aria-labelledby={`${formId}-heading`}
              className="rounded-2xl border border-beige bg-white p-5 shadow-[0_20px_50px_-24px_rgba(16,64,39,0.16)] sm:p-8"
              noValidate
            >
              <h2
                id={`${formId}-heading`}
                className="font-serif text-2xl font-medium text-forest"
              >
                {t.captureSectionTitle}
              </h2>

              {/* Hidden native file inputs triggered reliably by buttons */}
              <input
                ref={cameraInputRef}
                id={`${formId}-camera-input`}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                tabIndex={-1}
                aria-hidden="true"
                className="sr-only"
              />
              <input
                ref={galleryInputRef}
                id={`${formId}-gallery-input`}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                onChange={handleFileChange}
                tabIndex={-1}
                aria-hidden="true"
                className="sr-only"
              />

              {/* Camera & Gallery Action Buttons */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`mt-5 rounded-2xl border p-3 transition-colors ${
                  isDragging
                    ? "border-gold bg-parchment"
                    : "border-transparent bg-transparent p-0"
                }`}
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex min-h-12 w-full cursor-pointer select-none items-center justify-center gap-2.5 rounded-xl bg-forest px-4 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep active:scale-[0.99]"
                  >
                    <Camera className="h-5 w-5" aria-hidden="true" />
                    <span>{t.captureCameraButton}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="flex min-h-12 w-full cursor-pointer select-none items-center justify-center gap-2.5 rounded-xl border border-forest/25 bg-parchment px-4 py-3 text-sm font-semibold text-forest transition-colors hover:border-forest hover:bg-beige/70 active:scale-[0.99]"
                  >
                    <ImagePlus className="h-5 w-5" aria-hidden="true" />
                    <span>{t.uploadGalleryButton}</span>
                  </button>
                </div>
              </div>

              {/* Optional Live Camera Toggle */}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={
                    liveCameraOpen ? stopCameraStream : handleOpenLiveCamera
                  }
                  aria-expanded={liveCameraOpen}
                  className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-beige bg-ivory px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-olive transition-colors hover:border-gold hover:text-forest"
                >
                  {liveCameraOpen ? (
                    <>
                      <X className="h-4 w-4" aria-hidden="true" />
                      <span>{t.closeLiveCamera}</span>
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      <span>{t.openLiveCamera}</span>
                    </>
                  )}
                </button>
              </div>

              {cameraError && (
                <p
                  role="status"
                  className="mt-3 rounded-xl border border-amber-700/25 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
                >
                  {cameraError}
                </p>
              )}

              {/* Live Camera Preview */}
              {liveCameraOpen && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-forest/25 bg-forest-deep p-2">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="aspect-[4/3] w-full rounded-xl bg-black object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleCaptureFromLiveVideo}
                    className="mt-2.5 flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-forest-deep transition-colors hover:bg-ivory"
                  >
                    <Camera className="h-5 w-5" aria-hidden="true" />
                    <span>{t.takePhotoNow}</span>
                  </button>
                </div>
              )}

              {/* Preparing Indicator */}
              {preparing && (
                <div
                  role="status"
                  className="mt-4 flex items-center gap-2.5 rounded-xl border border-beige bg-parchment px-4 py-3 text-sm text-forest"
                >
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.preparingImage}</span>
                </div>
              )}

              {/* Image Preview */}
              {preparedImage && !preparing && (
                <div className="mt-5 rounded-2xl border border-beige bg-parchment/60 p-3">
                  <div className="relative overflow-hidden rounded-xl bg-forest-deep/5">
                    <img
                      src={preparedImage.previewUrl}
                      alt={t.captureSectionTitle}
                      className="max-h-72 w-full object-contain"
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-olive">
                    <span>
                      {t.compressedBadge} ({preparedImage.sizeKb} KB)
                    </span>
                    <button
                      type="button"
                      onClick={handleResetScan}
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold text-clay transition-colors hover:bg-beige/60"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.retakeButton}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Optional Context Fieldset */}
              <fieldset className="mt-7 space-y-4 border-t border-beige pt-6">
                <legend className="px-1 text-sm font-semibold text-forest">
                  {t.contextFieldsetLegend}
                </legend>

                {parcels.length > 0 && (
                  <div>
                    <label
                      htmlFor={`${formId}-parcel`}
                      className="mb-1.5 block text-xs font-semibold text-earth"
                    >
                      {lang === "ar"
                        ? "ربط بقطعة فلاحية (اختياري)"
                        : lang === "fr"
                          ? "Lier à une parcelle (optionnel)"
                          : "Link to farm parcel (optional)"}
                    </label>
                    <select
                      id={`${formId}-parcel`}
                      name="parcelId"
                      value={parcelId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setParcelId(nextId);
                        const match = parcels.find((p) => p.id === nextId);
                        if (match) {
                          if (match.cropType) setCropType(match.cropType);
                          if (match.region) setRegion(match.region);
                        }
                      }}
                      className="min-h-12 w-full cursor-pointer rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink transition-colors focus:border-forest"
                    >
                      <option value="">
                        {lang === "ar"
                          ? "بدون قطعة محددة"
                          : lang === "fr"
                            ? "Aucune parcelle sélectionnée"
                            : "No specific parcel"}
                      </option>
                      {parcels.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.cropType})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${formId}-crop`}
                      className="mb-1.5 block text-xs font-semibold text-earth"
                    >
                      {t.cropLabel}
                    </label>
                    <select
                      id={`${formId}-crop`}
                      name="cropType"
                      value={cropType}
                      onChange={(e) => setCropType(e.target.value)}
                      className="min-h-12 w-full cursor-pointer rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink transition-colors focus:border-forest"
                    >
                      {t.crops.map((item) => (
                        <option key={item.value || "auto"} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`${formId}-region`}
                      className="mb-1.5 block text-xs font-semibold text-earth"
                    >
                      {t.regionLabel}
                    </label>
                    <select
                      id={`${formId}-region`}
                      name="region"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="min-h-12 w-full cursor-pointer rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink transition-colors focus:border-forest"
                    >
                      {t.regions.map((item) => (
                        <option key={item.value || "all"} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Plant Part Radio Group (4 visible options per selection matrix) */}
                <fieldset>
                  <legend className="mb-2 text-xs font-semibold text-earth">
                    {t.partLabel}
                  </legend>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {t.parts.map((part) => {
                      const radioId = `${formId}-part-${part.value}`;
                      const checked = plantPart === part.value;
                      return (
                        <div key={part.value} className="relative">
                          <input
                            id={radioId}
                            type="radio"
                            name="plantPart"
                            value={part.value}
                            checked={checked}
                            onChange={(e) => setPlantPart(e.target.value)}
                            className="sr-only peer"
                          />
                          <label
                            htmlFor={radioId}
                            className={`flex min-h-11 cursor-pointer select-none items-center justify-center rounded-xl border px-3 py-2 text-center text-xs font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${
                              checked
                                ? "border-forest bg-forest text-ivory"
                                : "border-beige bg-ivory text-earth hover:border-gold"
                            }`}
                          >
                            {part.label}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label
                    htmlFor={`${formId}-note`}
                    className="mb-1.5 block text-xs font-semibold text-earth"
                  >
                    {t.noteLabel}
                  </label>
                  <textarea
                    id={`${formId}-note`}
                    name="farmerNote"
                    rows={2}
                    maxLength={400}
                    value={farmerNote}
                    onChange={(e) => setFarmerNote(e.target.value)}
                    placeholder={t.notePlaceholder}
                    className="w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-olive/60 focus:border-forest"
                  />
                </div>
              </fieldset>

              {/* Validation / Server Errors */}
              {clientError && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-clay/35 bg-red-50 px-4 py-3 text-sm text-red-950"
                >
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-clay"
                    aria-hidden="true"
                  />
                  <span>{clientError}</span>
                </div>
              )}

              {serverError === "not_configured" && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-amber-700/35 bg-amber-50 p-4 text-sm text-amber-950"
                >
                  <p className="font-semibold">{t.errors.notConfiguredTitle}</p>
                  <p className="mt-1 text-xs leading-relaxed">
                    {t.errors.notConfiguredBody}
                  </p>
                </div>
              )}

              {serverError && serverError !== "not_configured" && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-clay/35 bg-red-50 px-4 py-3 text-sm text-red-950"
                >
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-clay"
                    aria-hidden="true"
                  />
                  <span>
                    {serverError === "rate_limited"
                      ? t.errors.rateLimited
                      : serverError === "invalid_image"
                        ? t.errors.invalidImage
                        : serverError === "db_unavailable"
                          ? t.errors.dbUnavailable
                          : t.errors.upstreamFailed}
                  </span>
                </div>
              )}

              {(offlineQueuedNotice || queuedCount > 0) && (
                <div
                  role="status"
                  className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-700/30 bg-amber-50 px-4 py-3 text-xs text-amber-950"
                >
                  <span className="flex items-center gap-2">
                    <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {lang === "ar"
                        ? `تم حفظ ${queuedCount} عملية في الانتظار — ستتم المزامنة تلقائياً عند عودة الأنترنت.`
                        : lang === "fr"
                          ? `${queuedCount} élément(s) en file hors ligne — synchronisation automatique au retour du réseau.`
                          : `${queuedCount} item(s) queued offline — will sync automatically when back online.`}
                    </span>
                  </span>
                  {isOnline && queuedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => void flushOfflineQueue()}
                      className="cursor-pointer rounded-full border border-amber-700/40 bg-white px-3 py-1 font-semibold hover:bg-amber-100"
                    >
                      {lang === "ar"
                        ? "مزامنة الآن"
                        : lang === "fr"
                          ? "Synchroniser"
                          : "Sync now"}
                    </button>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isAnalyzing || preparing}
                className="mt-6 flex min-h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gold px-6 py-3.5 text-base font-semibold text-forest-deep shadow-md transition-colors hover:bg-forest hover:text-ivory disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2
                      className="h-5 w-5 animate-spin"
                      aria-hidden="true"
                    />
                    <span>{t.analyzingButton}</span>
                  </>
                ) : !isOnline ? (
                  <>
                    <WifiOff className="h-5 w-5" aria-hidden="true" />
                    <span>
                      {lang === "ar"
                        ? "حفظ الفحص لإرساله لاحقاً"
                        : lang === "fr"
                          ? "Enregistrer hors ligne"
                          : "Queue scan for sync"}
                    </span>
                  </>
                ) : (
                  <>
                    <Stethoscope className="h-5 w-5" aria-hidden="true" />
                    <span>{t.analyzeButton}</span>
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Right Column: Diagnosis Result + Offline History */}
          <section className="space-y-8 lg:col-span-6">
            <div aria-live="polite">
              {activeResult ? (
                <article
                  className={`rounded-2xl border bg-white p-6 shadow-[0_24px_60px_-24px_rgba(16,64,39,0.2)] sm:p-8 ${
                    statusStyles[activeResult.result.healthStatus].border
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-beige pb-5">
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                          statusStyles[activeResult.result.healthStatus].badge
                        }`}
                      >
                        <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {
                            t.results.statusLabels[
                              activeResult.result.healthStatus
                            ]
                          }
                        </span>
                      </span>

                      <h2
                        ref={resultHeadingRef}
                        tabIndex={-1}
                        className="mt-3 font-serif text-2xl font-semibold text-forest focus:outline-none sm:text-3xl"
                      >
                        {activeResult.result.isPlant
                          ? activeResult.result.plantName
                          : t.results.notAPlantTitle}
                      </h2>

                      <p className="mt-1 text-xs text-olive">
                        {t.results.confidencePrefix}{" "}
                        <strong>
                          {
                            t.results.confidenceLabels[
                              activeResult.result.confidence
                            ]
                          }
                        </strong>{" "}
                        •{" "}
                        {
                          t.results.qualityLabels[
                            activeResult.result.imageQuality
                          ]
                        }
                      </p>
                    </div>

                    {speechSupported && (
                      <button
                        type="button"
                        onClick={handleToggleSpeech}
                        aria-pressed={isSpeaking}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-forest/25 bg-parchment px-4 py-2 text-xs font-semibold text-forest transition-colors hover:border-forest hover:bg-beige"
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX className="h-4 w-4" aria-hidden="true" />
                            <span>{t.results.stopListening}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                            <span>{t.results.listen}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Saved/Scanned Photo Preview */}
                  {activeResult.thumbnailDataUrl && (
                    <div className="mt-5 overflow-hidden rounded-xl border border-beige bg-ivory p-2">
                      <img
                        src={activeResult.thumbnailDataUrl}
                        alt={activeResult.result.plantName}
                        className="max-h-60 w-full rounded-lg object-contain"
                      />
                    </div>
                  )}

                  {/* Official Agronomist Note (from /admin) */}
                  {activeResult.agronomistNote && (
                    <div className="mt-5 rounded-xl border border-emerald-700/35 bg-emerald-50 p-4">
                      <div className="flex items-start gap-2.5">
                        <Stethoscope
                          className="mt-0.5 h-5 w-5 shrink-0 text-emerald-800"
                          aria-hidden="true"
                        />
                        <div>
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-950">
                            {t.results.agronomistReviewTitle}
                          </h3>
                          <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-emerald-950">
                            {activeResult.agronomistNote}
                          </p>
                          {activeResult.reviewedBy && (
                            <p className="mt-1.5 text-xs font-medium text-emerald-800">
                              {t.results.reviewedByPrefix}{" "}
                              {activeResult.reviewedBy}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Darija Summary (if Arabic) */}
                  {activeResult.result.darijaSummary && (
                    <div className="mt-5 rounded-xl border border-gold/40 bg-parchment/90 p-4">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-muted">
                        {t.results.darijaHeading}
                      </h3>
                      <p className="mt-1.5 text-base font-medium leading-relaxed text-forest">
                        {activeResult.result.darijaSummary}
                      </p>
                    </div>
                  )}

                  {/* General Summary */}
                  {activeResult.result.summary && (
                    <div className="mt-5">
                      <h3 className="text-sm font-semibold text-forest">
                        {t.results.summaryHeading}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-earth sm:text-base">
                        {activeResult.result.summary}
                      </p>
                    </div>
                  )}

                  {/* Likely Problems */}
                  <div className="mt-6">
                    <h3 className="text-sm font-semibold text-forest">
                      {t.results.problemsHeading}
                    </h3>
                    {activeResult.result.possibleProblems.length === 0 ? (
                      <p className="mt-2 rounded-xl border border-beige bg-ivory p-3.5 text-sm text-olive">
                        {t.results.noProblemsDetected}
                      </p>
                    ) : (
                      <ul className="mt-2.5 space-y-3">
                        {activeResult.result.possibleProblems.map(
                          (problem, idx) => (
                            <li
                              key={`${problem.name}-${idx}`}
                              className="rounded-xl border border-beige bg-ivory p-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-forest">
                                  {problem.name}
                                </span>
                                <span className="text-xs font-medium text-gold-muted">
                                  {t.results.categoryLabels[problem.category]} •{" "}
                                  {
                                    t.results.likelihoodLabels[
                                      problem.likelihood
                                    ]
                                  }
                                </span>
                              </div>
                              {problem.explanation && (
                                <p className="mt-1.5 text-sm leading-relaxed text-olive">
                                  {problem.explanation}
                                </p>
                              )}
                            </li>
                          )
                        )}
                      </ul>
                    )}
                  </div>

                  {/* Immediate Steps */}
                  {activeResult.result.immediateSteps.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-sm font-semibold text-forest">
                        {t.results.stepsHeading}
                      </h3>
                      <ol className="mt-2.5 space-y-2 text-sm leading-relaxed text-earth">
                        {activeResult.result.immediateSteps.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold text-ivory">
                              {idx + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Prevention Tips */}
                  {activeResult.result.preventionTips.length > 0 && (
                    <div className="mt-6">
                      <h3 className="text-sm font-semibold text-forest">
                        {t.results.preventionHeading}
                      </h3>
                      <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-olive">
                        {activeResult.result.preventionTips.map((tip, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2
                              className="mt-1 h-4 w-4 shrink-0 text-gold-muted"
                              aria-hidden="true"
                            />
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Safety Warning */}
                  <div className="mt-6 rounded-xl border border-amber-700/25 bg-amber-50/70 p-4">
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert
                        className="mt-0.5 h-5 w-5 shrink-0 text-amber-800"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-950">
                          {t.results.safetyHeading}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-amber-950/90 sm:text-sm">
                          {activeResult.result.safetyWarning}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Escalate (WhatsApp + Email Form) + New Scan Actions */}
                  <div className="mt-6 space-y-3 border-t border-beige pt-5">
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <a
                        href={buildWhatsAppHref(activeResult.result)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors ${
                          activeResult.result.healthStatus === "urgent" ||
                          activeResult.result.needsAgronomist
                            ? "bg-emerald-700 text-white shadow-sm hover:bg-emerald-800"
                            : "border border-emerald-700/35 bg-emerald-50 text-emerald-950 hover:bg-emerald-100"
                        }`}
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {activeResult.result.healthStatus === "urgent" ||
                          activeResult.result.needsAgronomist
                            ? t.results.whatsappUrgent
                            : t.results.whatsappShare}
                        </span>
                      </a>

                      <button
                        type="button"
                        onClick={handleEscalateToAgronomist}
                        className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest-deep"
                      >
                        <Stethoscope className="h-4 w-4" aria-hidden="true" />
                        <span>{t.results.askAgronomist}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleResetScan}
                      className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-beige bg-parchment px-5 py-2.5 text-sm font-semibold text-forest transition-colors hover:bg-beige"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      <span>{t.results.newScan}</span>
                    </button>
                  </div>

                  {/* Follow-up Q&A Section (persisted in MongoDB) */}
                  {activeResult.id && (
                    <div className="mt-6 border-t border-beige pt-6">
                      <h3 className="font-serif text-lg font-medium text-forest">
                        {t.followUp.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-olive">
                        {t.followUp.subtitle}
                      </p>

                      {activeResult.followUps.length > 0 && (
                        <ul className="mt-4 space-y-3">
                          {activeResult.followUps.map((item, idx) => (
                            <li
                              key={`${item.createdAt}-${idx}`}
                              className="space-y-2 rounded-xl border border-beige bg-ivory p-4 text-sm"
                            >
                              <div>
                                <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-gold-muted">
                                  {t.followUp.farmerTag}
                                </span>
                                <p className="mt-0.5 font-medium text-forest">
                                  {item.question}
                                </p>
                              </div>
                              <div className="border-t border-beige/70 pt-2">
                                <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-olive">
                                  {t.followUp.advisorTag}
                                </span>
                                <p className="mt-0.5 whitespace-pre-line leading-relaxed text-earth">
                                  {item.answer}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}

                      <form
                        onSubmit={handleFollowUpSubmit}
                        className="mt-4 space-y-3"
                        noValidate
                      >
                        <div>
                          <label
                            htmlFor={`${formId}-followup`}
                            className="mb-1.5 block text-xs font-semibold text-earth"
                          >
                            {t.followUp.questionLabel}
                          </label>
                          <textarea
                            id={`${formId}-followup`}
                            name="question"
                            rows={2}
                            maxLength={500}
                            value={followUpQuestion}
                            onChange={(e) => {
                              setFollowUpQuestion(e.target.value);
                              setFollowUpClientError(null);
                            }}
                            placeholder={t.followUp.placeholder}
                            disabled={!isOnline || isSendingFollowUp}
                            className="w-full rounded-xl border border-beige bg-ivory px-3.5 py-2.5 text-base text-ink placeholder:text-olive/60 focus:border-forest disabled:opacity-60"
                          />
                        </div>

                        {(followUpClientError || followUpServerError) && (
                          <p
                            role="alert"
                            className="rounded-xl border border-clay/35 bg-red-50 px-3.5 py-2.5 text-xs text-red-950"
                          >
                            {followUpClientError ||
                              (followUpServerError === "rate_limited"
                                ? t.errors.rateLimited
                                : followUpServerError === "db_unavailable"
                                  ? t.errors.dbUnavailable
                                  : t.errors.upstreamFailed)}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-2.5">
                          {voiceSupported && (
                            <button
                              type="button"
                              disabled={!isOnline || isSendingFollowUp}
                              onClick={handleToggleVoiceQuestion}
                              aria-pressed={isListeningVoice}
                              className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                isListeningVoice
                                  ? "border-clay bg-red-50 text-red-900"
                                  : "border-beige bg-parchment text-forest hover:border-gold"
                              }`}
                            >
                              {isListeningVoice ? (
                                <>
                                  <MicOff
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                  <span>{t.followUp.voiceStop}</span>
                                </>
                              ) : (
                                <>
                                  <Mic className="h-4 w-4" aria-hidden="true" />
                                  <span>{t.followUp.voiceStart}</span>
                                </>
                              )}
                            </button>
                          )}

                          <button
                            type="submit"
                            disabled={!isOnline || isSendingFollowUp}
                            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-forest-deep transition-colors hover:bg-forest hover:text-ivory disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {isSendingFollowUp ? (
                              <>
                                <Loader2
                                  className="h-4 w-4 animate-spin"
                                  aria-hidden="true"
                                />
                                <span>{t.followUp.sending}</span>
                              </>
                            ) : (
                              <>
                                <Send className="h-4 w-4" aria-hidden="true" />
                                <span>{t.followUp.send}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  <p className="mt-4 text-[0.72rem] text-olive/80">
                    {t.results.providerPrefix} {PUBLIC_AI_LABEL}
                  </p>
                </article>
              ) : (
                <div className="rounded-2xl border border-dashed border-beige bg-parchment/50 p-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-forest">
                    <Leaf className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-serif text-xl font-medium text-forest">
                    {t.results.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-olive">
                    {t.subtitle}
                  </p>
                </div>
              )}
            </div>

            {/* Database Scan History */}
            <div className="rounded-2xl border border-beige bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <History
                    className="h-5 w-5 text-gold-muted"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-serif text-xl font-medium text-forest">
                      {t.history.title}
                    </h2>
                    <p className="text-xs text-olive">{t.history.subtitle}</p>
                  </div>
                </div>

                {scans.length > 0 && (
                  <button
                    type="button"
                    disabled={isUpdatingHistory}
                    onClick={handleClearHistory}
                    className="min-h-10 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold text-clay transition-colors hover:bg-parchment disabled:opacity-60"
                  >
                    {t.history.clearAll}
                  </button>
                )}
              </div>

              {!dbConfigured ? (
                <p className="mt-4 text-sm text-amber-900">
                  {t.history.dbNotConfigured}
                </p>
              ) : scans.length === 0 ? (
                <p className="mt-4 text-sm text-olive">{t.history.empty}</p>
              ) : (
                <ul className="mt-4 divide-y divide-beige">
                  {scans.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        {item.thumbnailDataUrl ? (
                          <img
                            src={item.thumbnailDataUrl}
                            alt=""
                            className="h-12 w-12 shrink-0 rounded-lg border border-beige object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-parchment text-forest">
                            <Leaf className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-forest">
                            {item.result.plantName}
                          </p>
                          <p className="truncate text-xs text-olive">
                            {t.results.statusLabels[item.result.healthStatus]} •{" "}
                            {new Date(item.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveResult({
                              id: item.id,
                              result: item.result,
                              thumbnailDataUrl:
                                item.imageDataUrl ||
                                item.thumbnailDataUrl ||
                                undefined,
                              agronomistNote: item.agronomistNote ?? null,
                              reviewedBy: item.reviewedBy ?? null,
                              followUps: item.followUps ?? [],
                            })
                          }
                          className="min-h-10 cursor-pointer rounded-lg border border-beige bg-parchment px-3 py-1.5 text-xs font-semibold text-forest transition-colors hover:bg-beige"
                        >
                          {t.history.openScan}
                        </button>
                        <button
                          type="button"
                          disabled={isUpdatingHistory}
                          onClick={() => handleDeleteHistoryItem(item.id)}
                          aria-label={`${t.history.deleteScan}: ${item.result.plantName}`}
                          className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-lg text-olive transition-colors hover:bg-parchment hover:text-clay disabled:opacity-60"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
