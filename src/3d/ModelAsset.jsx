import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AnimationMixer,
  Box3,
  Group,
  LoadingManager,
  MathUtils,
  Vector3,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone as cloneSkinnedScene } from "three/addons/utils/SkeletonUtils.js";

const BASE = import.meta.env.BASE_URL;
const MANIFEST_URL = `${BASE}models/assets.json`;
const report = (detail) => window.dispatchEvent(new CustomEvent("chemistry-model-progress", { detail }));
const dracoLoaders = new WeakMap();
const ktx2Loaders = new WeakMap();

function decoderPath(name) {
  return `${BASE}models/codecs/${name}/`;
}

function getDracoLoader(gl) {
  if (!dracoLoaders.has(gl)) {
    dracoLoaders.set(gl, new DRACOLoader().setDecoderPath(decoderPath("draco")).setWorkerLimit(2));
  }
  return dracoLoaders.get(gl);
}

function getKtx2Loader(gl) {
  if (!ktx2Loaders.has(gl)) {
    const loader = new KTX2Loader().setTranscoderPath(decoderPath("basis")).setWorkerLimit(2);
    loader.detectSupport(gl);
    ktx2Loaders.set(gl, loader);
  }
  return ktx2Loaders.get(gl);
}

function materialKey(material) {
  const color = material.color?.getHexString?.() ?? "";
  const emissive = material.emissive?.getHexString?.() ?? "";
  return [
    material.type, color, emissive, material.roughness, material.metalness,
    material.opacity, material.transparent, material.alphaTest, material.side,
    material.map?.uuid, material.normalMap?.uuid, material.roughnessMap?.uuid,
    material.metalnessMap?.uuid, material.emissiveMap?.uuid,
  ].join("|");
}

function prepareScene(scene, gl) {
  const maxAnisotropy = gl.capabilities.getMaxAnisotropy();
  const materialsByKey = new Map();
  scene.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    const merge = (material) => {
      if (!material) return material;
      for (const value of Object.values(material)) {
        if (value?.isTexture && value.anisotropy < maxAnisotropy) {
          value.anisotropy = maxAnisotropy;
          value.needsUpdate = true;
        }
      }
      const key = materialKey(material);
      const existing = materialsByKey.get(key);
      if (existing) {
        if (existing !== material) material.dispose();
        return existing;
      }
      materialsByKey.set(key, material);
      return material;
    };
    object.material = Array.isArray(object.material)
      ? object.material.map(merge)
      : merge(object.material);
  });
  return scene;
}

function ReadyModel({ model, asset, rotation, pivotOffset, animation, headLook, scale }) {
  const root = useRef();
  const head = useRef(null);
  const headBaseY = useRef(0);
  const headYaw = useRef(0);
  const { camera } = useThree();
  const mixer = useMemo(() => model.animations.length ? new AnimationMixer(model.scene) : null, [model]);
  const normalizedRoot = useMemo(() => {
    const group = new Group();
    group.rotation.set(...(rotation ?? asset.rotation ?? [0, 0, 0]));
    group.add(model.scene);
    group.updateMatrixWorld(true);

    const bounds = new Box3().setFromObject(group);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const targetHeight = Math.max(0.001, Number(asset.targetHeight) || 1);
    const factor = targetHeight / Math.max(0.001, size.y) * (Number(asset.scale) || 1) * (Number(scale) || 1);
    group.scale.setScalar(factor);
    group.position.set(
      (pivotOffset?.[0] ?? asset.pivotOffset?.[0] ?? 0) - center.x * factor,
      (pivotOffset?.[1] ?? asset.pivotOffset?.[1] ?? 0) - bounds.min.y * factor,
      (pivotOffset?.[2] ?? asset.pivotOffset?.[2] ?? 0) - center.z * factor,
    );
    return group;
  }, [asset, model, pivotOffset, rotation, scale]);

  useEffect(() => {
    if (!normalizedRoot || !headLook) return undefined;
    let target = null;
    normalizedRoot.traverse((object) => {
      if (!target && object.isBone && /head/i.test(object.name)) target = object;
    });
    if (!target) return undefined;
    head.current = target;
    headBaseY.current = target.rotation.y;
    return () => { head.current = null; };
  }, [normalizedRoot, headLook]);

  useEffect(() => {
    if (!mixer || !animation) return undefined;
    const aliases = asset.animations?.[animation] ?? [animation];
    const match = model.animations.find((clip) => aliases.some((alias) => clip.name.toLowerCase().includes(alias.toLowerCase())));
    if (!match) return undefined;
    const action = mixer.clipAction(match);
    action.reset().fadeIn(0.24).play();
    return () => { action.fadeOut(0.2); };
  }, [animation, asset.animations, mixer, model.animations]);

  useFrame((_, delta) => {
    mixer?.update(delta);
    if (!head.current || !root.current) return;
    const cameraWorld = camera.getWorldPosition(new Vector3());
    const localCamera = root.current.worldToLocal(cameraWorld);
    const desired = MathUtils.clamp(Math.atan2(localCamera.x, localCamera.z), -0.55, 0.55) * 0.45;
    headYaw.current = MathUtils.damp(headYaw.current, desired, 4, delta);
    head.current.rotation.y = headBaseY.current + headYaw.current;
  });

  return <group ref={root}>
    <primitive object={normalizedRoot} dispose={null} />
  </group>;
}

/** Load an optional GLB and keep the supplied primitive visible until it is ready. */
export default function ModelAsset({
  assetId,
  fallback = null,
  animation = "idle",
  headLook = false,
  rotation,
  pivotOffset,
  scale = 1,
}) {
  const { gl } = useThree();
  const [ready, setReady] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let manager = null;
    setReady(null);

    const load = async () => {
      try {
        const manifestResponse = await fetch(MANIFEST_URL, { cache: "no-store" });
        if (!manifestResponse.ok) return;
        const manifest = await manifestResponse.json();
        const asset = manifest.assets?.[assetId];
        if (!asset?.file) return;
        const url = `${BASE}models/${asset.file}`;
        const presence = await fetch(url, { method: "HEAD", cache: "no-store" });
        if (!presence.ok || cancelled) return;

        report({ assetId, name: assetId.replaceAll("_", " "), phase: "loading", progress: 0 });
        manager = new LoadingManager();
        manager.onProgress = (_itemUrl, itemsLoaded, itemsTotal) => {
          if (!cancelled) report({ assetId, name: assetId.replaceAll("_", " "), phase: "loading", progress: Math.round((itemsLoaded / Math.max(1, itemsTotal)) * 100) });
        };
        const loader = new GLTFLoader(manager);
        loader.setDRACOLoader(getDracoLoader(gl));
        loader.setMeshoptDecoder(MeshoptDecoder);
        loader.setKTX2Loader(getKtx2Loader(gl));
        loader.load(url, (gltf) => {
          if (cancelled) return;
          try {
            const clonedScene = prepareScene(cloneSkinnedScene(gltf.scene), gl);
            setReady({ asset, scene: clonedScene, animations: gltf.animations ?? [] });
            report({ assetId, phase: "complete" });
          } catch {
            report({ assetId, phase: "complete" });
          }
        }, (event) => {
          if (cancelled || !event.lengthComputable) return;
          report({ assetId, name: assetId.replaceAll("_", " "), phase: "loading", progress: Math.round((event.loaded / event.total) * 100) });
        }, () => {
          if (cancelled) return;
          report({ assetId, phase: "complete" });
        });
      } catch {
        if (!cancelled) {
          report({ assetId, phase: "complete" });
        }
      }
    };

    load();
    return () => {
      cancelled = true;
      manager?.abortController?.abort?.();
      report({ assetId, phase: "complete" });
    };
  }, [assetId, gl]);

  const model = useMemo(() => ready && ({ scene: ready.scene, animations: ready.animations }), [ready]);
  return <>
    {ready
      ? <ReadyModel model={model} asset={ready.asset} animation={animation} headLook={headLook} rotation={rotation} pivotOffset={pivotOffset} scale={scale} />
      : fallback}
  </>;
}
