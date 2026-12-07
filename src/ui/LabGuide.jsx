import { useState } from "react";

const TUTORIAL_STEPS = [
  {
    id: "welcome",
    category: "WELCOME",
    categoryHi: "स्वागत",
    title: "Welcome to Chemistry World",
    titleHi: "केमिस्ट्री वर्ल्ड में आपका स्वागत है",
    icon: "🏛️",
    badge: "Classes 9–12 · NCERT",
    body: "Explore a virtual chemistry laboratory with safety gear, shelf chemicals, an interactive periodic table, study wall charts, and curriculum reaction models.",
    bodyHi: "सुरक्षा उपकरण, रसायन शेल्फ़, इंटरैक्टिव आवर्त सारणी, अध्ययन चार्ट और पाठ्यक्रम-आधारित अभिक्रिया मॉडल वाली वर्चुअल केमिस्ट्री लैब का अनुभव करें।",
    highlights: [
      { icon: "🥼", label: "Safety Gear Stand", labelHi: "सुरक्षा उपकरण स्टैंड" },
      { icon: "⚗️", label: "Accurate Apparatus", labelHi: "सटीक 3D उपकरण" },
      { icon: "📱", label: "Phone & Desktop Ready", labelHi: "फ़ोन और डेस्कटॉप सपोर्ट" },
    ],
  },
  {
    id: "safety_first",
    category: "STEP 1 · SAFETY GEAR",
    categoryHi: "चरण 1 · सुरक्षा गियर",
    title: "Wear Your Lab Coat, Goggles & Gloves",
    titleHi: "लैब कोट, चश्मा और दस्ताने पहनें",
    icon: "🥼",
    badge: "Near Entrance",
    body: "Right ahead on your right stands the LAB SAFETY rail. Walk close to it and collect the white lab coat, splash goggles, and blue nitrile gloves (press E or tap ✋) before handling chemicals.",
    bodyHi: "प्रवेश द्वार से ठीक आगे दाईं ओर LAB SAFETY स्टैंड है। रसायन उठाने से पहले पास जाकर कोट, चश्मा और नीले दस्ताने (E या ✋ बटन से) पहनें।",
    tip: "On desktop press E while aiming at each item. On phones tap the ✋ hand button.",
    tipHi: "कंप्यूटर पर प्रत्येक वस्तु की ओर देखकर E दबाएँ। फ़ोन पर ✋ हाथ वाला बटन दबाएँ।",
  },
  {
    id: "chemicals",
    category: "STEP 2 · PICK CHEMICALS",
    categoryHi: "चरण 2 · रसायन चुनें",
    title: "Collect Your First Chemicals",
    titleHi: "अपने पहले रसायन एकत्र करें",
    icon: "🧪",
    badge: "Storage Room & Quick Add",
    body: "Open the West Chemical Room door (press E) to pick bottles with your gloved hand, or load a starter curriculum pair below into your reaction slots right now:",
    bodyHi: "पश्चिम की ओर Chemical Room का दरवाज़ा खोलकर (E दबाकर) बोतलें चुनें, या नीचे दिए गए शुरुआती जोड़ों में से किसी एक पर क्लिक करके नमूने लोड करें:",
    quickPairs: [
      {
        name: "2Mg + O₂ (Magnesium Combustion)",
        nameHi: "2Mg + O₂ (मैग्नीशियम का दहन)",
        classLevel: "Class 10",
        ids: ["magnesium", "oxygen"],
      },
      {
        name: "Mg + 2HCl (Hydrogen Gas Evolution)",
        nameHi: "Mg + 2HCl (हाइड्रोजन गैस निकास)",
        classLevel: "Class 9",
        ids: ["magnesium", "hydrochloric_acid"],
      },
      {
        name: "Fe + CuSO₄ (Metal Displacement)",
        nameHi: "Fe + CuSO₄ (धातु विस्थापन)",
        classLevel: "Class 10",
        ids: ["iron", "copper_sulfate"],
      },
    ],
  },
  {
    id: "bench",
    category: "STEP 3 · REACTION BENCH",
    categoryHi: "चरण 3 · अभिक्रिया मंच",
    title: "Open the Central Reaction Bench",
    titleHi: "केंद्रीय रिएक्शन बेंच खोलें",
    icon: "🔬",
    badge: "Center Table",
    body: "Walk to the Central Reaction Bench, aim at the tabletop, and press E (or tap ✋ on phone) to open the workstation. Pick your samples, choose 5g / 10g / 20g, and press Run reaction.",
    bodyHi: "केंद्रीय रिएक्शन बेंच के पास जाएँ, मेज़ की ओर देखकर E (या फ़ोन पर ✋) दबाएँ। नमूने चुनें और Run reaction दबाएँ।",
    tip: "On phone, hold the ▲ arrow on the bottom-left D-pad to walk and drag empty screen space to look around.",
    tipHi: "फ़ोन पर आगे बढ़ने के लिए बाएँ नीचे ▲ बटन दबाकर रखें और देखने के लिए स्क्रीन पर उँगली घुमाएँ।",
  },
  {
    id: "react",
    category: "STEP 4 · OBSERVE",
    categoryHi: "चरण 4 · 3D अवलोकन",
    title: "Watch the Supported 3D Apparatus",
    titleHi: "सटीक 3D उपकरण और परिणाम देखें",
    icon: "⚡",
    badge: "Scientific Model",
    body: "Each reaction loads equipment matching its chemistry — burner & dish for Mg + O₂, burette for neutralisation, immersed iron nail for displacement, or electrolysis cell with electrodes.",
    bodyHi: "प्रत्येक अभिक्रिया अपने वास्तविक सिद्धांत के अनुसार उपकरण दिखाती है — जैसे दहन के लिए बर्नर व डिश, उदासीनीकरण के लिए ब्यूरेट, या विद्युत अपघटन के लिए इलेक्ट्रोड सेल।",
    timelineStages: [
      "Preparation",
      "Initial Check",
      "Reaction Event",
      "Final Product",
      "Balanced Equation",
    ],
  },
  {
    id: "posters_periodic",
    category: "STUDY WALLS",
    categoryHi: "अध्ययन चार्ट",
    title: "Interactive Posters & 118-Element Periodic Table",
    titleHi: "इंटरैक्टिव चार्ट और 118-तत्व आवर्त सारणी",
    icon: "📊",
    badge: "Click Wall Charts",
    body: "Look at the wall behind the bench and click or press E on any element in the Periodic Table for atomic details, or open wall theory posters and Chapter notes at the top.",
    bodyHi: "बेंच के पीछे दीवार पर आवर्त सारणी के किसी भी तत्व पर क्लिक करके उसका विवरण देखें, या दीवार चार्ट और शीर्ष पर Chapter notes खोलें।",
  },
  {
    id: "companion_query",
    category: "AI & DOUBT CORNER",
    categoryHi: "AI सहायक और प्रश्न कोना",
    title: "Lab Companion, Narration & Query Corner",
    titleHi: "लैब सहायक, वॉयस व्याख्या और प्रश्न कोना",
    icon: "🤖",
    badge: "Guidance & Doubts",
    body: "The Lab Companion gives helpful tips while exploring, reaction narration reads stage updates in English or Hindi, and the Query Corner board on the wall lets you search NCERT reactions and doubts.",
    bodyHi: "लैब सहायक चलते समय सुझाव देता है, वॉयस व्याख्या हिंदी/अंग्रेज़ी में चरण समझाती है, और दीवार पर Query Corner से आप अभिक्रिया प्रश्न खोज सकते हैं।",
  },
  {
    id: "quiz_and_settings",
    category: "QUIZ & GRAPHICS",
    categoryHi: "क्विज़ और ग्राफ़िक्स",
    title: "Quiz Classroom & Low / Med / High Graphics",
    titleHi: "क्विज़ कक्षा और ग्राफ़िक्स सेटिंग",
    icon: "📝",
    badge: "East Wing & ⚙ Settings",
    body: "Open the East door to enter the Quiz Classroom, sit at a chair (E or ✋) for a 10-question test. Open ⚙ Settings anytime to switch Graphics Quality (Low / Med / High), audio, language, or replay this guide.",
    bodyHi: "पूर्वी दरवाज़े से Quiz Classroom में जाएँ और कुर्सी पर बैठकर 10 प्रश्नों की परीक्षा दें। ⚙ Settings में जाकर Graphics Quality (Low / Med / High), भाषा और ध्वनि बदलें।",
  },
];

export default function LabGuide({
  language = "en",
  onClose,
  onPickStarterPair,
  onTeleportToBench,
}) {
  const [step, setStep] = useState(0);
  const [loadedPairIndex, setLoadedPairIndex] = useState(null);
  const hindi = language === "hi";
  const item = TUTORIAL_STEPS[step];

  const handleQuickPairClick = (pair, index) => {
    if (onPickStarterPair) {
      onPickStarterPair(pair.ids);
      setLoadedPairIndex(index);
    }
  };

  const handleNext = () => {
    if (step < TUTORIAL_STEPS.length - 1) {
      setStep((curr) => curr + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    setStep((curr) => Math.max(0, curr - 1));
  };

  return (
    <div className="lab-guide-backdrop" role="presentation">
      <section
        className="lab-guide-card tutorial-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lab-guide-title"
      >
        <div className="tutorial-header">
          <div className="tutorial-header-info">
            <span className="tutorial-badge">{item.badge}</span>
            <span className="tutorial-step-tag">
              {hindi ? item.categoryHi : item.category} · {step + 1}/{TUTORIAL_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            className="lab-guide-skip"
            onClick={onClose}
            aria-label={hindi ? "गाइड छोड़ें" : "Skip Tutorial"}
          >
            {hindi ? "छोड़ें ✕" : "Skip Tour ✕"}
          </button>
        </div>

        <div className="lab-guide-progress" aria-label={`Step ${step + 1} of ${TUTORIAL_STEPS.length}`}>
          {TUTORIAL_STEPS.map((_, index) => (
            <span
              key={index}
              className={`tutorial-progress-dot ${index === step ? "is-current" : index < step ? "is-completed" : ""}`}
              onClick={() => setStep(index)}
              title={`Step ${index + 1}`}
            />
          ))}
        </div>

        <div className="tutorial-body-wrapper">
          <div className="tutorial-icon-heading">
            <span className="tutorial-large-icon">{item.icon}</span>
            <h2 id="lab-guide-title" className="tutorial-title">
              {hindi ? item.titleHi : item.title}
            </h2>
          </div>

          <p className="tutorial-text">
            {hindi ? item.bodyHi : item.body}
          </p>

          {item.tip && item.id !== "bench" && (
            <div className="tutorial-bench-action-box">
              <p className="tutorial-bench-tip">{hindi ? item.tipHi : item.tip}</p>
            </div>
          )}

          {item.highlights && (
            <div className="tutorial-highlights-row">
              {item.highlights.map((h, i) => (
                <div key={i} className="tutorial-highlight-chip">
                  <span>{h.icon}</span>
                  <strong>{hindi ? h.labelHi : h.label}</strong>
                </div>
              ))}
            </div>
          )}

          {item.quickPairs && (
            <div className="tutorial-quick-pairs">
              <span className="quick-pair-label">
                {hindi ? "क्लिक करके रसायन सीधे इन्वेंट्री में लोड करें:" : "Click to load starter samples directly:"}
              </span>
              <div className="quick-pair-grid">
                {item.quickPairs.map((pair, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`tutorial-quick-pair-btn${loadedPairIndex === idx ? " is-loaded" : ""}`}
                    onClick={() => handleQuickPairClick(pair, idx)}
                  >
                    <span className="pair-class-badge">{pair.classLevel}</span>
                    <span className="pair-name">{hindi ? pair.nameHi : pair.name}</span>
                    <span className="pair-add-icon">
                      {loadedPairIndex === idx ? (hindi ? "✓ लोड हुआ" : "✓ Loaded") : (hindi ? "+ जोड़ें" : "+ Add")}
                    </span>
                  </button>
                ))}
              </div>
              {loadedPairIndex !== null && (
                <small className="tutorial-loaded-note">
                  {hindi ? "नमूने बेंच स्लॉट में जुड़ गए हैं! सुरक्षा गियर पहनकर रिएक्शन बेंच खोलें।" : "Samples queued in bench slots! Put on safety gear at the entrance stand, then open the bench."}
                </small>
              )}
            </div>
          )}

          {item.id === "bench" && (
            <div className="tutorial-bench-action-box">
              <p className="tutorial-bench-tip">
                {hindi ? item.tipHi : item.tip}
              </p>
              {onTeleportToBench && (
                <button
                  type="button"
                  className="tutorial-teleport-btn"
                  onClick={() => {
                    onTeleportToBench();
                    onClose();
                  }}
                >
                  📍 {hindi ? "सीधे रिएक्शन बेंच पर जाएँ" : "Move to Central Reaction Bench"}
                </button>
              )}
            </div>
          )}

          {item.timelineStages && (
            <div className="tutorial-timeline-preview">
              {item.timelineStages.map((stage, idx) => (
                <div key={idx} className="tutorial-stage-pill">
                  {stage}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lab-guide-actions tutorial-actions">
          <button
            type="button"
            className="lab-guide-back"
            onClick={handlePrev}
            disabled={step === 0}
          >
            ← {hindi ? "पीछे" : "Back"}
          </button>

          <div className="tutorial-step-indicators">
            <span>{step + 1} / {TUTORIAL_STEPS.length}</span>
          </div>

          <button
            type="button"
            className="lab-guide-next tutorial-primary-next"
            onClick={handleNext}
          >
            {step === TUTORIAL_STEPS.length - 1
              ? (hindi ? "लैब शुरू करें" : "Start exploring")
              : (hindi ? "आगे →" : "Next →")}
          </button>
        </div>
      </section>
    </div>
  );
}
