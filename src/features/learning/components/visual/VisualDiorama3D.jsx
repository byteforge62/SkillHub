import { useEffect, useRef } from "react";
import {
  AmbientLight,
  BufferGeometry,
  CanvasTexture,
  Clock,
  Color,
  DirectionalLight,
  Group,
  Line,
  LineBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { Minus, Plus, RotateCcw } from "lucide-react";

import { cn } from "@/lib/cn";
import { categoryMeta, normalizeVisualScene } from "./visualSceneUtils";
import { createNodeModel } from "./visualNode3dModels";
import { getWheelZoomLevel } from "./visualZoomUtils";

/**
 * Lazily loaded 3D diorama.
 *
 * This module is only reachable through `React.lazy(() => import(...))`, so
 * Three.js stays in its own async chunk and is never evaluated while the rest
 * of the lesson bundle boots. Everything touching `window`, `document` or WebGL
 * runs inside an effect, which keeps SSR/Node builds safe.
 *
 * The scene is built once per visual. Selection and flow position are read from
 * a ref inside the render loop, so stepping through the flow costs no rebuild.
 */
const VisualDiorama3D = ({
  scene,
  onUnsupported,
  onSelectNode,
  activeNodeIds,
  activeEdge,
  focusNodeId,
  className,
}) => {
  const containerRef = useRef(null);
  const selectRef = useRef(onSelectNode);
  const stateRef = useRef({ active: [], edge: null, focus: null });
  const zoomApiRef = useRef(null);

  // Kept in refs so a new step or click never tears down the WebGL context.
  useEffect(() => {
    selectRef.current = onSelectNode;
    stateRef.current = {
      active: Array.isArray(activeNodeIds) ? activeNodeIds : [],
      edge: activeEdge || null,
      focus: focusNodeId || null,
    };
  }, [onSelectNode, activeNodeIds, activeEdge, focusNodeId]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const container = containerRef.current;
    if (!container) return undefined;

    const normalized = normalizeVisualScene(scene);
    if (!normalized) {
      onUnsupported?.();
      return undefined;
    }

    let renderer;

    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      onUnsupported?.();
      return undefined;
    }

    if (!renderer.getContext()) {
      onUnsupported?.();
      renderer.dispose?.();
      return undefined;
    }

    const canvas = renderer.domElement;
    const disposables = [];
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const root = new Scene();
    const camera = new PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 1.6, 11);
    camera.lookAt(0, 0, 0);

    // The mouse wheel zooms the 3D view in and out, and the buttons in the
    // corner do the same for people who use the keyboard or a touch screen.
    const applyZoom = (next) => {
      camera.zoom = next;
      camera.updateProjectionMatrix();
    };
    const currentZoom = () => camera.zoom || 1;
    const handleWheel = (event) => {
      const next = getWheelZoomLevel(currentZoom(), event.deltaY);
      if (next === currentZoom()) return;
      event.preventDefault();
      applyZoom(next);
    };
    canvas.addEventListener("wheel", handleWheel, { passive: false });
    zoomApiRef.current = {
      zoomIn: () => applyZoom(getWheelZoomLevel(currentZoom(), -1)),
      zoomOut: () => applyZoom(getWheelZoomLevel(currentZoom(), 1)),
      reset: () => applyZoom(1),
    };

    root.add(new AmbientLight(0xffffff, 1.7));
    const keyLight = new DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(5, 8, 6);
    root.add(keyLight);

    const group = new Group();
    root.add(group);

    const xs = normalized.nodes.map((node) => node.x);
    const ys = normalized.nodes.map((node) => node.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const span = Math.max(maxX - minX, maxY - minY, 1);
    const scale = 7 / span;
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;

    const positions = new Map(
      normalized.nodes.map((node) => [
        node.id,
        new Vector3((node.x - centerX) * scale, -(node.y - centerY) * scale, 0),
      ]),
    );

    const makeLabel = (text) => {
      const labelCanvas = document.createElement("canvas");
      labelCanvas.width = 512;
      labelCanvas.height = 128;
      const context = labelCanvas.getContext("2d");

      if (context) {
        context.clearRect(0, 0, 512, 128);
        context.fillStyle = "#12201a";
        context.font = "600 34px 'Inter', system-ui, sans-serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        const clipped = text.length > 22 ? `${text.slice(0, 21)}…` : text;
        context.fillText(clipped, 256, 64);
      }

      const texture = new CanvasTexture(labelCanvas);
      texture.colorSpace = SRGBColorSpace;
      const material = new SpriteMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
      });
      disposables.push(texture, material);

      const sprite = new Sprite(material);
      sprite.scale.set(2.6, 0.65, 1);
      sprite.position.set(0, 0.85, 0.2);
      return sprite;
    };

    const meshes = [];

    normalized.nodes.forEach((node) => {
      const meta = categoryMeta(node.category);
      const material = new MeshStandardMaterial({
        color: new Color(meta.accent),
        // The emissive channel is what selection and flow steps animate; it
        // starts dark so an untouched scene looks flat and calm.
        emissive: new Color(meta.accent),
        emissiveIntensity: 0.04,
        roughness: 0.5,
        metalness: 0.05,
      });
      disposables.push(material);

      // Insets and accents (rack slots, a screen face, crate bands) use the
      // light surface tone from the palette so the prop reads at a glance
      // instead of being one flat silhouette.
      const detailMaterial = new MeshStandardMaterial({
        color: new Color(meta.surface),
        emissive: new Color(meta.accent),
        emissiveIntensity: 0.02,
        roughness: 0.65,
        metalness: 0.02,
      });
      disposables.push(detailMaterial);

      // Each category has its own prop instead of a shared box: a monitor, a
      // rack, stacked platters, queued cards, a badge or a crate.
      const model = createNodeModel(node.category, {
        body: material,
        detail: detailMaterial,
      });
      model.geometries.forEach((geometry) => disposables.push(geometry));

      const object = model.group;
      object.position.copy(positions.get(node.id));
      object.add(makeLabel(node.label));
      // The raycaster walks the whole prop, so every child needs the id.
      object.traverse((child) => {
        child.userData.nodeId = node.id;
      });
      group.add(object);

      meshes.push({ id: node.id, object, materials: [material, detailMaterial] });
    });

    const lines = [];

    normalized.edges.forEach((edge) => {
      const from = positions.get(edge.from);
      const to = positions.get(edge.to);
      if (!from || !to) return;

      const geometry = new BufferGeometry().setFromPoints([from, to]);
      const material = new LineBasicMaterial({
        color: 0x9fb5a9,
        transparent: true,
        opacity: 1,
      });
      disposables.push(geometry, material);

      group.add(new Line(geometry, material));
      lines.push({ from: edge.from, to: edge.to, material });
    });

    const resize = () => {
      const width = container.clientWidth || 640;
      const height = container.clientHeight || 320;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };

    resize();

    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    observer?.observe(container);

    const handleContextLost = (event) => {
      event.preventDefault();
      onUnsupported?.();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost, false);

    // Clicking a block in 3D is the same gesture as clicking a node on the 2D
    // map: it focuses that node in the inspector.
    const raycaster = new Raycaster();
    const pointer = new Vector2();

    const handlePointerDown = (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);

      const hit = raycaster.intersectObjects(
        meshes.map((entry) => entry.object),
        true,
      )[0];

      const nodeId = hit?.object?.userData?.nodeId;
      if (nodeId) selectRef.current?.(nodeId);
    };
    canvas.addEventListener("pointerdown", handlePointerDown, false);

    const clock = new Clock();
    let frameId = 0;

    const renderFrame = () => {
      frameId = window.requestAnimationFrame(renderFrame);
      const elapsed = clock.getElapsedTime();
      const { active, edge, focus } = stateRef.current;
      const activeIds = new Set(active);
      const pulse = prefersReducedMotion ? 1 : 0.6 + Math.sin(elapsed * 2.2) * 0.4;

      if (!prefersReducedMotion) {
        group.rotation.y = Math.sin(elapsed * 0.35) * 0.24;
      }

      meshes.forEach(({ id, object, materials }) => {
        const isFocus = id === focus;
        const isActive = activeIds.has(id);
        const targetScale = isFocus ? 1.16 : isActive ? 1.06 : 1;
        const targetLift = isFocus ? 0.35 : 0;
        const targetGlow = isFocus ? 0.5 * pulse + 0.18 : isActive ? 0.3 : 0.04;

        // Ease toward the target so stepping the flow reads as motion rather
        // than a jump, and snapping still happens instantly on reduced motion.
        const ease = prefersReducedMotion ? 1 : 0.14;
        object.scale.x += (targetScale - object.scale.x) * ease;
        object.scale.y += (targetScale - object.scale.y) * ease;
        object.scale.z += (targetScale - object.scale.z) * ease;
        object.position.z += (targetLift - object.position.z) * ease;
        materials.forEach((material) => {
          material.emissiveIntensity +=
            (targetGlow - material.emissiveIntensity) * ease;
        });
      });

      lines.forEach(({ from, to, material }) => {
        const isActive =
          Boolean(edge) && edge.from === from && edge.to === to;

        material.color.setHex(isActive ? 0x16a880 : 0x9fb5a9);
        material.opacity = edge ? (isActive ? 1 : 0.22) : 1;
      });

      renderer.render(root, camera);
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(frameId);
      observer?.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("wheel", handleWheel);
      zoomApiRef.current = null;

      disposables.forEach((item) => item.dispose?.());

      renderer.dispose();
      renderer.forceContextLoss?.();

      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [scene, onUnsupported]);

  return (
    <div ref={containerRef} className={cn("relative h-full w-full", className)}>
      <div
        className="absolute right-2 top-2 z-10 flex flex-col overflow-hidden rounded-[10px] border border-line bg-surface/95 shadow-[var(--shadow-xs)] backdrop-blur"
        role="group"
        aria-label="3D view zoom"
      >
        <button
          type="button"
          onClick={() => zoomApiRef.current?.zoomIn()}
          aria-label="Zoom in 3D view"
          title="Zoom in"
          className="flex h-8 w-8 items-center justify-center text-text-secondary transition-colors hover:bg-sage hover:text-primary-strong"
        >
          <Plus size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => zoomApiRef.current?.zoomOut()}
          aria-label="Zoom out 3D view"
          title="Zoom out"
          className="flex h-8 w-8 items-center justify-center border-t border-line text-text-secondary transition-colors hover:bg-sage hover:text-primary-strong"
        >
          <Minus size={14} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => zoomApiRef.current?.reset()}
          aria-label="Reset 3D view zoom"
          title="Reset zoom"
          className="flex h-8 w-8 items-center justify-center border-t border-line text-text-muted transition-colors hover:bg-sage hover:text-primary-strong"
        >
          <RotateCcw size={13} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default VisualDiorama3D;
