import type { Language } from "./translations";

export interface AssistantCopy {
  meta: {
    title: string;
    description: string;
  };
  eyebrow: string;
  headline: string;
  subtitle: string;
  backHome: string;
  goToDiagnostic: string;
  tapToSpeak: string;
  recording: string;
  tapToStop: string;
  thinking: string;
  micUnavailable: string;
  textLabel: string;
  textPlaceholder: string;
  sendButton: string;
  listen: string;
  stopListening: string;
  askAgain: string;
  clearChat: string;
  farmerTag: string;
  advisorTag: string;
  emptyState: string;
  examplesTitle: string;
  examples: string[];
  errors: {
    notConfigured: string;
    rateLimited: string;
    upstreamFailed: string;
  };
}

export const assistantCopy: Record<Language, AssistantCopy> = {
  ar: {
    meta: {
      title: "المساعد الصوتي بالدارجة — ناتوريلا (Naturella)",
      description:
        "تحدث بالدارجة المغربية مع المساعد الفلاحي الذكي للحصول على نصائح سريعة ومسموعة حول السقي، التقليم، والأمراض.",
    },
    eyebrow: "المساعد الصوتي بالدارجة • مجاني",
    headline: "تكلّم بالدارجة وخذ النصيحة الفلاحية مباشرة",
    subtitle:
      "بلا ما تحتاج تكتب — اضغط على الميكروفون، سول على شجرة الزيتون، السقي بالتنقيط، أو أي مشكل في الضيعة، واسمع الجواب بالدارجة.",
    backHome: "العودة للرئيسية",
    goToDiagnostic: "فحص صورة بالكاميرا",
    tapToSpeak: "اضغط وتكلّم",
    recording: "جاري الاستماع... تكلم الآن",
    tapToStop: "اضغط للإيقاف والإرسال",
    thinking: "جاري فهم سؤالك وتجهيز الجواب...",
    micUnavailable:
      "تعذر تشغيل الميكروفون في هذا المتصفح. يمكنك كتابة سؤالك في الخانة أسفله.",
    textLabel: "أو اكتب سؤالك هنا",
    textPlaceholder: "مثال: شحال خاصني نسقي شجرة الزيتون فالصيف؟",
    sendButton: "إرسال",
    listen: "اسمع الجواب",
    stopListening: "إيقاف الصوت",
    askAgain: "سؤال جديد",
    clearChat: "مسح المحادثة",
    farmerTag: "سؤال الفلاح",
    advisorTag: "جواب المساعد",
    emptyState: "اضغط على زر الميكروفون الكبير وابدأ الكلام.",
    examplesTitle: "أمثلة لأسئلة بالدارجة:",
    examples: [
      "شحال خاصني نسقي الزيتون بالتنقيط هاد الأسبوع؟",
      "أوراق حب الملوك بدات كتصفر، شنو ندير؟",
      "فوقاش الوقت المناسب للزبير ديال اللوز؟",
    ],
    errors: {
      notConfigured: "مفتاح GEMINI_API_KEY غير مفعّل بعد على الخادم.",
      rateLimited: "تم بلوغ الحد المجاني المؤقت. انتظر قليلاً ثم أعد المحاولة.",
      upstreamFailed: "تعذر الاتصال بالمساعد الصوتي حالياً. حاول مرة أخرى.",
    },
  },
  fr: {
    meta: {
      title: "Assistant Vocal Agricole — Naturella",
      description:
        "Posez vos questions agricoles à la voix en Darija ou en français et écoutez les conseils pratiques.",
    },
    eyebrow: "ASSISTANT VOCAL • GRATUIT",
    headline: "Parlez directement à votre conseiller agricole",
    subtitle:
      "Appuyez sur le micro, posez votre question à voix haute (en Darija ou en français) sur l'irrigation, la taille ou vos arbres, et écoutez la réponse.",
    backHome: "Retour à l'accueil",
    goToDiagnostic: "Diagnostic photo",
    tapToSpeak: "Appuyer pour parler",
    recording: "Écoute en cours...",
    tapToStop: "Appuyer pour envoyer",
    thinking: "Analyse de votre question...",
    micUnavailable:
      "Le microphone n'est pas disponible sur ce navigateur. Saisissez votre question ci-dessous.",
    textLabel: "Ou écrivez votre question",
    textPlaceholder: "Ex : Quelle fréquence d'arrosage pour l'olivier en été ?",
    sendButton: "Envoyer",
    listen: "Écouter",
    stopListening: "Arrêter",
    askAgain: "Nouvelle question",
    clearChat: "Effacer",
    farmerTag: "Agriculteur",
    advisorTag: "Conseiller IA",
    emptyState: "Appuyez sur le bouton micro pour poser votre question.",
    examplesTitle: "Exemples de questions :",
    examples: [
      "Combien d'eau par olivier en goutte-à-goutte cette semaine ?",
      "Les feuilles de cerisier jaunissent, que faire ?",
      "Quand tailler l'amandier sans risque ?",
    ],
    errors: {
      notConfigured: "GEMINI_API_KEY non configurée sur le serveur.",
      rateLimited: "Quota gratuit temporairement atteint. Patientez quelques minutes.",
      upstreamFailed: "Impossible de joindre l'assistant vocal pour le moment.",
    },
  },
  en: {
    meta: {
      title: "Voice-First Darija Farm Assistant — Naturella",
      description:
        "Speak directly in Moroccan Darija, Arabic, French, or English to get practical farming advice read aloud.",
    },
    eyebrow: "VOICE-FIRST ASSISTANT • FREE",
    headline: "Speak your farming question, hear the answer",
    subtitle:
      "No typing needed — tap the microphone, ask about drip irrigation, pruning, or orchard issues in Darija or English, and listen to the reply.",
    backHome: "Back to home",
    goToDiagnostic: "Camera check",
    tapToSpeak: "Tap to speak",
    recording: "Listening... speak now",
    tapToStop: "Tap to stop & send",
    thinking: "Understanding your question...",
    micUnavailable:
      "Microphone is unavailable in this browser. You can type your question below.",
    textLabel: "Or type your question",
    textPlaceholder: "e.g., How much drip water does olive need this week?",
    sendButton: "Send",
    listen: "Listen",
    stopListening: "Stop audio",
    askAgain: "Ask another",
    clearChat: "Clear chat",
    farmerTag: "Farmer",
    advisorTag: "Advisor",
    emptyState: "Tap the large microphone button above to start speaking.",
    examplesTitle: "Example questions:",
    examples: [
      "How much drip water for olive trees this week?",
      "Cherry leaves are turning yellow, what should I do?",
      "When is the best time to prune almonds?",
    ],
    errors: {
      notConfigured: "GEMINI_API_KEY is not configured on the server.",
      rateLimited: "Free quota temporarily reached. Please wait a moment.",
      upstreamFailed: "Could not reach the voice assistant right now.",
    },
  },
};
