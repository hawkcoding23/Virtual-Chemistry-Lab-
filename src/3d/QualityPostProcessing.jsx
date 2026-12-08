import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Vector2 } from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { SMAAPass } from "three/addons/postprocessing/SMAAPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

/** Quality-aware composer. Low mode keeps the direct renderer path. */
export default function QualityPostProcessing({ quality = "medium", bloom = false, nearBench = false }) {
  const { gl, scene, camera } = useThree();
  const composerRef = useRef(null);
  const composerPixelRatio = useRef(gl.getPixelRatio());
  const [focusCloseup, setFocusCloseup] = useState(false);

  useEffect(() => {
    if (quality === "low") {
      composerRef.current = null;
      return undefined;
    }

    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const composer = new EffectComposer(gl);
    composer.addPass(new RenderPass(scene, camera));

    let ambientOcclusion = null;
    if (quality === "high" && nearBench) {
      ambientOcclusion = new GTAOPass(scene, camera, width, height);
      ambientOcclusion.output = GTAOPass.OUTPUT.Default;
      ambientOcclusion.blendIntensity = 0.72;
      composer.addPass(ambientOcclusion);
    }

    const bloomPass = new UnrealBloomPass(new Vector2(width, height), quality === "high" ? 0.18 : 0.12, 0.55, 0.94);
    bloomPass.enabled = bloom;
    composer.addPass(bloomPass);

    let bokehPass = null;
    if (quality === "high" && focusCloseup) {
      bokehPass = new BokehPass(scene, camera, { focus: 5, aperture: 0.000035, maxblur: 0.003 });
      composer.addPass(bokehPass);
    }

    const pixelRatio = gl.getPixelRatio();
    const antialiasPass = new SMAAPass(width * pixelRatio, height * pixelRatio);
    composer.addPass(antialiasPass);
    const outputPass = new OutputPass();
    composer.addPass(outputPass);
    composer.setSize(width, height);
    composerRef.current = composer;

    const resize = () => composer.setSize(Math.max(1, window.innerWidth), Math.max(1, window.innerHeight));
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      composer.dispose();
      [ambientOcclusion, bloomPass, bokehPass, antialiasPass, outputPass].filter(Boolean).forEach((pass) => pass.dispose?.());
      if (composerRef.current === composer) composerRef.current = null;
    };
  }, [camera, gl, scene, quality, bloom, focusCloseup, nearBench]);

  // Own rendering at all tiers so switching quality does not leave the canvas
  // without a render callback; Low calls the normal renderer directly.
  useFrame((_, delta) => {
    if (quality === "high") {
      const close = nearBench && camera.rotation.x < -0.61;
      setFocusCloseup((previous) => previous === close ? previous : close);
    }
    if (quality === "low" || !composerRef.current) gl.render(scene, camera);
    else {
      const currentPixelRatio = gl.getPixelRatio();
      if (composerPixelRatio.current !== currentPixelRatio) {
        composerPixelRatio.current = currentPixelRatio;
        composerRef.current.setPixelRatio(currentPixelRatio);
        composerRef.current.setSize(window.innerWidth, window.innerHeight);
      }
      composerRef.current.render(delta);
    }
  }, 1);

  return null;
}
