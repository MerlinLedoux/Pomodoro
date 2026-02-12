import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import type { PomodoroPhase } from '../types/pomodoro.types';

interface ThreeSceneProps {
  progress: number;
  phase: PomodoroPhase;
}

/** Couleurs par phase */
const PHASE_HUE: Record<PomodoroPhase, number> = {
  IDLE: 0.0,   // rouge doux
  WORK: 0.98,  // rose
  BREAK: 0.38, // vert
};

/**
 * Scène Three.js affichant un torus (anneau) dont la complétude
 * reflète la progression du timer. L'anneau se « remplit » de 0 à 2π.
 */
export default function ThreeScene({ progress, phase }: ThreeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ progress, phase });

  // Garder les valeurs à jour sans recréer la scène
  useEffect(() => {
    stateRef.current = { progress, phase };
  }, [progress, phase]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // ── Setup ────────────────────────────
    const width = container.clientWidth;
    const height = container.clientHeight;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.z = 5;

    // Lumières
    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const pointLight = new THREE.PointLight(0xffffff, 1.2);
    pointLight.position.set(3, 3, 5);
    scene.add(pointLight);

    // ── Anneau de fond (track gris) ──────
    const trackGeometry = new THREE.TorusGeometry(1.5, 0.15, 32, 128);
    const trackMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,
      transparent: true,
      opacity: 0.4,
    });
    const track = new THREE.Mesh(trackGeometry, trackMaterial);
    scene.add(track);

    // ── Anneau de progression ────────────
    // On recrée la géométrie chaque frame pour montrer l'arc partiel.
    let progressMesh: THREE.Mesh | null = null;
    const progressMaterial = new THREE.MeshStandardMaterial({
      emissive: new THREE.Color(),
      emissiveIntensity: 0.6,
    });

    // ── Particules de fond ───────────────
    const particleCount = 200;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5 - 2;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.02,
      color: 0x888888,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ── Animation loop ───────────────────
    let frameId: number;

    const animate = () => {
      frameId = requestAnimationFrame(animate);

      const { progress: p, phase: ph } = stateRef.current;

      // Rotation douce de l'anneau track
      track.rotation.z = -Math.PI / 2;
      particles.rotation.y += 0.0005;

      // Mettre à jour l'arc de progression
      if (progressMesh) {
        scene.remove(progressMesh);
        progressMesh.geometry.dispose();
      }

      const arc = Math.max(p, 0.001) * Math.PI * 2;
      const progressGeo = new THREE.TorusGeometry(1.5, 0.18, 32, 128, arc);
      progressMesh = new THREE.Mesh(progressGeo, progressMaterial);
      progressMesh.rotation.z = -Math.PI / 2;
      scene.add(progressMesh);

      // Couleur dynamique
      const hue = PHASE_HUE[ph];
      const color = new THREE.Color().setHSL(hue, 0.8, 0.55);
      progressMaterial.color.copy(color);
      progressMaterial.emissive.copy(color);

      renderer.render(scene, camera);
    };

    animate();

    // ── Resize ───────────────────────────
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ── Cleanup ──────────────────────────
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      trackGeometry.dispose();
      trackMaterial.dispose();
      progressMaterial.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      if (progressMesh) progressMesh.geometry.dispose();
      container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-72 w-72 sm:h-80 sm:w-80"
      aria-hidden="true"
    />
  );
}
