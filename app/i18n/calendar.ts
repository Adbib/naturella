import type { Language } from "./translations";

export type SeasonId = "winter" | "spring" | "summer" | "autumn";

export type CalendarIllustrationId =
  | "pruning"
  | "compost"
  | "bloom"
  | "pest_watch"
  | "citrus_care"
  | "irrigation"
  | "heat_guard"
  | "mulching"
  | "almond_care"
  | "tomato_care"
  | "harvest"
  | "soil_prep";

export interface CalendarCardItem {
  id: string;
  season: SeasonId;
  /** 1-indexed calendar months covered by this card (e.g. [1] for January) */
  monthNumbers: number[];
  months: string;
  crop: string;
  title: string;
  summary: string;
  /** Concise ~30-second spoken script optimized for audio playback */
  voiceScript: string;
  durationSec: number;
  illustration: CalendarIllustrationId;
  quickTip: string;
  tasks: string[];
  beeSafeNote?: string;
}

export interface CalendarCopy {
  meta: {
    title: string;
    description: string;
  };
  eyebrow: string;
  headline: string;
  subtitle: string;
  backHome: string;
  goToDiagnostic: string;
  goToWeather: string;
  listen: string;
  stopListening: string;
  audioBadge: string;
  viewModeMonth: string;
  viewModeSeason: string;
  allMonths: string;
  allSeasons: string;
  allCrops: string;
  currentMonthTag: string;
  quickTipLabel: string;
  emptyState: string;
  monthShortNames: string[];
  monthFullNames: string[];
  seasons: Record<SeasonId, string>;
  beeSafeLabel: string;
  cropFilters: Array<{ id: string; label: string }>;
  items: CalendarCardItem[];
}

export const calendarCopy: Record<Language, CalendarCopy> = {
  ar: {
    meta: {
      title: "التقويم الفلاحي المغربي الشهري وبطاقات 30 ثانية — ناتوريلا",
      description:
        "تقويم شهري مصور للأشجار والمحاصيل المغربية (الزيتون، اللوز، حب الملوك، الحوامض، الطماطم، الحبوب) مع شرح صوتي في 30 ثانية بالدارجة.",
    },
    eyebrow: "التقويم الفلاحي • بطاقات 30 ثانية",
    headline: "دليل شهري مصوّر للأشغال في الضيعة المغربية",
    subtitle:
      "بطاقة قصيرة في 30 ثانية لكل شهر ولكل محصول مع رسم توضيحي وشرح صوتي بالدارجة: الزبير، التسميد، حماية النحل وقت الإزهار، السقي بالتنقيط، والجني.",
    backHome: "العودة للرئيسية",
    goToDiagnostic: "فحص النبات بالكاميرا",
    goToWeather: "الطقس والسقي",
    listen: "استمع (30 ثانية)",
    stopListening: "إيقاف الصوت",
    audioBadge: "دليل 30 ثانية",
    viewModeMonth: "شهر بشهر",
    viewModeSeason: "حسب الفصل",
    allMonths: "كل الشهور",
    allSeasons: "كل الفصول",
    allCrops: "كل المحاصيل",
    currentMonthTag: "هذا الشهر",
    quickTipLabel: "نصيحة سريعة",
    emptyState: "لا توجد بطاقات مطابقة لهذا الشهر والمحصول. جرّب عرض كل المحاصيل.",
    monthShortNames: [
      "يناير",
      "فبراير",
      "مارس",
      "أبريل",
      "ماي",
      "يونيو",
      "يوليوز",
      "غشت",
      "شتنبر",
      "أكتوبر",
      "نونبر",
      "دجنبر",
    ],
    monthFullNames: [
      "يناير",
      "فبراير",
      "مارس",
      "أبريل",
      "ماي",
      "يونيو",
      "يوليوز",
      "غشت",
      "شتنبر",
      "أكتوبر",
      "نونبر",
      "دجنبر",
    ],
    seasons: {
      winter: "الشتاء (دجنبر - فبراير)",
      spring: "الربيع (مارس - ماي)",
      summer: "الصيف (يونيو - غشت)",
      autumn: "الخريف (شتنبر - نونبر)",
    },
    beeSafeLabel: "تنبيه حماية النحل",
    cropFilters: [
      { id: "olive", label: "الزيتون" },
      { id: "almond", label: "اللوز" },
      { id: "cherry_apple", label: "حب الملوك / التفاح" },
      { id: "citrus", label: "الحوامض" },
      { id: "tomato_veg", label: "الطماطم / الخضر" },
      { id: "fig_pomegranate", label: "التين / الرمان" },
      { id: "cereals", label: "الحبوب" },
    ],
    items: [
      {
        id: "jan-winter-compost",
        season: "winter",
        monthNumbers: [1],
        months: "يناير",
        crop: "الزيتون واللوز والحوامض",
        title: "التسميد العضوي وحماية الجذور من الصقيع",
        summary:
          "فيناير كيكون البرد والجليد فالمناطق الجبلية؛ الغبار البلدي المتحلل كيدفي الجذور وكيقوي التربة قبل الربيع.",
        voiceScript:
          "فشهر يناير، حط الغبار البلدي المتحلل داير على الجذور ديال الزيتون واللوز قبل الشتاء. تجنب الزبير فالأيام اللي فيها الصقيع القوي، وعزل المنقطات وروبينيات السقي باش ما يتجمدوش ويتفرقعو.",
        durationSec: 30,
        illustration: "compost",
        quickTip: "أضف الغبار على بعد 40 سم من الجذع باش ما يتحرقوش الجذور.",
        tasks: [
          "وضع الغبار البلدي المتحلل حول محيط الأشجار قبل الأمطار.",
          "تفادي التقليم في الصباحات الباردة جداً التي فيها جليد.",
          "مراقبة تصريف المياه حتى لا تتجمع قرب جذوع الأشجار.",
        ],
      },
      {
        id: "winter-pruning",
        season: "winter",
        monthNumbers: [2],
        months: "فبراير",
        crop: "الزيتون واللوز وحب الملوك",
        title: "الزبير الشتوي (التقليم) وتنظيف البستان",
        summary:
          "فبراير هو الوقت المثالي لتقليم الأغصان اليابسة والمتشابكة باش يدخل الضو والهوا لوسط الشجرة ونقللوا من الأمراض الفطرية.",
        voiceScript:
          "ففبراير، بدا الزبير ديال الزيتون واللوز وحب الملوك. حيد العود اليابس والغصان اللي كتتقاطع فوسط الشجرة باش يدخل الضو. ديما عقم المقص قبل ما تدوز من شجرة لأخرى، وبعد العود المريض على الضيعة.",
        durationSec: 30,
        illustration: "pruning",
        quickTip: "اقطع بميل خفيف باش ما يبقاش الماء واقف فوق الجرح.",
        tasks: [
          "قطع الأغصان المتشابكة والميتة بأدوات معقمة.",
          "حرق أو إبعاد الأغصان المصابة خارج البستان.",
          "حماية الجروح الكبيرة بعجينة واقية من الفطريات.",
        ],
      },
      {
        id: "spring-bloom",
        season: "spring",
        monthNumbers: [3],
        months: "مارس",
        crop: "اللوز وحب الملوك والتفاح والحوامض",
        title: "الإزهار والعقد وحماية النحل",
        summary:
          "وقت النوار حساس بزاف؛ النحل هو اللي كيدير التلقيح ويعطي الغلة، لذلك ممنوع رش المبيدات الحشرية وقت تفتح الأزهار.",
        voiceScript:
          "فشهر مارس، الأشجار كتدير النوار والنحل كيخدم فالتلقيح. الله يخليك ما ترش حتى شي مبيد حشري فهاد الوقت. غير راقب الرطوبة وبدا السقي بالتنقيط إذا قلّت الشتا.",
        durationSec: 30,
        illustration: "bloom",
        quickTip: "سقِ برفق قبل فتح الأزهار لتجنب تساقط النوار.",
        tasks: [
          "عدم رش أي مبيد حشري أثناء تفتح الأزهار لحماية النحل.",
          "بدء السقي المنتظم بالتنقيط عند قلة الأمطار الربيعية.",
          "وضع خلايا النحل بعيداً عن ممرات العمل لتفادي إزعاجها.",
        ],
        beeSafeNote: "تجنب الرش تماماً وقت الإزهار أو استشر خبير تعاونية ناتوريلا.",
      },
      {
        id: "apr-pest-watch",
        season: "spring",
        monthNumbers: [4],
        months: "أبريل",
        crop: "الزيتون والحوامض والطماطم والخضر",
        title: "مراقبة عين الطاووس وحشرة المنّ (Pucerons)",
        summary:
          "مع ارتفاع الحرارة ورطوبة الصباح، كتبان بقع عين الطاووس فالزيتون وحشرة المنّ فوق البراعم الجديدة.",
        voiceScript:
          "فأبريل، طل على الأوراق الصغار كل سيمانة. قلب على بقع عين الطاووس فالزيتون وعلى المنّ فالحوامض والطماطم. إذا شفتي شي علامة غير طبيعية، صورها بكاميرا ناتوريلا قبل ما دير أي دواء.",
        durationSec: 30,
        illustration: "pest_watch",
        quickTip: "تفتيش 5 أشجار في كل جهة كيبين المشكل قبل ما ينتشر.",
        tasks: [
          "فحص ظهر الأوراق الجديدة أسبوعياً بحثاً عن المنّ أو العناكب.",
          "مراقبة بقع دائرية على أوراق الزيتون (عين الطاووس).",
          "استعمال الصابون الأسود أو الحلول الطبيعية أولاً عند الإصابة الخفيفة.",
        ],
      },
      {
        id: "may-citrus-care",
        season: "spring",
        monthNumbers: [5],
        months: "ماي",
        crop: "الحوامض والزيتون وحب الملوك",
        title: "تغذية الثمار الصغيرة وتعديل السقي",
        summary:
          "فماي كتبدا الحبة تعقد وتكبر؛ خاصها سقي منتظم بلا إفراط وتسميد متوازن باش ما تطيحش الثمار.",
        voiceScript:
          "فشهر ماي، العقد ديال الزيتون والحوامض خاصو انتظام فالماء. إلا كان العطش أو كثرة الماء، الحبة كتطيح. نقّي الروبينيات والمنقطات دابا قبل ما تبدا سخونية الصيف.",
        durationSec: 30,
        illustration: "citrus_care",
        quickTip: "ثلاث سقيات متوازنة أحسن من سقية وحدة غزيرة.",
        tasks: [
          "ضبط جدول السقي بالتنقيط حسب عمر الأشجار ونوع التربة.",
          "إزالة الأعشاب الضارة حول الجذوع لتفادي منافسة الماء.",
          "تثبيت مصائد غذائية أو لاصقة لمراقبة الذبابة المبكرة.",
        ],
      },
      {
        id: "summer-drip",
        season: "summer",
        monthNumbers: [6],
        months: "يونيو",
        crop: "كل الأشجار والخضروات",
        title: "تدبير السقي بالتنقيط في الصباح الباكر",
        summary:
          "مع دخول الصيف، السقي بين الفجر والصباح الباكر كيوفر حتى 30% من الماء وكيوصل الرطوبة للجذور قبل التبخر.",
        voiceScript:
          "فيونيو كيبدا الصهد. شغّل الكوت آ كوت بين الخمسة ونص والتمنية ونص دالصباح باش ما يضيعش الماء بالتبخر. نظف المنقطات كل جوج سيمانات باش كل شجرة تاخد حقها قد قد.",
        durationSec: 30,
        illustration: "irrigation",
        quickTip: "تفقد ضغط الماء عند آخر الشطر باش تتأكد ما كاين حتى انسداد.",
        tasks: [
          "تشغيل التنقيط بين 05:30 و08:30 صباحاً لتقليل التبخر.",
          "تنظيف المنقطات (Goutteurs) كل أسبوعين لضمان توزيع متساوٍ.",
          "مراقبة علامات العطش على أوراق الصباح قبل الزوال.",
        ],
      },
      {
        id: "jul-heat-guard",
        season: "summer",
        monthNumbers: [7],
        months: "يوليوز",
        crop: "الزيتون والحوامض والتين والرمان",
        title: "مقاومة الشرگي وموجات الحرارة",
        summary:
          "في يوليوز ومع رياح الشرگي الحارة، تغطية التربة بالتبن (Paillage) كتحفظ الرطوبة وكتحمي الثمار من الاحتراق.",
        voiceScript:
          "فيوليوز ومع رياح الشرگي، ما تحرثش التربة لأنها كتفقد الماء ديالها بسرعة. غطي داير الشجرة بالتبن أو بقايا التقليم باش تبقى باردة. وزيد شوية فالسقي فالأيام اللي فيها الحرارة فوق 38 درجة.",
        durationSec: 30,
        illustration: "heat_guard",
        quickTip: "لا ترش أي دواء بالنهار ملي تفوت الحرارة 30 درجة.",
        tasks: [
          "تغطية التربة بالتبن أو بقايا التقليم للاحتفاظ بالرطوبة.",
          "تأجيل الرش أو الحرث الثقيل إلى حين تراجع موجة الشرگي.",
          "تعديل وقت السقي ليلاً أو فجراً أثناء موجات الحر الشديد.",
        ],
      },
      {
        id: "aug-tomato-mulch",
        season: "summer",
        monthNumbers: [8],
        months: "غشت",
        crop: "الطماطم والخضر والزيتون",
        title: "حماية الطماطم من توتا أبسولوتا والإجهاد",
        summary:
          "غشت هو ذروة ذبابة الطماطم (Tuta absoluta) والإجهاد المائي؛ المراقبة بالمصائد والفرز اليومي كتقلل الخسارة.",
        voiceScript:
          "فغشت، راقب وراق الطماطم مزيان ضد حشرة توتا أبسولوتا. ركب المصائد المائية واللاصقة الصفرا، وحيد الوريقات اللي فيها خطوط بيضا باش ما تدوزش للثمار.",
        durationSec: 30,
        illustration: "tomato_care",
        quickTip: "غطّي الثمار بأوراق النبات الصحية لحمايتها من ضربة الشمس.",
        tasks: [
          "تركيب ومراقبة مصائد توتا أبسولوتا في الخضر والطماطم.",
          "إزالة الأوراق المصابة والثمار المتضررة في أكياس مغلقة.",
          "الحفاظ على رطوبة مستقرة لتفادي تشقق الطماطم والرمان.",
        ],
      },
      {
        id: "sep-almond-fig",
        season: "autumn",
        monthNumbers: [9],
        months: "شتنبر",
        crop: "اللوز والتين والرمان",
        title: "جني اللوز والتين وتهوية البستان",
        summary:
          "شتنبر هو وقت جني اللوز والتين والرمان؛ التجفيف فمكان مهوّى كيرفع الجودة وكيبعد العفن.",
        voiceScript:
          "فشتنبر، بدا جني اللوز فاش كيتحل القشور الخضرا. نشفو مزيان فمكان مظلل ومهوّى قبل التخزين. وبالنسبة للرمان والتين، جمع الفواكه اللي طاحت باش ما تجيبش الذباب.",
        durationSec: 30,
        illustration: "almond_care",
        quickTip: "تجنب تخزين اللوز رطباً باش ما يضربوش العفن.",
        tasks: [
          "جني اللوز عند تشقق القشرة الخارجية وتجفيفه في الظل.",
          "إزالة الفواكه المتساقطة من تحت أشجار التين والرمان.",
          "فحص مخازن الحبوب والمحاصيل للرطوبة والتهوية.",
        ],
      },
      {
        id: "autumn-harvest",
        season: "autumn",
        monthNumbers: [10],
        months: "أكتوبر",
        crop: "الزيتون والرمان والتين والحبوب",
        title: "الجني السليم للزيتون بلا ضرب الأغصان",
        summary:
          "الجني باليد أو بالمشط البلاستيكي كيحافظ على جودة الزيت ويحمي البراعم والأغصان من مرض السل (Tuberculose).",
        voiceScript:
          "فأكتوبر مع جني الزيتون، بعد على العصي القاصحة اللي كتجرح الشجرة وتدخل بكتيريا السل. جني بشوية ودير الزيتون فصناديق مهوية باش يمشي للمعصرة فنفس النهار أو الغد.",
        durationSec: 30,
        illustration: "harvest",
        quickTip: "عصر الزيتون خلال 24 ساعة كيحافظ على الحموضة النازلة.",
        tasks: [
          "تجنب ضرب أغصان الزيتون بالعصي لتفادي جروح بكتيريا السل.",
          "نقل الزيتون في صناديق مثقوبة بدلاً من الأكياس البلاستيكية.",
          "إزالة الثمار المتساقطة لتقليل ذبابة الزيتون في الموسم القادم.",
        ],
      },
      {
        id: "nov-soil-prep",
        season: "autumn",
        monthNumbers: [11],
        months: "نونبر",
        crop: "الحبوب والخضر والزيتون",
        title: "تهيئة التربة والزرع بعد أولى الأمطار",
        summary:
          "بعد أولى تساقطات الخريف، كيكون الوقت مناسب للحرث الخفيف وزرع الحبوب والخضر الشتوية.",
        voiceScript:
          "فنونبر، ملي كطيح الشتا الأولى وتلين الأرض، حرث حرث خفيف بلا ما تقلب التربة عميق بزاف. اختار بذور معتمدة ديال القمح أو الشعير، ودير تسميد أساسي متوازن.",
        durationSec: 30,
        illustration: "soil_prep",
        quickTip: "تحقق من رطوبة التربة على عمق 10 سم قبل البذر.",
        tasks: [
          "حرث خفيف وتسميد أساسي للحبوب والخضر بعد أولى الأمطار.",
          "استخدام بذور منتقاة وملائمة لقلة التساقطات.",
          "تنظيف قنوات تصريف الأمطار في البساتين المنحدرة.",
        ],
      },
      {
        id: "dec-dormancy-prep",
        season: "winter",
        monthNumbers: [12],
        months: "دجنبر",
        crop: "الزيتون واللوز والحوامض",
        title: "راحة الشتاء وصيانة شبكة التنقيط",
        summary:
          "فدجنبر كتسترح الأشجار المثمرة؛ هاد الشهر مثالي لصيانة الفلاتر والأنابيب وتنقية البستان.",
        voiceScript:
          "فدجنبر، الشجر كيدخل لراحة الشتاء. استغل الوقت ونظف الفلتر ديال الماء، صلح أي تسرب فالأنابيب، وسجل مصاريف ومداخيل الموسم فدفتر الضيعة ديال ناتوريلا.",
        durationSec: 30,
        illustration: "irrigation",
        quickTip: "تصفية المياه من الشبكة قبل البرد القارس كتحميها من التشقق.",
        tasks: [
          "غسل فلاتر التنقيط وفحص المضخة والأنابيب.",
          "إزالة الأغصان المكسورة بعد الرياح أو الجني.",
          "مراجعة حسابات الموسم الماضي وتخطيط سقي السنة الجديدة.",
        ],
      },
    ],
  },
  fr: {
    meta: {
      title: "Calendrier Agricole Mensuel & Cartes 30s — Naturella",
      description:
        "Calendrier mois par mois illustré pour les vergers et cultures du Maroc (olivier, amandier, cerisier, agrumes, tomate, céréales) avec guides audio de 30 secondes.",
    },
    eyebrow: "CALENDRIER AGRICOLE • CARTES 30S",
    headline: "Calendrier mensuel illustré des vergers marocains",
    subtitle:
      "Une carte visuelle de 30 secondes par mois avec illustration dédiée et lecture audio : taille, fertilisation, protection des abeilles, goutte-à-goutte et récolte.",
    backHome: "Retour à l'accueil",
    goToDiagnostic: "Diagnostic photo",
    goToWeather: "Météo & Eau",
    listen: "Écouter (30s)",
    stopListening: "Arrêter l'audio",
    audioBadge: "Guide 30s",
    viewModeMonth: "Mois par mois",
    viewModeSeason: "Par saison",
    allMonths: "Tous les mois",
    allSeasons: "Toutes les saisons",
    allCrops: "Toutes les cultures",
    currentMonthTag: "Ce mois-ci",
    quickTipLabel: "Astuce rapide",
    emptyState:
      "Aucune carte ne correspond à ce mois et cette culture. Essayez toutes les cultures.",
    monthShortNames: [
      "Jan",
      "Fév",
      "Mar",
      "Avr",
      "Mai",
      "Juin",
      "Juil",
      "Août",
      "Sep",
      "Oct",
      "Nov",
      "Déc",
    ],
    monthFullNames: [
      "Janvier",
      "Février",
      "Mars",
      "Avril",
      "Mai",
      "Juin",
      "Juillet",
      "Août",
      "Septembre",
      "Octobre",
      "Novembre",
      "Décembre",
    ],
    seasons: {
      winter: "Hiver (Déc - Fév)",
      spring: "Printemps (Mar - Mai)",
      summer: "Été (Juin - Août)",
      autumn: "Automne (Sep - Nov)",
    },
    beeSafeLabel: "Protection des abeilles",
    cropFilters: [
      { id: "olive", label: "Olivier" },
      { id: "almond", label: "Amandier" },
      { id: "cherry_apple", label: "Cerisier / Pommier" },
      { id: "citrus", label: "Agrumes" },
      { id: "tomato_veg", label: "Tomate / Maraîchage" },
      { id: "fig_pomegranate", label: "Figuier / Grenadier" },
      { id: "cereals", label: "Céréales" },
    ],
    items: [
      {
        id: "jan-winter-compost",
        season: "winter",
        monthNumbers: [1],
        months: "Janvier",
        crop: "Olivier, amandier, agrumes",
        title: "Fumure organique et protection contre le gel",
        summary:
          "En janvier, apportez du fumier composté pour nourrir et protéger les racines avant la reprise printanière.",
        voiceScript:
          "En janvier, apportez du fumier bien composté en couronne autour des oliviers et amandiers avant les pluies. Évitez la taille les matins de gel sévère et purgez les conduites exposées.",
        durationSec: 30,
        illustration: "compost",
        quickTip: "Gardez le fumier à 40 cm du tronc pour protéger l'écorce.",
        tasks: [
          "Épandre du compost mûr au pied des arbres avant les pluies.",
          "Reporter toute coupe lors des gelées matinales.",
          "Vérifier le drainage pour éviter l'eau stagnante au collet.",
        ],
      },
      {
        id: "winter-pruning",
        season: "winter",
        monthNumbers: [2],
        months: "Février",
        crop: "Olivier, amandier, cerisier",
        title: "Taille d'hiver et nettoyage du verger",
        summary:
          "Février est idéal pour aérer le cœur des arbres, supprimer le bois mort et limiter les maladies fongiques.",
        voiceScript:
          "En février, commencez la taille hivernale de l'olivier, de l'amandier et du cerisier. Aérez le centre de l'arbre, désinfectez vos outils entre chaque pied et évacuez le bois malade.",
        durationSec: 30,
        illustration: "pruning",
        quickTip: "Taillez légèrement en biais pour évacuer l'eau de pluie.",
        tasks: [
          "Couper les branches sèches ou croisées avec des outils désinfectés.",
          "Évacuer les rameaux malades hors de la parcelle.",
          "Protéger les grosses plaies de taille avec un mastic cicatrisant.",
        ],
      },
      {
        id: "spring-bloom",
        season: "spring",
        monthNumbers: [3],
        months: "Mars",
        crop: "Amandier, cerisier, pommier, agrumes",
        title: "Floraison, nouaison et protection des abeilles",
        summary:
          "La floraison conditionne le rendement : zéro insecticide tant que les fleurs sont ouvertes.",
        voiceScript:
          "En mars, les arbres fleurissent et les abeilles assurent la pollinisation. Ne pulvérisez aucun insecticide pendant la floraison. Lancez un goutte-à-goutte léger si les pluies manquent.",
        durationSec: 30,
        illustration: "bloom",
        quickTip: "Une irrigation régulière avant floraison limite la chute des fleurs.",
        tasks: [
          "Ne jamais pulvériser d'insecticide pendant la pleine floraison.",
          "Démarrer le goutte-à-goutte si les pluies de printemps sont faibles.",
          "Installer les ruches à l'écart des passages de travail.",
        ],
        beeSafeNote:
          "Préservez les ruches : aucun traitement chimique pendant l'ouverture des fleurs.",
      },
      {
        id: "apr-pest-watch",
        season: "spring",
        monthNumbers: [4],
        months: "Avril",
        crop: "Olivier, agrumes, tomate, maraîchage",
        title: "Surveillance œil de paon et pucerons",
        summary:
          "La douceur humide d'avril favorise l'œil de paon sur l'olivier et les colonies de pucerons sur jeunes pousses.",
        voiceScript:
          "En avril, inspectez vos jeunes feuilles chaque semaine. Surveillez l'œil de paon sur olivier et les pucerons sur agrumes et tomates. Utilisez le diagnostic photo avant tout traitement.",
        durationSec: 30,
        illustration: "pest_watch",
        quickTip: "Contrôler 5 arbres par zone détecte le foyer avant qu'il s'étende.",
        tasks: [
          "Inspecter le revers des jeunes feuilles chaque semaine.",
          "Repérer les taches circulaires sur l'olivier (œil de paon).",
          "Privilégier savon noir et solutions biologiques en début d'attaque.",
        ],
      },
      {
        id: "may-citrus-care",
        season: "spring",
        monthNumbers: [5],
        months: "Mai",
        crop: "Agrumes, olivier, cerisier",
        title: "Grossissement des fruits et calage de l'eau",
        summary:
          "En mai, les jeunes fruits ont besoin d'une hydratation régulière sans excès pour éviter la chute.",
        voiceScript:
          "En mai, gardez un arrosage régulier pour soutenir la nouaison des agrumes et des olives. Vérifiez vos goutteurs et retirez les mauvaises herbes concurrentes avant les fortes chaleurs.",
        durationSec: 30,
        illustration: "citrus_care",
        quickTip: "Mieux vaut trois petits apports qu'un seul gros arrosage.",
        tasks: [
          "Ajuster le goutte-à-goutte selon l'âge des arbres et le sol.",
          "Désherber le rang pour éviter la concurrence en eau.",
          "Poser les premiers pièges de suivi contre les mouches.",
        ],
      },
      {
        id: "summer-drip",
        season: "summer",
        monthNumbers: [6],
        months: "Juin",
        crop: "Vergers & maraîchage",
        title: "Pilotage du goutte-à-goutte matinal",
        summary:
          "Irriguer tôt le matin économise jusqu'à 30 % d'eau et limite l'évaporation estivale.",
        voiceScript:
          "En juin, la chaleur s'installe. Lancez votre goutte-à-goutte entre cinq heures trente et huit heures trente du matin. Rincez les goutteurs toutes les deux semaines pour une bonne uniformité.",
        durationSec: 30,
        illustration: "irrigation",
        quickTip: "Vérifiez la pression en bout de ligne pour détecter tout bouchon.",
        tasks: [
          "Irriguer entre 05h30 et 08h30 pour limiter l'évaporation.",
          "Vérifier et déboucher les goutteurs toutes les deux semaines.",
          "Observer le port des feuilles tôt le matin avant midi.",
        ],
      },
      {
        id: "jul-heat-guard",
        season: "summer",
        monthNumbers: [7],
        months: "Juillet",
        crop: "Olivier, agrumes, figuier, grenadier",
        title: "Gestion du Chergui et paillage protecteur",
        summary:
          "En juillet, le paillage protège l'humidité du sol face au vent chaud et réduit le stress thermique.",
        voiceScript:
          "En juillet avec le Chergui, évitez le travail du sol qui accélère l'évaporation. Paillez le pied des arbres avec de la paille ou du broyat et reportez les traitements tant qu'il fait trop chaud.",
        durationSec: 30,
        illustration: "heat_guard",
        quickTip: "Ne pulvérisez jamais en pleine journée au-dessus de 30 °C.",
        tasks: [
          "Pailler le pied des jeunes arbres avec paille ou broyat.",
          "Suspendre les pulvérisations pendant les pics de Chergui.",
          "Décaler l'irrigation à l'aube lors des canicules.",
        ],
      },
      {
        id: "aug-tomato-mulch",
        season: "summer",
        monthNumbers: [8],
        months: "Août",
        crop: "Tomate, maraîchage, olivier",
        title: "Vigilance Tuta absoluta et éclatement des fruits",
        summary:
          "Août demande une surveillance rapprochée de Tuta absoluta sur tomate et une humidité très stable.",
        voiceScript:
          "En août, surveillez les feuilles de tomate contre Tuta absoluta. Installez des pièges à eau ou jaunes, retirez les feuilles minées et maintenez une humidité régulière pour éviter l'éclatement.",
        durationSec: 30,
        illustration: "tomato_care",
        quickTip: "Conservez un feuillage sain pour ombrager naturellement les fruits.",
        tasks: [
          "Relever chaque semaine les pièges Tuta absoluta.",
          "Évacuer feuilles et fruits atteints en sacs fermés.",
          "Garder des arrosages réguliers contre l'éclatement des grenades et tomates.",
        ],
      },
      {
        id: "sep-almond-fig",
        season: "autumn",
        monthNumbers: [9],
        months: "Septembre",
        crop: "Amandier, figuier, grenadier",
        title: "Récolte des amandes et séchage aéré",
        summary:
          "En septembre, un séchage à l'ombre préserve le goût des amandes et empêche les moisissures.",
        voiceScript:
          "En septembre, récoltez les amandes dès que le brou s'ouvre. Faites-les sécher à l'ombre dans un endroit ventilé et ramassez les fruits tombés sous les figuiers et grenadiers.",
        durationSec: 30,
        illustration: "almond_care",
        quickTip: "Ne stockez jamais d'amandes humides afin d'éviter les moisissures.",
        tasks: [
          "Récolter les amandes à maturité et sécher à l'ombre.",
          "Ramasser les fruits tombés sous figuiers et grenadiers.",
          "Contrôler la ventilation des lieux de stockage.",
        ],
      },
      {
        id: "autumn-harvest",
        season: "autumn",
        monthNumbers: [10],
        months: "Octobre",
        crop: "Olivier, grenadier, figuier & céréales",
        title: "Récolte douce des olives sans gaulage",
        summary:
          "Une récolte manuelle ou au peigne évite les blessures d'écorce et préserve l'acidité de l'huile.",
        voiceScript:
          "En octobre, évitez le gaulage violent de l'olivier qui blesse les branches et favorise la tuberculose. Transportez les olives en caisses aérées et pressez-les sous vingt-quatre heures.",
        durationSec: 30,
        illustration: "harvest",
        quickTip: "Presser les olives sous 24h garantit une huile peu acide.",
        tasks: [
          "Éviter le gaulage brutal de l'olivier.",
          "Utiliser des caisses perforées plutôt que des sacs plastiques.",
          "Ramasser les fruits tombés pour réduire la mouche de l'olivier.",
        ],
      },
      {
        id: "nov-soil-prep",
        season: "autumn",
        monthNumbers: [11],
        months: "Novembre",
        crop: "Céréales, maraîchage, olivier",
        title: "Préparation des sols et semis d'automne",
        summary:
          "Dès les premières pluies d'automne, préparez le lit de semence avec un travail léger du sol.",
        voiceScript:
          "En novembre, après les premières pluies, effectuez un travail léger du sol sans retournement profond. Choisissez des semences certifiées adaptées à votre zone et apportez la fumure de fond.",
        durationSec: 30,
        illustration: "soil_prep",
        quickTip: "Vérifiez l'humidité du sol à 10 cm avant de semer.",
        tasks: [
          "Travail léger et fumure de fond dès les premières pluies.",
          "Choisir des semences adaptées au climat semi-aride.",
          "Nettoyer les fossés de drainage sur parcelles en pente.",
        ],
      },
      {
        id: "dec-dormancy-prep",
        season: "winter",
        monthNumbers: [12],
        months: "Décembre",
        crop: "Olivier, amandier, agrumes",
        title: "Repos hivernal et entretien de l'irrigation",
        summary:
          "Décembre est le mois idéal pour réviser les filtres, réparer les fuites et boucler votre cahier de ferme.",
        voiceScript:
          "En décembre, les arbres entrent en repos. Profitez-en pour nettoyer les filtres du goutte-à-goutte, réparer les fuites et faire le bilan des coûts et récoltes dans votre journal Naturella.",
        durationSec: 30,
        illustration: "irrigation",
        quickTip: "Purgez les lignes exposées au gel avant les nuits les plus froides.",
        tasks: [
          "Laver les filtres et contrôler la pompe d'irrigation.",
          "Retirer les branches cassées après le vent ou la récolte.",
          "Faire le bilan de la saison et planifier l'année suivante.",
        ],
      },
    ],
  },
  en: {
    meta: {
      title: "Monthly Moroccan Crop Calendar & 30s Cards — Naturella",
      description:
        "Month-by-month illustrated orchard and field guide for Moroccan farmers with 30-second audio explanations.",
    },
    eyebrow: "CROP CALENDAR • 30S CARDS",
    headline: "Month-by-month illustrated field calendar",
    subtitle:
      "A 30-second illustrated card for each month—covering pruning, fertilization, bee-safe bloom, drip irrigation, pest checks, and gentle harvest.",
    backHome: "Back to home",
    goToDiagnostic: "Camera check",
    goToWeather: "Weather & Drip",
    listen: "Listen (30s)",
    stopListening: "Stop audio",
    audioBadge: "30s guide",
    viewModeMonth: "Month by month",
    viewModeSeason: "By season",
    allMonths: "All months",
    allSeasons: "All seasons",
    allCrops: "All crops",
    currentMonthTag: "This month",
    quickTipLabel: "Quick tip",
    emptyState:
      "No cards match this month and crop. Try switching to all crops.",
    monthShortNames: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
    monthFullNames: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    seasons: {
      winter: "Winter (Dec - Feb)",
      spring: "Spring (Mar - May)",
      summer: "Summer (Jun - Aug)",
      autumn: "Autumn (Sep - Nov)",
    },
    beeSafeLabel: "Pollinator safety",
    cropFilters: [
      { id: "olive", label: "Olive" },
      { id: "almond", label: "Almond" },
      { id: "cherry_apple", label: "Cherry / Apple" },
      { id: "citrus", label: "Citrus" },
      { id: "tomato_veg", label: "Tomato / Veg" },
      { id: "fig_pomegranate", label: "Fig / Pomegranate" },
      { id: "cereals", label: "Cereals" },
    ],
    items: [
      {
        id: "jan-winter-compost",
        season: "winter",
        monthNumbers: [1],
        months: "January",
        crop: "Olive, almond, citrus",
        title: "Organic compost & frost protection",
        summary:
          "Apply well-rotted manure in January to insulate and feed roots ahead of spring growth.",
        voiceScript:
          "In January, spread aged compost in a ring around olive and almond trees before winter rains. Avoid pruning on freezing mornings and drain exposed drip pipes to prevent frost cracks.",
        durationSec: 30,
        illustration: "compost",
        quickTip: "Keep compost 40 cm away from the trunk to protect the bark.",
        tasks: [
          "Apply well-rotted compost around root zones ahead of rain.",
          "Postpone pruning during hard morning frosts.",
          "Check drainage so water does not pool at tree trunks.",
        ],
      },
      {
        id: "winter-pruning",
        season: "winter",
        monthNumbers: [2],
        months: "February",
        crop: "Olive, almond, cherry",
        title: "Winter pruning & orchard sanitation",
        summary:
          "February is the ideal window to open the canopy for sunlight and airflow and remove diseased wood.",
        voiceScript:
          "In February, begin winter pruning for olive, almond, and cherry trees. Remove dead or crossing branches to let light in, disinfect your shears between trees, and take diseased wood out of the orchard.",
        durationSec: 30,
        illustration: "pruning",
        quickTip: "Make angled cuts so rainwater runs cleanly off the wound.",
        tasks: [
          "Prune dead or crossing branches using disinfected shears.",
          "Remove infected twigs away from the orchard.",
          "Seal large pruning wounds against fungal entry.",
        ],
      },
      {
        id: "spring-bloom",
        season: "spring",
        monthNumbers: [3],
        months: "March",
        crop: "Almond, cherry, apple, citrus",
        title: "Bloom, fruit set & bee-safe care",
        summary:
          "Pollinators drive your yield during bloom. Avoid all insecticide sprays while blossoms are open.",
        voiceScript:
          "In March, orchards are in blossom and bees are busy pollinating. Do not spray any insecticide during active bloom. Start light drip watering only if spring rains fall short.",
        durationSec: 30,
        illustration: "bloom",
        quickTip: "Steady soil moisture just before bloom reduces flower drop.",
        tasks: [
          "Never spray insecticides during active blossom.",
          "Begin steady drip watering if spring rainfall is light.",
          "Place hives away from heavy foot or tractor paths.",
        ],
        beeSafeNote:
          "Protect pollinators: avoid chemical sprays while flowers are open.",
      },
      {
        id: "apr-pest-watch",
        season: "spring",
        monthNumbers: [4],
        months: "April",
        crop: "Olive, citrus, tomato, vegetables",
        title: "Peacock spot & aphid scouting",
        summary:
          "Mild, humid spring mornings encourage olive peacock spot and aphids on tender new shoots.",
        voiceScript:
          "In April, check young leaves every week. Look for circular peacock spot marks on olives and aphids on citrus and tomatoes. Snap a photo in Naturella before reaching for any spray.",
        durationSec: 30,
        illustration: "pest_watch",
        quickTip: "Scouting 5 trees per block catches outbreaks early.",
        tasks: [
          "Inspect the underside of new shoots weekly for aphids and mites.",
          "Watch for olive peacock spot rings after damp mornings.",
          "Prefer biological soap or organic controls first.",
        ],
      },
      {
        id: "may-citrus-care",
        season: "spring",
        monthNumbers: [5],
        months: "May",
        crop: "Citrus, olive, cherry",
        title: "Fruit sizing & steady drip schedule",
        summary:
          "Young fruit needs consistent, moderate watering in May to stay on the tree without stress drop.",
        voiceScript:
          "In May, keep drip irrigation steady to support newly set citrus and olives. Clear competing weeds around the trunk and check emitters before summer heat arrives.",
        durationSec: 30,
        illustration: "citrus_care",
        quickTip: "Three lighter runs beat one heavy soaking.",
        tasks: [
          "Match drip schedule to tree age and soil type.",
          "Clear weeds competing for moisture around trunks.",
          "Set up monitoring traps ahead of early fly activity.",
        ],
      },
      {
        id: "summer-drip",
        season: "summer",
        monthNumbers: [6],
        months: "June",
        crop: "All orchards & vegetables",
        title: "Early-morning drip irrigation efficiency",
        summary:
          "Running drip lines at dawn saves up to 30% water and delivers moisture before midday evaporation.",
        voiceScript:
          "In June, start your drip lines between five-thirty and eight-thirty AM to cut evaporation. Flush emitters every two weeks so every tree receives the same amount of water.",
        durationSec: 30,
        illustration: "irrigation",
        quickTip: "Check end-of-line pressure to spot clogged emitters quickly.",
        tasks: [
          "Run drip lines between 05:30 and 08:30 AM.",
          "Flush and check drip emitters every two weeks.",
          "Check morning leaf turgor before midday heat.",
        ],
      },
      {
        id: "jul-heat-guard",
        season: "summer",
        monthNumbers: [7],
        months: "July",
        crop: "Olive, citrus, fig, pomegranate",
        title: "Chergui heatwaves & protective mulching",
        summary:
          "Mulching locks in soil moisture during hot Chergui winds and shields roots from heat stress.",
        voiceScript:
          "In July during Chergui winds, avoid tilling the soil since it dries fast. Spread straw or wood-chip mulch around young trees and hold off on sprays during peak heat.",
        durationSec: 30,
        illustration: "heat_guard",
        quickTip: "Never spray crops when daytime temperatures exceed 30 °C.",
        tasks: [
          "Mulch around young trees to lock in soil moisture.",
          "Pause chemical spraying during hot Chergui peaks.",
          "Shift irrigation earlier at dawn during heatwaves.",
        ],
      },
      {
        id: "aug-tomato-mulch",
        season: "summer",
        monthNumbers: [8],
        months: "August",
        crop: "Tomato, vegetables, olive",
        title: "Tuta absoluta watch & fruit cracking control",
        summary:
          "August brings peak Tuta absoluta pressure on tomatoes—traps and daily leaf checks cut losses.",
        voiceScript:
          "In August, scout tomato leaves closely for Tuta absoluta. Set up yellow sticky or water traps, bag mined leaves, and keep moisture steady so tomatoes and pomegranates do not split.",
        durationSec: 30,
        illustration: "tomato_care",
        quickTip: "Healthy canopy leaves naturally shade ripening fruit from sunburn.",
        tasks: [
          "Check Tuta absoluta traps weekly in tomato plots.",
          "Bag damaged leaves and fruit away from the field.",
          "Maintain steady moisture to prevent fruit splitting.",
        ],
      },
      {
        id: "sep-almond-fig",
        season: "autumn",
        monthNumbers: [9],
        months: "September",
        crop: "Almond, fig, pomegranate",
        title: "Almond harvest & shaded air drying",
        summary:
          "Drying almonds in a shaded, ventilated space preserves flavor and prevents storage mold.",
        voiceScript:
          "In September, harvest almonds once the green hulls split open. Dry them in the shade with good airflow, and clear fallen figs and pomegranates to limit late-season flies.",
        durationSec: 30,
        illustration: "almond_care",
        quickTip: "Never store damp almonds—mold develops rapidly.",
        tasks: [
          "Harvest almonds at hull split and dry in shade.",
          "Collect fallen fruit under fig and pomegranate trees.",
          "Inspect storage areas for dryness and airflow.",
        ],
      },
      {
        id: "autumn-harvest",
        season: "autumn",
        monthNumbers: [10],
        months: "October",
        crop: "Olive, pomegranate, fig & cereals",
        title: "Gentle olive harvest without stick beating",
        summary:
          "Hand or rake harvesting prevents bark wounds, olive knot disease, and oil quality loss.",
        voiceScript:
          "In October, avoid harsh stick-beating on olives so you do not wound the bark or spread olive knot. Carry olives in vented crates and press within twenty-four hours.",
        durationSec: 30,
        illustration: "harvest",
        quickTip: "Pressing olives within 24 hours keeps acidity low.",
        tasks: [
          "Avoid harsh stick-beating on olives to prevent olive knot disease.",
          "Transport olives in vented crates instead of sealed sacks.",
          "Collect fallen fruit to reduce next season's olive fly pressure.",
        ],
      },
      {
        id: "nov-soil-prep",
        season: "autumn",
        monthNumbers: [11],
        months: "November",
        crop: "Cereals, vegetables, olive",
        title: "Soil prep & autumn sowing after first rains",
        summary:
          "After the first autumn rains, prepare a light seedbed suited to Morocco's dryland conditions.",
        voiceScript:
          "In November, once the first rains soften the ground, use light tillage without turning deep soil. Choose certified drought-tolerant cereal seed and apply base fertilizer.",
        durationSec: 30,
        illustration: "soil_prep",
        quickTip: "Check soil moisture 10 cm deep before sowing.",
        tasks: [
          "Prepare soil and base fertilization after the first autumn rains.",
          "Use certified seeds suited to low-rainfall zones.",
          "Clear rainwater runoff channels on sloped plots.",
        ],
      },
      {
        id: "dec-dormancy-prep",
        season: "winter",
        monthNumbers: [12],
        months: "December",
        crop: "Olive, almond, citrus",
        title: "Winter dormancy & drip system upkeep",
        summary:
          "December is the calmest window to clean filters, fix leaks, and review your annual farm ledger.",
        voiceScript:
          "In December, orchards enter winter rest. Clean your drip filters, fix pipe leaks, and review your yearly costs and harvests inside your Naturella farm ledger.",
        durationSec: 30,
        illustration: "irrigation",
        quickTip: "Flush and drain lines before the coldest mountain nights.",
        tasks: [
          "Clean irrigation filters and inspect pumps and valves.",
          "Remove broken limbs after wind or harvest.",
          "Review seasonal expenses and plan next year's water budget.",
        ],
      },
    ],
  },
};
