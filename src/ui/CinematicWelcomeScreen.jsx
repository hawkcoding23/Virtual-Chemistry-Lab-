import { useEffect, useMemo, useRef, useState } from "react";
import ProfileAccess from "./ProfileAccess";
import { creatorProfile } from "../data/creatorProfile";
import { useLanguage } from "../i18n";
import welcomeV5Template from "./welcome-v5.template.html?raw";
import "./CinematicWelcomeScreen.css";

const BOOM_AUDIO_SCRIPT = `
  let v5BoomAudioContext=null,v5BoomAudioUnlocked=false;
  function unlockV5BoomAudio(){const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;if(!v5BoomAudioContext)v5BoomAudioContext=new AudioContextClass();if(v5BoomAudioContext.state==="suspended")v5BoomAudioContext.resume().then(()=>{v5BoomAudioUnlocked=true}).catch(()=>{});else v5BoomAudioUnlocked=true;}
  addEventListener("pointerdown",unlockV5BoomAudio,{once:true,passive:true});addEventListener("wheel",unlockV5BoomAudio,{once:true,passive:true});addEventListener("keydown",unlockV5BoomAudio,{once:true});
  function playV5BoomSound(){if(!v5BoomAudioUnlocked||!v5BoomAudioContext)return;const ctx=v5BoomAudioContext,now=ctx.currentTime,master=ctx.createGain();master.gain.setValueAtTime(.42,now);master.gain.exponentialRampToValueAtTime(.001,now+.58);master.connect(ctx.destination);const osc=ctx.createOscillator(),og=ctx.createGain();osc.type="sine";osc.frequency.setValueAtTime(88,now);osc.frequency.exponentialRampToValueAtTime(36,now+.46);og.gain.setValueAtTime(.85,now);og.gain.exponentialRampToValueAtTime(.001,now+.52);osc.connect(og);og.connect(master);osc.start(now);osc.stop(now+.54);const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.4),ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),ng=ctx.createGain();noise.buffer=buffer;filter.type="lowpass";filter.frequency.setValueAtTime(480,now);filter.frequency.exponentialRampToValueAtTime(85,now+.38);ng.gain.setValueAtTime(.28,now);ng.gain.exponentialRampToValueAtTime(.001,now+.4);noise.connect(filter);filter.connect(ng);ng.connect(master);noise.start(now);noise.stop(now+.42);}
`;

function makeWelcomeDocument() {
  let html = welcomeV5Template.replace(
    /labUrl:\s*"https:\/\/virtual-chemistry-lab\.hawkcoding23\.workers\.dev\/"/,
    'labUrl: "#enter-lab"',
  );
  html = html.replace("function doBurst(x=W/2,y=H/2){", `${BOOM_AUDIO_SCRIPT}\nfunction doBurst(x=W/2,y=H/2){`);
  html = html.replace("if(p>.2&&!boomed){boomed=true;doBurst();}", "if(p>.2&&!boomed){boomed=true;doBurst();playV5BoomSound();}");
  const appBridge = `<script>
    document.addEventListener("click",function(event){
      const anchor=event.target.closest("nav .links a");
      if(!anchor)return;
      const targetId=(anchor.getAttribute("href")||"").replace(/^#/,"");
      const target=document.getElementById(targetId);
      if(!target)return;
      event.preventDefault();
      const top=target.getBoundingClientRect().top+window.scrollY-96;
      window.scrollTo({top:Math.max(0,top),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    },true);
    document.addEventListener("click",function(event){
      const link=event.target.closest("#navEnter,#heroEnter,#walkBtn,#enterBtn");
      if(!link)return;
      event.preventDefault();
      window.parent.postMessage({type:"chemistry-world:enter-lab"},"*");
    });
    document.getElementById("langBtn")?.addEventListener("click",function(){
      window.parent.postMessage({type:"chemistry-world:language",language:lang},"*");
    });
    window.addEventListener("message",function(event){
      if(event.data?.type!=="chemistry-world:set-language")return;
      const next=event.data.language==="hi"?"hi":"en";
      if(lang===next)return;
      lang=next;
      try{localStorage.setItem("cw-lang",lang)}catch(error){}
      applyLang();renderClass();startQuiz();
    });
  </script></body>`;
  return html.replace("</body>", appBridge);
}

export default function CinematicWelcomeScreen({ onEnter, entrySequence = false }) {
  const { language, setLanguage } = useLanguage();
  const frameRef = useRef(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const srcDoc = useMemo(makeWelcomeDocument, []);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type === "chemistry-world:enter-lab") setProfileOpen(true);
      if (event.data?.type === "chemistry-world:language") setLanguage(event.data.language === "hi" ? "hi" : "en");
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [setLanguage]);

  const syncLanguage = () => frameRef.current?.contentWindow?.postMessage({
    type: "chemistry-world:set-language",
    language,
  }, "*");

  return <main className="v3-welcome-shell" lang={language === "hi" ? "hi" : "en"}>
    <iframe ref={frameRef} className="v3-welcome-frame" title="Chemistry World welcome page" srcDoc={srcDoc} onLoad={syncLanguage}/>
    {profileOpen && <ProfileAccess onClose={() => setProfileOpen(false)} onContinue={(profile) => { setProfileOpen(false); onEnter(profile); }} />}
    {entrySequence && <div className="lab-entry-sequence" role="status" aria-live="polite"><div className="entry-doorway" aria-hidden="true"><div className="entry-door-panel entry-door-left"><span>CHEMISTRY</span></div><div className="entry-door-panel entry-door-right"><span>LAB</span></div><div className="entry-door-light"/></div><div className="entry-welcome-card"><span className="entry-welcome-kicker">{language === "hi" ? "दरवाज़े खुल रहे हैं" : "THE DOORS ARE OPENING"}</span><strong>{language === "hi" ? "लैब में आपका स्वागत है" : "Welcome to the lab"}</strong><span>{language === "hi" ? `निर्माता: ${creatorProfile.name}` : `Made by ${creatorProfile.name}`}</span></div></div>}
  </main>;
}
