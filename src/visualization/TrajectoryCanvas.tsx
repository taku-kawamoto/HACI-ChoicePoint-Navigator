import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './TrajectoryCanvas.css';

export type TrajectoryShape = 'observed' | 'planned' | 'organization' | 'negotiated' | 'conditional';
export type TrajectoryNode = {
  id: string;
  label: string;
  coordinate: readonly [number, number, number];
  color: string;
  shape: TrajectoryShape;
  fromId?: string;
};

export type TrajectoryCanvasProps = {
  nodes: readonly TrajectoryNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  locale: 'ja' | 'en';
  onAvailability: (available: boolean) => void;
};

const copy = {
  ja: {
    title: '3D軌道', description: '同一架空ケース・未校正の可視化座標',
    controls: 'カメラ操作', front: '正面', side: '側面', reset: '視点を戻す',
    zoomIn: '拡大', zoomOut: '縮小', full: '全画面', exit: '全画面を終了',
    viewport: '3D軌道を回転・拡縮', help: 'ドラッグ／矢印キーで回転。ホイール／＋／−で拡縮。右ドラッグで移動。',
    select: 'ノードを選択', placeholder: '選択してください', none: '描画可能なノードはありません。',
    loading: '3Dの表示を準備中',
    axes: ['学習資産', '希望条件との整合', '機会への接続'],
    kinds: { observed: '観測', planned: '本人の計画', organization: '部署提案', negotiated: '合意', conditional: '条件付き' },
  },
  en: {
    title: '3D trajectory', description: 'Uncalibrated coordinates for the same fictional case',
    controls: 'Camera controls', front: 'Front', side: 'Side', reset: 'Reset view',
    zoomIn: 'Zoom in', zoomOut: 'Zoom out', full: 'Fullscreen', exit: 'Exit fullscreen',
    viewport: 'Rotate or zoom the trajectory', help: 'Drag or use arrow keys to orbit. Scroll or press + or − to zoom. Right-drag to pan.',
    select: 'Select a node', placeholder: 'Select…', none: 'There are no plottable nodes.',
    loading: 'Preparing the 3D plot',
    axes: ['Learning capital', 'Wellbeing alignment', 'Career opportunity'],
    kinds: { observed: 'Observed', planned: 'Personal plan', organization: 'Department proposal', negotiated: 'Negotiated', conditional: 'Conditional' },
  },
};

const axisLetters = ['X', 'Y', 'Z'] as const;
const axisColors = ['#68e5da', '#c3aeff', '#ffc485'] as const;
const range = 4;
const target = new THREE.Vector3(2, 1.75, 2);
const views = {
  reset: new THREE.Vector3(8, 6.4, 10.4),
  front: new THREE.Vector3(2, 2.05, 13.8),
  side: new THREE.Vector3(13.8, 2.05, 2),
};
const endpoint: THREE.Vector3[] = [
  new THREE.Vector3(4.53, 0, 0),
  new THREE.Vector3(0, 4.52, 0),
  new THREE.Vector3(0, 0, 4.45),
];
const axes = [new THREE.Vector3(range, 0, 0), new THREE.Vector3(0, range, 0), new THREE.Vector3(0, 0, range)];
const plotShapes: TrajectoryShape[] = ['observed', 'planned', 'organization', 'negotiated', 'conditional'];

function makeGrid() {
  const grid = new THREE.Group();
  const points: THREE.Vector3[] = [];
  const line = (a: [number, number, number], b: [number, number, number]) => {
    points.push(new THREE.Vector3(...a), new THREE.Vector3(...b));
  };
  for (let k = 0; k <= range; k += 1) {
    line([0, 0, k], [range, 0, k]);
    line([k, 0, 0], [k, 0, range]);
  }
  for (let k = 1; k <= range; k += 1) {
    line([0, k, 0], [range, k, 0]);
    line([0, k, 0], [0, k, range]);
    line([k, 0, 0], [k, range, 0]);
    line([0, 0, k], [0, range, k]);
  }
  line([0, 0, 0], [0, range, 0]);
  grid.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: '#2b4257', transparent: true, opacity: 0.88 }),
  ));
  axes.forEach((end, index) => {
    grid.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), end]),
      new THREE.LineBasicMaterial({ color: axisColors[index], transparent: true, opacity: 0.85 }),
    ));
  });
  return grid;
}

function markerGeometry(shape: TrajectoryShape) {
  switch (shape) {
    case 'observed': return new THREE.SphereGeometry(0.081, 18, 12);
    case 'planned': return new THREE.SphereGeometry(0.098, 12, 8);
    case 'organization': return new THREE.BoxGeometry(0.155, 0.155, 0.155);
    case 'negotiated': return new THREE.OctahedronGeometry(0.14);
    case 'conditional': return new THREE.TorusGeometry(0.094, 0.018, 8, 22);
  }
}

function routeMaterial(node: TrajectoryNode) {
  const options = { color: node.color, transparent: true, opacity: 0.8 };
  switch (node.shape) {
    case 'observed':
    case 'planned': return new THREE.LineBasicMaterial(options);
    case 'organization': return new THREE.LineDashedMaterial({ ...options, dashSize: 0.14, gapSize: 0.08 });
    case 'negotiated': return new THREE.LineBasicMaterial({ ...options, opacity: 1 });
    case 'conditional': return new THREE.LineDashedMaterial({ ...options, opacity: 0.48, dashSize: 0.035, gapSize: 0.115 });
  }
}

function dispose(group: THREE.Object3D) {
  group.traverse(item => {
    if (item instanceof THREE.Line || item instanceof THREE.Mesh) {
      item.geometry.dispose();
      item.material.dispose();
    }
  });
  group.clear();
}

function createPlot(
  canvas: HTMLCanvasElement,
  viewport: HTMLElement,
  context: WebGL2RenderingContext,
  labelAt: (id: string) => HTMLElement | undefined,
  axisAt: (index: number) => HTMLElement | null,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 50);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(target);
  controls.minDistance = 3.2;
  controls.maxDistance = 25;
  controls.maxPolarAngle = Math.PI * 0.91;
  controls.minPolarAngle = Math.PI * 0.07;
  controls.zoomSpeed = 0.75;

  const grid = makeGrid();
  const paths = new THREE.Group();
  const markers = new THREE.Group();
  scene.add(grid, paths, markers);
  const highlight = new THREE.Mesh(
    new THREE.RingGeometry(0.124, 0.145, 32),
    new THREE.MeshBasicMaterial({ color: '#e6fcff', transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide }),
  );
  highlight.renderOrder = 3;
  highlight.visible = false;
  scene.add(highlight);

  const markerById = new Map<string, THREE.Mesh>();
  const projected = new THREE.Vector3();
  let width = 0;
  let height = 0;

  function position(element: HTMLElement | null | undefined, point: THREE.Vector3) {
    if (!element) return;
    projected.copy(point).project(camera);
    const visible = Math.abs(projected.x) <= 1.03 && Math.abs(projected.y) <= 1.03 &&
      projected.z >= -1 && projected.z <= 1;
    element.style.visibility = visible ? 'visible' : 'hidden';
    if (visible) {
      element.style.left = `${(0.5 + projected.x / 2) * width}px`;
      element.style.top = `${(0.5 - projected.y / 2) * height}px`;
    }
  }

  function draw() {
    if (!width || !height) return;
    camera.updateMatrixWorld();
    highlight.quaternion.copy(camera.quaternion);
    for (const [id, marker] of markerById) {
      marker.quaternion.copy(camera.quaternion);
      position(labelAt(id), marker.position);
    }
    endpoint.forEach((end, index) => position(axisAt(index), end));
    renderer.render(scene, camera);
  }

  function resize() {
    width = viewport.clientWidth;
    height = viewport.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }

  function setView(view: keyof typeof views) {
    // The initial perspective needs more room on narrow phones to retain all three axes.
    const fit = view === 'reset' && camera.aspect < 1 ? 1 + (1 - camera.aspect) * 0.48 : 1;
    controls.target.copy(target);
    camera.position.copy(views[view]).sub(target).multiplyScalar(fit).add(target);
    controls.update();
    draw();
  }

  function setNodes(nodes: readonly TrajectoryNode[]) {
    dispose(paths);
    dispose(markers);
    markerById.clear();
    const byId = new Map(nodes.map(node => [node.id, node]));
    for (const node of nodes) {
      const marker = new THREE.Mesh(markerGeometry(node.shape), new THREE.MeshBasicMaterial({ color: node.color, depthTest: false }));
      marker.position.fromArray(node.coordinate);
      marker.renderOrder = 2;
      markerById.set(node.id, marker);
      markers.add(marker);
      const previous = node.fromId && byId.get(node.fromId);
      if (previous) {
        const start = new THREE.Vector3(...previous.coordinate);
        const end = new THREE.Vector3(...node.coordinate);
        const segment = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([start, end]),
          routeMaterial(node),
        );
        segment.computeLineDistances();
        paths.add(segment);
      }
    }
  }

  function select(id: string | null) {
    const marker = id !== null ? markerById.get(id) : undefined;
    highlight.visible = marker !== undefined;
    if (marker) highlight.position.copy(marker.position);
    draw();
  }

  function zoom(factor: number) {
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance));
    camera.position.copy(controls.target).add(offset);
    controls.update();
    draw();
  }

  function orbit(horizontal: number, vertical: number) {
    const sphere = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    sphere.theta += horizontal;
    sphere.phi = THREE.MathUtils.clamp(sphere.phi + vertical, controls.minPolarAngle, controls.maxPolarAngle);
    camera.position.setFromSpherical(sphere).add(controls.target);
    controls.update();
    draw();
  }

  resize();
  setView('reset');
  controls.addEventListener('change', draw);
  const observer = new ResizeObserver(resize);
  observer.observe(viewport);
  return {
    setView, setNodes, select, zoom, orbit,
    dispose() {
      observer.disconnect();
      controls.removeEventListener('change', draw);
      controls.dispose();
      dispose(scene);
      renderer.dispose();
    },
  };
}

export function TrajectoryCanvas({ nodes, selectedId, onSelect, locale, onAvailability }: TrajectoryCanvasProps) {
  const t = copy[locale];
  const root = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointLabels = useRef(new Map<string, HTMLButtonElement>());
  const axisLabels = useRef<Array<HTMLSpanElement | null>>([]);
  const plot = useRef<ReturnType<typeof createPlot> | null>(null);
  const availability = useRef(onAvailability);
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [expanded, setExpanded] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  useLayoutEffect(() => {
    availability.current = onAvailability;
  }, [onAvailability]);

  useLayoutEffect(() => {
    if (!canvas.current || !viewport.current) return;
    const surface = canvas.current;
    const lost = (event: Event) => {
      event.preventDefault();
      setStatus('unavailable');
      availability.current(false);
    };
    try {
      const context = surface.getContext('webgl2', { antialias: true, alpha: true });
      if (!context) {
        lost(new Event('webglcontextlost'));
        return;
      }
      plot.current = createPlot(surface, viewport.current, context,
        id => pointLabels.current.get(id), index => axisLabels.current[index]);
      surface.addEventListener('webglcontextlost', lost);
      setStatus('ready');
      availability.current(true);
    } catch {
      lost(new Event('webglcontextlost'));
    }
    return () => {
      surface.removeEventListener('webglcontextlost', lost);
      plot.current?.dispose();
      plot.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    if (status === 'ready') plot.current?.setNodes(nodes);
  }, [nodes, status]);

  useLayoutEffect(() => {
    if (status === 'ready') plot.current?.select(selectedId);
  }, [nodes, selectedId, status]);

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === root.current);
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    document.addEventListener('fullscreenchange', update);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('fullscreenchange', update);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  async function toggleFullscreen() {
    if (expanded) return setExpanded(false);
    if (fullscreen) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (root.current?.requestFullscreen) {
      try {
        await root.current.requestFullscreen();
        return;
      } catch {
        // Use the on-page expanded view when an embed blocks native fullscreen.
      }
    }
    setExpanded(true);
  }

  function handleViewportKeys(event: KeyboardEvent<HTMLDivElement>) {
    const controller = plot.current;
    if (!controller || event.target !== viewport.current) return;
    switch (event.key) {
      case 'ArrowLeft': controller.orbit(-0.17, 0); break;
      case 'ArrowRight': controller.orbit(0.17, 0); break;
      case 'ArrowUp': controller.orbit(0, -0.13); break;
      case 'ArrowDown': controller.orbit(0, 0.13); break;
      case '+':
      case '=': controller.zoom(0.83); break;
      case '-': controller.zoom(1.2); break;
      default: return;
    }
    event.preventDefault();
  }

  const drawnSelection = nodes.some(node => node.id === selectedId) ? selectedId ?? '' : '';
  const labels = axisLetters.map((axis, index) => `${axis} · ${t.axes[index]}`);
  return (
    <section ref={root} className={`haci-trajectory${expanded ? ' haci-trajectory--expanded' : ''}`} aria-label={t.title} hidden={status === 'unavailable'}>
      <header className="haci-trajectory__header">
        <div>
          <h2>{t.title}</h2>
          <p>{t.description}</p>
        </div>
        <div className="haci-trajectory__toolbar" role="group" aria-label={t.controls}>
          {(['front', 'side', 'reset'] as const).map(view => (
            <button key={view} type="button" onClick={() => plot.current?.setView(view)}>{t[view]}</button>
          ))}
          <button type="button" aria-label={t.zoomOut} onClick={() => plot.current?.zoom(1.2)}>−</button>
          <button type="button" aria-label={t.zoomIn} onClick={() => plot.current?.zoom(0.83)}>+</button>
          <button type="button" aria-pressed={fullscreen || expanded} onClick={toggleFullscreen}>{fullscreen || expanded ? t.exit : t.full}</button>
        </div>
      </header>
      <div ref={viewport} className="haci-trajectory__viewport" tabIndex={0} role="group" aria-label={t.viewport} onKeyDown={handleViewportKeys}>
        <canvas ref={canvas} aria-hidden="true" />
        {status === 'loading' && <p className="haci-trajectory__notice" role="status">{t.loading}</p>}
        {status === 'ready' && nodes.length === 0 && <p className="haci-trajectory__notice">{t.none}</p>}
        {axisLetters.map((axis, index) => (
          <span key={axis} className={`haci-trajectory__axis haci-trajectory__axis--${axis.toLowerCase()}`}
            ref={element => { axisLabels.current[index] = element; }} aria-hidden="true">{axis}</span>
        ))}
        {nodes.map(node => (
          <button type="button" key={node.id} className="haci-trajectory__hit" tabIndex={-1}
            aria-label={node.label} title={node.label} aria-pressed={selectedId === node.id}
            ref={element => {
              if (element) pointLabels.current.set(node.id, element);
              else pointLabels.current.delete(node.id);
            }}
            onClick={() => onSelect(node.id)}
          />
        ))}
      </div>
      <footer className="haci-trajectory__footer">
        <div className="haci-trajectory__axes">
          {labels.map((label, index) => <span key={label} className={`haci-trajectory__key--${axisLetters[index].toLowerCase()}`}>{label}</span>)}
        </div>
        <div className="haci-trajectory__kinds">
          {plotShapes.map(shape => <span key={shape}><i className={`haci-trajectory__kind--${shape}`} aria-hidden="true" />{t.kinds[shape]}</span>)}
        </div>
        {nodes.length > 0 && (
          <label className="haci-trajectory__select">
            <span>{t.select}</span>
            <select value={drawnSelection} onChange={event => { if (event.target.value) onSelect(event.target.value); }}>
              <option value="" disabled>{t.placeholder}</option>
              {nodes.map(node => <option key={node.id} value={node.id}>{node.label}</option>)}
            </select>
          </label>
        )}
        <p className="haci-trajectory__help">{t.help}</p>
      </footer>
    </section>
  );
}
