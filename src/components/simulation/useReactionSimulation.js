import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildExperimentConfig } from "./simulationEngine";

const REACTION_DURATION_SECONDS = 17;

export function useReactionSimulation(reaction, allChemicals) {
  const [reactionProgress, setReactionProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [basePlaybackSpeed, setBasePlaybackSpeed] = useState(1);
  const [heldPlaybackSpeed, setHeldPlaybackSpeed] = useState(null);
  const playbackSpeed = heldPlaybackSpeed ?? basePlaybackSpeed;
  const [explanationOpen, setExplanationOpen] = useState(false);

  const config = useMemo(() => reaction ? buildExperimentConfig(reaction, allChemicals) : null,
    [reaction, allChemicals]);
  const frameRef = useRef(null);
  const lastFrameRef = useRef(null);
  const progressRef = useRef(0);
  const heldSpeed = useRef(null);

  useEffect(() => {
    if (!reaction) return undefined;
    const begin = (speed) => {
      if (heldSpeed.current !== null) return;
      heldSpeed.current = speed;
      setHeldPlaybackSpeed(speed);
    };
    const end = () => {
      if (heldSpeed.current === null) return;
      heldSpeed.current = null;
      setHeldPlaybackSpeed(null);
    };
    const down = (event) => {
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName))) return;
      if (event.code === "KeyT") begin(0.35);
      if (event.code === "KeyY") begin(2.5);
    };
    const up = (event) => { if (event.code === "KeyT" || event.code === "KeyY") end(); };
    const mobile = (event) => event.detail?.speed == null ? end() : begin(event.detail.speed);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", end);
    window.addEventListener("chemistry-lab-playback-hold", mobile);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", end);
      window.removeEventListener("chemistry-lab-playback-hold", mobile);
      end();
    };
  }, [reaction?.runId]);

  useEffect(() => {
    progressRef.current = 0;
    lastFrameRef.current = null;
    setReactionProgress(0);
    setIsPlaying(true);
    setExplanationOpen(false);
  }, [reaction?.runId]);

  useEffect(() => {
    if (!reaction || !config || !isPlaying) {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      lastFrameRef.current = null;
      return undefined;
    }

    const tick = (now) => {
      if (lastFrameRef.current === null) lastFrameRef.current = now;
      const elapsed = Math.min(0.08, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;
      progressRef.current = Math.min(1, progressRef.current + elapsed * playbackSpeed / REACTION_DURATION_SECONDS);
      setReactionProgress(progressRef.current);

      if (progressRef.current >= 1) {
        setIsPlaying(false);
        return;
      }
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [reaction, config, isPlaying, playbackSpeed]);

  const togglePlay = useCallback(() => {
    if (progressRef.current >= 1) {
      progressRef.current = 0;
      setReactionProgress(0);
    }
    lastFrameRef.current = null;
    setIsPlaying((playing) => !playing);
  }, []);

  const reset = useCallback(() => {
    progressRef.current = 0;
    lastFrameRef.current = null;
    setReactionProgress(0);
    setIsPlaying(true);
  }, []);

  const toggleSpeed = useCallback(() => {
    setBasePlaybackSpeed((speed) => speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1);
  }, []);

  const toggleExplanation = useCallback(() => setExplanationOpen((open) => !open), []);

  return { config, reactionProgress, isPlaying, playbackSpeed, explanationOpen, togglePlay, reset, toggleSpeed, toggleExplanation };
}
