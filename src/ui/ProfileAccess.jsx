import { useEffect, useRef, useState } from "react";
import { createProfile } from "../data/profileStore";
import { firebaseConfigured, loadUserProfile, signInWithGoogle, watchAuth, saveUserProfile } from "../data/firebaseClient";
import { useLanguage } from "../i18n";
import "./ProfileAccess.css";

export default function ProfileAccess({ onContinue, onClose }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({ name: "", curriculum: "9" });
  const [user, setUser] = useState(null);
  const [savedProfile, setSavedProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const continueTimer = useRef(null);

  useEffect(() => {
    document.body.classList.add("login-modal-open");
    return () => document.body.classList.remove("login-modal-open");
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = watchAuth(async (currentUser) => {
      if (!active) return;
      setUser(currentUser);
      setAuthReady(true);
      setError("");
      setProfileReady(!currentUser);
      if (!currentUser) {
        setSavedProfile(null);
        return;
      }
      setBusy(true);
      try {
        const remote = await loadUserProfile(currentUser.uid);
        if (!active) return;
        setSavedProfile(remote);
        const classLevel = remote?.classLevel;
        setForm({
          name: remote?.name || currentUser.displayName || "",
          curriculum: remote?.studyTrack === "all" ? "all" : [9, 10, 11, 12].includes(Number(classLevel)) ? String(classLevel) : "9",
        });
        setProfileReady(true);
      } catch (loadError) {
        if (active) setError(`Could not load your cloud notebook: ${loadError.message}`);
      } finally {
        if (active) setBusy(false);
      }
    });
    return () => { active = false; unsubscribe(); window.clearTimeout(continueTimer.current); };
  }, []);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError("");
    setSuccess("");
  };

  const googleSignIn = async () => {
    setBusy(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch (signInError) {
      setError(signInError.code === "auth/popup-closed-by-user" ? "Google sign-in was closed. Try again when ready." : signInError.message);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!user || !profileReady) return;
    const name = form.name.trim();
    if (!name || name.length > 40) {
      setError("Enter a name between 1 and 40 characters.");
      return;
    }
    const isAllClasses = form.curriculum === "all";
    const details = {
      uid: user.uid,
      email: user.email ?? "",
      name,
      classLevel: isAllClasses ? null : Number(form.curriculum),
      studyTrack: isAllClasses ? "all" : "ncert",
      existingProgress: savedProfile,
    };
    const profile = createProfile(details);
    setBusy(true);
    setError("");
    try {
      await saveUserProfile(user.uid, profile);
      setSuccess(savedProfile ? "Welcome back. Your cloud notebook is ready…" : "Account ready. Your notebook will sync across devices…");
      continueTimer.current = window.setTimeout(() => onContinue(profile), 450);
    } catch (saveError) {
      setError(`Could not save your cloud notebook: ${saveError.message}`);
    } finally {
      setBusy(false);
    }
  };

  const closeForm = () => {
    window.clearTimeout(continueTimer.current);
    onClose();
  };

  return <div className="lab-overlay" role="dialog" aria-modal="true" aria-labelledby="labTitle" onMouseDown={(event) => { if (event.target === event.currentTarget) closeForm(); }}>
    <form className="lab-card" onSubmit={submit} aria-labelledby="labTitle">
      <button className="lab-close" type="button" aria-label={t("Close profile form")} onClick={closeForm}>×</button>
      <div className="lab-head">
        <svg className="lab-flask" viewBox="0 0 64 64" aria-hidden="true">
          <defs>
            <clipPath id="profileFlaskClip"><path d="M25 6H39V10H37V25L52 51Q55 58 47 58H17Q9 58 12 51L27 25V10H25Z"/></clipPath>
            <linearGradient id="profileFlaskLiquid" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#5df0d2"/><stop offset="1" stopColor="#0f8f79"/></linearGradient>
          </defs>
          <g clipPath="url(#profileFlaskClip)">
            <rect width="64" height="64" fill="rgba(255,255,255,.55)"/>
            <g className="lab-wave"><path d="M0 40q8-5 16 0t16 0 16 0 16 0 16 0 16 0 16 0V70H0z" fill="url(#profileFlaskLiquid)"/></g>
            <circle className="lab-bubble" cx="30" cy="54" r="2" fill="#eafff9"/><circle className="lab-bubble" cx="37" cy="52" r="1.5" fill="#eafff9"/><circle className="lab-bubble" cx="33" cy="55" r="2.5" fill="#eafff9"/>
          </g>
          <path d="M25 6H39V10H37V25L52 51Q55 58 47 58H17Q9 58 12 51L27 25V10H25Z" fill="none" stroke="#2b1d12" strokeOpacity=".8" strokeWidth="2.5" strokeLinejoin="round"/>
          <rect x="23" y="3" width="18" height="4" rx="2" fill="#c8552d"/>
        </svg>
        <div><p className="lab-sub">{t("YOUR CHEMISTRY NOTEBOOK")}</p><h2 className="lab-title" id="labTitle">{t("Enter the lab")}</h2></div>
      </div>
      <p className="lab-copy">{t("Sign in with Google once. Your name, class, and lab notebook will be saved to your account.")}</p>
      {!firebaseConfigured && <p className="lab-alert" role="alert">Google sign-in needs the Firebase web configuration before it can be used.</p>}
      {!user ? <button className="lab-btn lab-google" type="button" onClick={googleSignIn} disabled={!firebaseConfigured || busy || !authReady}>
        <span className="lab-liquid" aria-hidden="true"/><span className="lab-google-mark" aria-hidden="true"><svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.1 7-10.2 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg></span>{busy ? t("Connecting…") : t("Continue with Google")}
      </button> : <>
        <p className="lab-account-badge">✓ {user.email} · {t("Google verified")}</p>
        <div className="lab-profile-fields">
          <label>{t("Your name")}<input value={form.name} onChange={update("name")} autoComplete="name" maxLength={40} required /></label>
          <label>{t("Class range")}<select value={form.curriculum} onChange={update("curriculum")}>
            {[9, 10, 11, 12].map((level) => <option key={level} value={level}>{t(`Class ${level}`)} · {t("Ncert")}</option>)}
            <option value="all">{t("All classes")} · {t("Classes 9–12")}</option>
          </select></label>
        </div>
        <small className="lab-foot">{t("Your class and learning progress sync privately to this Google account. The welcome screen will still appear whenever you open the site.")}</small>
      </>}
      {busy && user && !profileReady && <p className="lab-foot" role="status">{t("Loading your saved notebook…")}</p>}
      {error && <p className="lab-alert" role="alert">{error}</p>}
      {success && <p className="lab-success" role="status">{t(success)}</p>}
      {user && <button className="lab-btn lab-google lab-save" type="submit" disabled={Boolean(success) || busy || !profileReady}>{t(savedProfile ? "Save and enter the lab" : "Save profile and enter the lab")}<span aria-hidden="true">→</span></button>}
      {!user && <button className="lab-btn lab-guest" type="button" onClick={() => onContinue(null)} disabled={busy || !authReady}>{t("Continue as guest")}<span aria-hidden="true">→</span></button>}
      <p className="lab-foot">{user ? t("You will stay signed in on this browser until you sign out.") : t("Guest progress stays on this browser. Sign in with Google to sync it to your account.")}</p>
    </form>
  </div>;
}
