import { useEffect, useRef } from 'react';
import {
  AmbientLight,
  Color,
  DirectionalLight,
  Mesh,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  SphereGeometry,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useI18n } from '../i18n/useI18n';

type MoonSceneProps = {
  lightVector: [number, number, number];
};

type MoonMaps = {
  albedo: Texture;
  height: Texture;
  normal: Texture;
  roughness: Texture;
};

function loadTexture(url: string): Promise<Texture> {
  const loader = new TextureLoader();

  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, reject);
  });
}

async function loadMoonMaps(): Promise<MoonMaps> {
  const [albedo, height, normal, roughness] = await Promise.all([
    loadTexture('/moon/lroc_color_2k.jpg'),
    loadTexture('/moon/ldem_height_2k.png'),
    loadTexture('/moon/ldem_normal_2k.png'),
    loadTexture('/moon/ldem_roughness_2k.png'),
  ]);
  albedo.colorSpace = SRGBColorSpace;
  return { albedo, height, normal, roughness };
}

export function MoonScene({ lightVector }: MoonSceneProps) {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const lightRef = useRef<DirectionalLight | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!containerRef.current || typeof WebGLRenderingContext === 'undefined') {
      return undefined;
    }

    const container = containerRef.current;
    const scene = new Scene();
    scene.background = new Color('#000000');

    const camera = new PerspectiveCamera(
      30,
      container.clientWidth / container.clientHeight,
      0.1,
      100,
    );
    camera.position.set(0, 0.02, 5.8);

    const renderer = new WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    const geometry = new SphereGeometry(1.4, 256, 256);
    let material: MeshPhysicalMaterial | null = null;
    let moon: Mesh | null = null;
    let controls: OrbitControls | null = null;
    let maps: MoonMaps | null = null;
    let cancelled = false;

    const ambientLight = new AmbientLight('#a5b4c7', 0.018);
    scene.add(ambientLight);

    const directionalLight = new DirectionalLight('#ffffff', 3.6);
    directionalLight.position.set(...lightVector);
    lightRef.current = directionalLight;
    scene.add(directionalLight);

    const fillLight = new DirectionalLight('#9caec9', 0.08);
    fillLight.position.set(-1.4, 0.2, -2.5);
    scene.add(fillLight);

    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current) {
        return;
      }

      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(
        containerRef.current.clientWidth,
        containerRef.current.clientHeight,
      );
    };

    const renderLoop = () => {
      if (controls) {
        controls.update();
      }
      if (moon) {
        moon.rotation.y += 0.00035;
      }
      renderer.render(scene, camera);
      frameRef.current = window.requestAnimationFrame(renderLoop);
    };

    loadMoonMaps()
      .then((loadedMaps) => {
        if (cancelled) {
          loadedMaps.albedo.dispose();
          loadedMaps.height.dispose();
          loadedMaps.normal.dispose();
          loadedMaps.roughness.dispose();
          return;
        }

        maps = loadedMaps;
        const anisotropy = renderer.capabilities.getMaxAnisotropy();
        maps.albedo.anisotropy = anisotropy;
        maps.height.anisotropy = anisotropy;
        maps.normal.anisotropy = anisotropy;
        maps.roughness.anisotropy = anisotropy;

        material = new MeshPhysicalMaterial({
          map: maps.albedo,
          displacementMap: maps.height,
          displacementScale: 0.065,
          displacementBias: -0.032,
          normalMap: maps.normal,
          normalScale: new Vector2(0.85, 0.85),
          roughnessMap: maps.roughness,
          roughness: 0.98,
          metalness: 0,
          clearcoat: 0,
          reflectivity: 0,
          sheen: 0,
          color: '#ffffff',
        });

        moon = new Mesh(geometry, material);
        moon.rotation.set(0.04, Math.PI * 1.02, -0.02);
        scene.add(moon);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enablePan = false;
        controls.enableZoom = false;
        controls.enableDamping = true;
        controls.dampingFactor = 0.04;
        controls.minPolarAngle = Math.PI * 0.42;
        controls.maxPolarAngle = Math.PI * 0.58;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.12;
      })
      .catch(() => {
        container.dataset.renderError = 'true';
      });

    window.addEventListener('resize', handleResize);
    renderLoop();

    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
      if (controls) {
        controls.dispose();
      }
      geometry.dispose();
      if (material) {
        material.dispose();
      }
      if (maps) {
        maps.albedo.dispose();
        maps.height.dispose();
        maps.normal.dispose();
        maps.roughness.dispose();
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (lightRef.current) {
      lightRef.current.position.set(...lightVector);
    }
  }, [lightVector]);

  return (
    <div
      ref={containerRef}
      className="moon-canvas moon-canvas-photoreal"
      role="img"
      aria-label={t('label.moonScene')}
    >
      {typeof WebGLRenderingContext === 'undefined' ? (
        <div className="scene-fallback">{t('error.sceneFallback')}</div>
      ) : null}
    </div>
  );
}
