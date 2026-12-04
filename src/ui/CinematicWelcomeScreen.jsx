import { useEffect, useMemo, useRef, useState } from "react";
import { NCERT_REACTIONS } from "../data/ncertChemicals";
import { creatorProfile } from "../data/creatorProfile";
import ProfileAccess from "./ProfileAccess";
import { useLanguage } from "../i18n";
import "../App.css";
import "./CinematicWelcomeScreen.css";

const EMAIL = "hawkcoding23@gmail.com";
const SOCIAL_LINKS = [
  ["Instagram", "hawkcoding", "https://www.instagram.com/hawkcoding/"],
  ["Facebook", "hawkcoding", "https://www.facebook.com/hawkcoding"],
  ["X", "Hawk_Coding", "https://x.com/Hawk_Coding"],
  ["YouTube", "hawkcoding", "https://www.youtube.com/@hawkcoding"],
];
const FEATURED_IDS = ["magnesium_oxygen", "iron_copper_sulfate", "water_electrolysis", "sodium_chloride_silver_nitrate"];
const CLASSES = [9, 10, 11, 12];

const COPY = {
  navHome: ["Home", "होम"], navAbout: ["About", "परिचय"], navExplore: ["Explore", "जानें"],
  navExperiments: ["Experiments", "प्रयोग"], navFeatures: ["Features", "विशेषताएँ"],
  navContact: ["Contact", "संपर्क"], enter: ["Enter the lab", "लैब में जाएँ"],
  discover: ["Discover more", "और जानें"],
  heroText: ["Step into a world where science comes alive. Explore molecules, discover reactions, and experience chemistry through an interactive virtual laboratory.", "ऐसी दुनिया में कदम रखें जहाँ विज्ञान जीवंत होता है। अणुओं को समझें, अभिक्रियाएँ खोजें और वर्चुअल लैब में रसायन विज्ञान का अनुभव करें।"],
  aboutKicker: ["CHEMISTRY WORLD · THE IDEA", "केमिस्ट्री वर्ल्ड · विचार"],
  aboutTitle: ["Beyond the boundaries of a traditional lab.", "पारंपरिक लैब की सीमाओं से आगे।"],
  aboutText: ["Chemistry is more than formulas and equations. It is a world of transformations, interactions, and discoveries. Chemistry World brings these concepts closer through interactive digital learning experiences.", "रसायन विज्ञान केवल सूत्र और समीकरण नहीं, बल्कि बदलाव, अंतःक्रिया और खोज की दुनिया है। Chemistry World इंटरैक्टिव डिजिटल अनुभवों के ज़रिए इन अवधारणाओं को करीब लाता है।"],
  exploreKicker: ["ENTER THE SUBJECT", "विषय को अनुभव करें"],
  exploreTitle: ["Explore the science behind everything.", "हर चीज़ के पीछे का विज्ञान जानें।"],
  experimentsKicker: ["FROM THE CURRICULUM", "पाठ्यक्रम से"],
  experimentsTitle: ["Step into the world of experimentation.", "प्रयोगों की दुनिया में कदम रखें।"],
  howKicker: ["A DIFFERENT WAY TO LEARN", "सीखने का एक नया तरीका"],
  howTitle: ["Learn by doing.", "करके सीखें।"],
  benefitsKicker: ["BUILT FOR CURIOSITY", "जिज्ञासा के लिए बना"],
  benefitsTitle: ["Science you can see. Knowledge you can experience.", "विज्ञान जिसे देख सकें। ज्ञान जिसे अनुभव कर सकें।"],
  showcaseKicker: ["A CLOSER LOOK", "करीब से देखें"],
  showcaseTitle: ["Discover what happens beyond the equations.", "समीकरणों से आगे होने वाले बदलाव खोजें।"],
  finalKicker: ["YOUR BENCH IS READY", "आपकी लैब तैयार है"],
  finalTitle: ["Your next discovery starts here.", "आपकी अगली खोज यहीं से शुरू होती है।"],
  finalText: ["The laboratory is waiting. Explore, experiment, and discover the fascinating world of chemistry.", "लैब आपका इंतज़ार कर रही है। रसायन विज्ञान की रोचक दुनिया में जानें, प्रयोग करें और खोजें।"],
  openCatalog: ["Open the lab to explore this model", "इस मॉडल को देखने के लिए लैब खोलें"],
  menuLabel: ["Open navigation menu", "नेविगेशन मेन्यू खोलें"],
  heroLineOne: ["CHEMISTRY,", "रसायन विज्ञान,"], heroLineTwo: ["REIMAGINED.", "नए रूप में।"],
  exploreSub: ["Four ways to make classroom chemistry more tangible.", "कक्षा के रसायन विज्ञान को अनुभव करने के चार तरीके।"],
  experimentSub: ["Real models from the bundled chemistry catalogue. Choose one in the lab’s Reaction Setups catalogue after entering.", "यहाँ ऐप की रसायन सूची के असली मॉडल हैं। लैब में जाकर Reaction Setups में इन्हें चुनें।"],
  howSub: ["A simple path from curiosity to understanding.", "जिज्ञासा से समझ तक सीखने का सरल रास्ता।"],
  stepDiscover: ["Explore concepts and scientific principles.", "अवधारणाओं और वैज्ञानिक सिद्धांतों को जानें।"],
  stepExperiment: ["Interact with virtual laboratory experiences.", "वर्चुअल लैब के अनुभवों से जुड़ें।"],
  stepObserve: ["Visualize transformations and their outcomes.", "बदलाव और उनके परिणामों को दृश्य रूप में देखें।"],
  stepUnderstand: ["Build knowledge through guided exploration.", "निर्देशित खोज से अपनी समझ बनाएँ।"],
  benefitSub: ["Interactive models can help learners connect what they read with what they observe.", "इंटरैक्टिव मॉडल पढ़ी हुई बातों को देखे गए परिणाम से जोड़ने में मदद करते हैं।"],
  benefitSee: ["See models of changes that can be difficult to picture from equations alone.", "समीकरणों से समझना कठिन बदलावों को दृश्य मॉडल में देखें।"],
  benefitTry: ["Choose samples and observe how the supported reaction model responds.", "नमूने चुनें और समर्थित अभिक्रिया मॉडल में बदलाव देखें।"],
  benefitAccess: ["Explore the lab on a phone, tablet, laptop, or desktop with a browser.", "ब्राउज़र वाले फ़ोन, टैबलेट, लैपटॉप या डेस्कटॉप पर लैब खोलें।"],
  benefitPace: ["Revisit reactions, chapter notes, and quizzes when you are ready.", "अपनी सुविधा से अभिक्रियाएँ, अध्याय नोट्स और क्विज़ फिर से देखें।"],
  classEyebrow: ["CURRICULUM, CLASS BY CLASS", "कक्षा-वार पाठ्यक्रम"],
  classTitle: ["Built around", "बना है"], classTitleEm: ["Classes 9–12.", "कक्षा 9–12 के लिए।"],
  classText: ["Explore the reaction model counts included for each class level.", "हर कक्षा स्तर में शामिल अभिक्रिया मॉडलों की संख्या देखें।"],
  classModels: ["reaction models", "अभिक्रिया मॉडल"],
  showText: ["Follow a model from reactants to observation, and connect the visible change to the balanced equation.", "अभिकारकों से अवलोकन तक मॉडल देखें और दिखाई देने वाले बदलाव को संतुलित समीकरण से जोड़ें।"],
  cardExplore: ["OPEN LAB", "लैब खोलें"], cardAction: ["Enter the lab and open this feature.", "लैब में जाकर इस सुविधा को खोलें।"],
  cardExperiment: ["ENTER LAB · FIND IN REACTION SETUPS", "लैब खोलें · Reaction Setups में चुनें"],
  brandDescription: ["An interactive learning project for curious minds. Curriculum reaction models, a walk-through lab, chapter notes, and class-wise quizzes.", "जिज्ञासु विद्यार्थियों के लिए इंटरैक्टिव सीखने का प्रोजेक्ट: पाठ्यक्रम अभिक्रिया मॉडल, वर्चुअल लैब, अध्याय नोट्स और कक्षा-वार क्विज़।"],
  footerCurriculum: ["Curriculum models for learning", "सीखने के लिए पाठ्यक्रम मॉडल"],
};

const featureItems = [
  { number: "01", key: "REACTION MODELS", title: ["Chemical reactions", "रासायनिक अभिक्रियाएँ"], text: ["Follow balanced curriculum reactions and observe the changes they produce.", "संतुलित पाठ्यक्रम अभिक्रियाएँ देखें और उनसे होने वाले बदलाव समझें।"], visual: "reaction" },
  { number: "02", key: "ELEMENT EXPLORER", title: ["Periodic table", "आवर्त सारणी"], text: ["Explore element symbols and properties through the lab’s interactive table.", "लैब की इंटरैक्टिव सारणी से तत्वों के संकेत और गुण जानें।"], visual: "periodic" },
  { number: "03", key: "WALK-THROUGH LAB", title: ["Virtual experiments", "वर्चुअल प्रयोग"], text: ["Move through a 3D classroom, collect samples, and use the reaction bench.", "3D कक्षा में चलें, नमूने चुनें और अभिक्रिया टेबल का उपयोग करें।"], visual: "lab" },
  { number: "04", key: "PRACTICE & REFLECT", title: ["Quiz room and notes", "क्विज़ रूम और नोट्स"], text: ["Practise with class-wise quizzes and revisit concepts in chapter notes.", "कक्षा-वार क्विज़ से अभ्यास करें और अध्याय नोट्स से दोहराएँ।"], visual: "quiz" },
];

const steps = [
  ["01", "DISCOVER", "Explore concepts and scientific principles."],
  ["02", "EXPERIMENT", "Interact with virtual laboratory experiences."],
  ["03", "OBSERVE", "Visualize transformations and their outcomes."],
  ["04", "UNDERSTAND", "Build knowledge through guided exploration."],
];

const benefits = [
  ["Visual learning", "See models of changes that can be difficult to picture from equations alone."],
  ["Experiential exploration", "Choose samples and observe how the supported reaction model responds."],
  ["Accessible practice", "Explore the lab on a phone, tablet, laptop, or desktop with a browser."],
  ["Learn at your pace", "Revisit reactions, chapter notes, and quizzes when you are ready."],
];

function Molecule({ className = "", label }) {
  return <div className={`cinema-molecule ${className}`} aria-hidden="true">
    <i/><i/><i/><i/><i/><i/><b/><b/><b/><b/><span>{label}</span>
  </div>;
}

function LabIllustration({ compact = false }) {
  return <div className={`cinema-lab-art ${compact ? "is-compact" : ""}`} aria-hidden="true">
    <div className="cinema-art-window"/><div className="cinema-art-shelf"/>
    <div className="cinema-art-table"/>
    <div className="cinema-art-flask"><i/><b/></div>
    <div className="cinema-art-beaker"><i/></div>
    <div className="cinema-art-bubble bubble-a"/><div className="cinema-art-bubble bubble-b"/><div className="cinema-art-bubble bubble-c"/>
    <Molecule className="cinema-art-molecule" label="H₂O"/>
  </div>;
}

function formatType(reaction) {
  const kinds = Array.isArray(reaction.reactionType) ? reaction.reactionType : [reaction.reactionType ?? reaction.type];
  return kinds.filter(Boolean).slice(0, 2).map((kind) => String(kind).replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase())).join(" · ") || "Reaction model";
}

export default function CinematicWelcomeScreen({ onEnter, entrySequence = false }) {
  const { language, setLanguage } = useLanguage();
  const pageRef = useRef(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const t = (key) => COPY[key]?.[language === "hi" ? 1 : 0] ?? key;
  const classCounts = useMemo(() => CLASSES.map((classLevel) => ({
    classLevel,
    count: NCERT_REACTIONS.filter((reaction) => !reaction.entranceOnly
      && (reaction.classes ?? []).some((level) => Number(level) <= classLevel)).length,
  })), []);
  const featured = useMemo(() => {
    const eligible = NCERT_REACTIONS.filter((reaction) => !reaction.entranceOnly);
    const ordered = FEATURED_IDS.map((id) => eligible.find((reaction) => reaction.id === id)).filter(Boolean);
    return (ordered.length >= 3 ? ordered : eligible.slice(0, 4)).slice(0, 4);
  }, []);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;
    const handleScroll = () => {
      const progress = page.scrollHeight > page.clientHeight
        ? page.scrollTop / (page.scrollHeight - page.clientHeight) : 0;
      page.style.setProperty("--cinema-scroll", String(progress));
      page.style.setProperty("--cinema-scroll-percent", `${progress * 100}%`);
      page.style.setProperty("--hero-parallax", `${progress * 42}px`);
      const stepsSection = page.querySelector(".cinema-how");
      if (stepsSection) {
        const bounds = stepsSection.getBoundingClientRect();
        stepsSection.style.setProperty("--steps-progress", String(Math.max(0, Math.min(1, (page.clientHeight - bounds.top) / bounds.height))));
      }
      const story = page.querySelector(".cinema-reaction-story");
      if (story) {
        const bounds = story.getBoundingClientRect();
        const travel = Math.max(1, bounds.height - page.clientHeight);
        const sceneProgress = Math.max(0, Math.min(1, -bounds.top / travel));
        const approach = Math.max(0, Math.min(1, sceneProgress / 0.52));
        const bottleProgress = approach * approach * (3 - 2 * approach);
        const flash = Math.max(0, 1 - Math.abs(sceneProgress - 0.52) * 12);
        const result = Math.max(0, Math.min(1, (sceneProgress - 0.43) * 4));
        const liquidLevel = Math.max(0.08, Math.min(1, result));
        const reveal = Math.max(0, Math.min(1, (sceneProgress - 0.58) * 3.2));
        const bottleOpacity = Math.max(0, 1 - Math.max(0, sceneProgress - 0.49) * 9);
        story.style.setProperty("--story-progress", String(sceneProgress));
        story.style.setProperty("--story-left-x", `${-170 + bottleProgress * 170}px`);
        story.style.setProperty("--story-right-x", `${170 - bottleProgress * 170}px`);
        story.style.setProperty("--story-left-rotation", `${-13 + bottleProgress * 55}deg`);
        story.style.setProperty("--story-right-rotation", `${13 - bottleProgress * 55}deg`);
        story.style.setProperty("--story-pour", String(Math.max(0, Math.min(1, (sceneProgress - 0.27) * 5)) * Math.max(0, Math.min(1, (0.62 - sceneProgress) * 5))));
        story.style.setProperty("--story-impact", String(Math.max(0, 1 - Math.abs(sceneProgress - 0.52) * 9)));
        story.style.setProperty("--story-flash", String(flash));
        story.style.setProperty("--story-flash-scale", String(0.72 + flash * 0.56));
        story.style.setProperty("--story-result", String(result));
        story.style.setProperty("--story-liquid-level", String(liquidLevel));
        story.style.setProperty("--story-vials-opacity", String(bottleOpacity));
        story.style.setProperty("--story-reveal", String(reveal));
        story.style.setProperty("--story-title-y", `${(1 - reveal) * 20}px`);
      }
      setNavScrolled(page.scrollTop > 24);
    };
    page.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let observer;
    if (!reduceMotion && "IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }), { root: page, threshold: 0.12 });
      page.querySelectorAll("[data-cinema-reveal]").forEach((element) => observer.observe(element));
    } else {
      page.querySelectorAll("[data-cinema-reveal]").forEach((element) => element.classList.add("is-visible"));
    }
    const closeOnEscape = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      page.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", closeOnEscape);
      observer?.disconnect();
    };
  }, []);

  const openProfile = () => { setMenuOpen(false); setProfileOpen(true); };
  const nav = [
    ["Home", "cinema-home"], ["About", "about"], ["Explore", "explore"], ["Experiments", "experiments"], ["Features", "features"], ["Contact", "contact"],
  ];

  return <main className="welcome-screen cinema-page" ref={pageRef}>
    <div className="cinema-progress" aria-hidden="true"><i/></div>
    <div className="cinema-atmosphere" aria-hidden="true"><i/><i/><i/></div>
    <div className="cinema-width">
      <header className={`cinema-nav ${navScrolled ? "is-scrolled" : ""}`}>
        <a className="cinema-brand" href="#cinema-home" onClick={() => setMenuOpen(false)} aria-label="Chemistry World home">
          <span className="cinema-brand-mark">C<span>W</span></span><span>Chemistry World<small>VIRTUAL CHEMISTRY LAB</small></span>
        </a>
        <button className="cinema-menu-button" type="button" aria-label={t("menuLabel")} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}><i/><i/><i/></button>
        <nav className={menuOpen ? "is-open" : ""} aria-label="Main navigation">
          {nav.map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{t(`nav${label}`)}</a>)}
          <button className="cinema-language" type="button" onClick={() => setLanguage((current) => current === "en" ? "hi" : "en")}>{language === "en" ? "हिंदी" : "English"}</button>
          <button className="cinema-nav-cta" type="button" onClick={openProfile}>{t("enter")} <span>↗</span></button>
        </nav>
      </header>

      <section className="cinema-hero" id="cinema-home">
        <div className="cinema-hero-copy">
          <span className="cinema-eyebrow"><i/> INTERACTIVE CHEMISTRY · CLASSES 9–12</span>
          <h1><span className="cinema-hero-word hero-word-one">{t("heroLineOne")}</span><br/><em><span className="cinema-hero-word hero-word-two">{t("heroLineTwo")}</span></em></h1>
          <p>{t("heroText")}</p>
          <div className="cinema-actions"><button type="button" className="cinema-button cinema-button-primary" onClick={openProfile}>{t("enter")} <span>↗</span></button><a className="cinema-button cinema-button-quiet" href="#about">{t("discover")} <span>↓</span></a></div>
          <div className="cinema-hero-meta"><span>NCERT CURRICULUM MODELS</span><i/> <span>BUILT TO EXPLORE</span></div>
        </div>
        <div className="cinema-hero-visual" aria-hidden="true">
          <div className="cinema-hero-halo"/><div className="cinema-hero-ring ring-one"/><div className="cinema-hero-ring ring-two"/>
          <Molecule className="molecule-large" label="H₂O"/><Molecule className="molecule-small" label="NaCl"/>
          <div className="cinema-hero-flask"><span className="hero-flask-neck"/><span className="hero-flask-body"><i/><b/></span></div>
          <span className="cinema-float-label label-one">MOLECULE / 01</span><span className="cinema-float-label label-two">MATTER IN MOTION</span>
          <i className="cinema-particle particle-one"/><i className="cinema-particle particle-two"/><i className="cinema-particle particle-three"/>
        </div>
        <a className="cinema-scroll-cue" href="#about"><span/>SCROLL TO EXPLORE</a>
      </section>

      <section className="cinema-about" id="about" data-cinema-reveal>
        <div className="cinema-about-art"><LabIllustration/><span className="cinema-art-caption">A SPACE TO EXPLORE · CLASS 9—12</span></div>
        <div className="cinema-about-copy"><span className="cinema-kicker">{t("aboutKicker")}</span><h2>{t("aboutTitle")}</h2><p>{t("aboutText")}</p><a href="#features" className="cinema-text-link">INSIDE THE EXPERIENCE <span>↗</span></a></div>
      </section>

      <section className="cinema-reaction-story" aria-labelledby="cinema-story-title" aria-describedby="cinema-story-hint">
        <div className="cinema-reaction-stage">
          <div className="reaction-grid" aria-hidden="true"/><span className="reaction-orbit orbit-a" aria-hidden="true"/><span className="reaction-orbit orbit-b" aria-hidden="true"/>
          <p className="reaction-kicker">{language === "hi" ? "उदासीनीकरण को स्क्रॉल करके देखें" : "SCROLL THROUGH A NEUTRALISATION"}</p>
          <div className="reaction-flasks" aria-hidden="true">
            <div className="reaction-vial reaction-vial-left"><i className="vial-cap"/><i className="vial-neck"/><i className="vial-body"><b/></i><span>HCl</span></div>
            <b className="reaction-plus">+</b>
            <div className="reaction-vial reaction-vial-right"><i className="vial-cap"/><i className="vial-neck"/><i className="vial-body"><b/></i><span>NaOH</span></div>
          <div className="reaction-stream stream-left"/><div className="reaction-stream stream-right"/>
          <div className="reaction-flare"/><div className="reaction-product"><i/><b>NaCl + H₂O</b></div>
            <i className="reaction-spark spark-a"/><i className="reaction-spark spark-b"/><i className="reaction-spark spark-c"/>
          </div>
          <div className="reaction-story-copy">
            <span className="reaction-equation">HCl <i>+</i> NaOH <i>→</i> NaCl + H₂O</span>
            <h2 id="cinema-story-title">{language === "hi" ? <>रसायन <em>क्या है?</em></> : <>WHAT IS <em>CHEMISTRY?</em></>}</h2>
            <p>{language === "hi" ? "दो पदार्थ मिलते हैं। बंधों में बदलाव होता है और नया परिणाम बनता है। रसायन विज्ञान हमें अपने आसपास के बदलाव समझने में मदद करता है।" : "Two substances meet. Bonds rearrange. A new result appears. Chemistry helps us understand the changes that shape the world around us."}</p>
            <span className="reaction-result-note">{language === "hi" ? "अम्ल + क्षार · उदासीनीकरण · लवण + जल" : <>ACID + BASE <i>·</i> NEUTRALISATION <i>·</i> SALT + WATER</>}</span>
          </div>
          <span className="reaction-scroll-hint" id="cinema-story-hint"><i/>{language === "hi" ? "मिलाने के लिए स्क्रॉल करें" : "SCROLL TO MIX"}</span>
        </div>
      </section>

      <section className="cinema-explore" id="explore">
        <div className="cinema-section-heading" data-cinema-reveal><span className="cinema-kicker">{t("exploreKicker")}</span><h2>{t("exploreTitle")}</h2><p>{t("exploreSub")}</p></div>
        <div className="cinema-feature-grid" id="features">
          {featureItems.map((item) => <article className="cinema-feature-card" key={item.number} data-cinema-reveal>
            <div className={`cinema-feature-visual visual-${item.visual}`} aria-hidden="true">
              {item.visual === "reaction" && <div className="visual-reaction-equation">Mg + O₂ <i>→</i> MgO</div>}
              {item.visual === "periodic" && <div className="visual-periodic-grid">{Array.from({ length: 24 }, (_, index) => <i key={index}>{["H","C","O","Na","Mg","Cl"][index % 6]}</i>)}</div>}
              {item.visual === "lab" && <LabIllustration compact/>}
              {item.visual === "quiz" && <div className="visual-quiz-sheet"><i>01</i><b/><b/><b/><span>✓</span></div>}
            </div>
            <div className="cinema-card-copy"><span>{item.number} / {item.key}</span><h3>{item.title[language === "hi" ? 1 : 0]}</h3><p>{item.text[language === "hi" ? 1 : 0]}</p><button type="button" className="cinema-feature-action" onClick={openProfile}>{t("cardExplore")} <i>↗</i></button><small className="cinema-card-action-note">{t("cardAction")}</small></div>
          </article>)}
        </div>
      </section>

      <section className="cinema-experiments" id="experiments">
        <div className="cinema-section-heading cinema-heading-row" data-cinema-reveal><div><span className="cinema-kicker">{t("experimentsKicker")}</span><h2>{t("experimentsTitle")}</h2></div><p>{t("experimentSub")}</p></div>
        <div className="cinema-experiment-list">
          {featured.map((reaction, index) => <article className="cinema-experiment-card" key={reaction.id} data-cinema-reveal>
            <div className={`cinema-experiment-art experiment-art-${index + 1}`} aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span><div className="experiment-glass"><i/><b/></div><div className="experiment-orbit"/></div>
            <div className="cinema-experiment-copy"><span>{formatType(reaction)} · {reaction.classes?.map((level) => `CLASS ${level}`).join(" / ") || "CURRICULUM MODEL"}</span><h3>{reaction.chapter || "Chemistry reaction"}</h3><code>{reaction.equation}</code><button type="button" onClick={openProfile}>{t("cardExperiment")} <i>↗</i></button></div>
          </article>)}
        </div>
      </section>

      <section className="cinema-how" data-cinema-reveal>
        <div className="cinema-section-heading"><span className="cinema-kicker">{t("howKicker")}</span><h2>{t("howTitle")}</h2><p>{t("howSub")}</p></div>
        <div className="cinema-steps-line" aria-hidden="true"><i/></div>
        <div className="cinema-steps-grid">{steps.map(([number, title, text]) => <article key={number}><span>{number}</span><i aria-hidden="true">{number === "01" ? "⌕" : number === "02" ? "＋" : number === "03" ? "◉" : "✳"}</i><h3>{language === "hi" ? ["खोजें","प्रयोग करें","अवलोकन करें","समझें"][Number(number) - 1] : title}</h3><p>{t(["stepDiscover","stepExperiment","stepObserve","stepUnderstand"][Number(number) - 1])}</p></article>)}</div>
      </section>

      <section className="cinema-learning" data-cinema-reveal>
        <div className="cinema-learning-copy"><span className="cinema-kicker">{t("benefitsKicker")}</span><h2>{t("benefitsTitle")}</h2><p>{t("benefitSub")}</p>
          <ul>{benefits.map(([title], index) => <li key={title}><span>0{index + 1}</span><div><b>{language === "hi" ? ["दृश्य सीखना","अनुभव से खोज","सुलभ अभ्यास","अपनी गति से सीखें"][index] : title}</b><p>{t(["benefitSee","benefitTry","benefitAccess","benefitPace"][index])}</p></div></li>)}</ul>
        </div>
        <div className="cinema-learning-visual"><LabIllustration/><div className="learning-stamp"><b>SEE</b><i>·</i><b>TRY</b><i>·</i><b>LEARN</b></div></div>
      </section>

      <section className="cinema-showcase" data-cinema-reveal>
        <div className="showcase-topline"><span>{t("showcaseKicker")}</span><span>01 — 04</span></div>
        <div className="showcase-image"><div className="showcase-glow"/><Molecule className="showcase-molecule molecule-left" label="Fe"/><Molecule className="showcase-molecule molecule-right" label="Cu"/><div className="showcase-vessel"><i/><b/></div><span className="showcase-electron electron-a"/><span className="showcase-electron electron-b"/><span className="showcase-electron electron-c"/></div>
        <h2>{t("showcaseTitle")}</h2><p>{t("showText")}</p>
      </section>

      <section className="cinema-class-band" data-cinema-reveal>
        <div><span className="cinema-kicker">{t("classEyebrow")}</span><h2>{t("classTitle")} <em>{t("classTitleEm")}</em></h2><p>{t("classText")}</p></div>
        <div className="cinema-class-list">{classCounts.map(({ classLevel, count }) => <div key={classLevel}><span>{language === "hi" ? "कक्षा" : "CLASS"}</span><b>{classLevel}</b><small>{count} {t("classModels")}</small></div>)}</div>
      </section>

      <section className="cinema-final" data-cinema-reveal>
        <Molecule className="final-molecule" label="H₂O"/><span className="cinema-kicker">{t("finalKicker")}</span><h2>{t("finalTitle")}</h2><p>{t("finalText")}</p><button className="cinema-button cinema-button-primary" type="button" onClick={openProfile}>ENTER THE VIRTUAL LAB <span>↗</span></button>
      </section>

      <footer className="cinema-footer" id="contact">
        <a className="cinema-brand" href="#cinema-home"><span className="cinema-brand-mark">C<span>W</span></span><span>Chemistry World<small>VIRTUAL CHEMISTRY LAB</small></span></a>
        <p>{t("brandDescription")}</p>
        <div className="cinema-footer-nav"><b>EXPLORE</b><a href="#about">About</a><a href="#explore">Features</a><a href="#experiments">Experiments</a><a href="#contact">Contact</a></div>
        <div className="cinema-footer-social"><b>FOLLOW THE PROJECT</b>{SOCIAL_LINKS.map(([platform, handle, href]) => <a key={platform} href={href} target="_blank" rel="noreferrer">{platform} · @{handle} ↗</a>)}<a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
        <div className="cinema-footer-bottom"><span>© {new Date().getFullYear()} Chemistry World · {creatorProfile.name}</span><span>{t("footerCurriculum")}</span></div>
      </footer>
    </div>
    {profileOpen && <ProfileAccess onClose={() => setProfileOpen(false)} onContinue={(profile) => { setProfileOpen(false); onEnter(profile); }} />}
    {entrySequence && <div className="lab-entry-sequence" role="status" aria-live="polite"><div className="entry-doorway" aria-hidden="true"><div className="entry-door-panel entry-door-left"><span>CHEMISTRY</span></div><div className="entry-door-panel entry-door-right"><span>LAB</span></div><div className="entry-door-light"/></div><div className="entry-welcome-card"><span className="entry-welcome-kicker">THE DOORS ARE OPEN</span><strong>Welcome to Chemistry Lab</strong><span>Made by Ansh Dhiman</span></div></div>}
  </main>;
}
