import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Three.js 3D Interactive Hing / Asafoetida Compounding Sphere
 * Renders an organic, rotating artisan spice sphere with ambient gold/crimson lighting.
 */
export default function InteractiveSpiceGlobe({ className = "w-full h-full min-h-[320px]" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 350;
    const height = container.clientHeight || 350;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Group to hold globe and orbiting rings
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Main Sphere with subtle bump/deform simulation
    const sphereGeom = new THREE.DodecahedronGeometry(2.1, 3);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0xC8922A,
      roughness: 0.45,
      metalness: 0.35,
      flatShading: true,
      transparent: true,
      opacity: 0.95
    });
    const sphere = new THREE.Mesh(sphereGeom, sphereMat);
    globeGroup.add(sphere);

    // Golden Halo Ring 1
    const ringGeom = new THREE.TorusGeometry(2.7, 0.035, 16, 100);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xE6B747,
      metalness: 0.9,
      roughness: 0.2,
      emissive: 0x8D1B1C,
      emissiveIntensity: 0.2
    });
    const ring1 = new THREE.Mesh(ringGeom, ringMat);
    ring1.rotation.x = Math.PI / 3;
    globeGroup.add(ring1);

    // Ring 2
    const ring2 = new THREE.Mesh(ringGeom, ringMat);
    ring2.rotation.y = Math.PI / 4;
    ring2.rotation.x = -Math.PI / 4;
    globeGroup.add(ring2);

    // Floating micro-nodes around the globe
    const microNodeGeom = new THREE.SphereGeometry(0.08, 8, 8);
    const microNodeMat = new THREE.MeshBasicMaterial({ color: 0x8D1B1C });
    for (let i = 0; i < 8; i++) {
      const node = new THREE.Mesh(microNodeGeom, microNodeMat);
      const angle = (i / 8) * Math.PI * 2;
      node.position.set(Math.cos(angle) * 2.7, Math.sin(angle) * 2.7, 0);
      ring1.add(node);
    }

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfff6ea, 1.2);
    scene.add(ambientLight);

    const goldLight = new THREE.PointLight(0xE6B747, 2, 20);
    goldLight.position.set(4, 5, 4);
    scene.add(goldLight);

    const maroonLight = new THREE.PointLight(0x8D1B1C, 2.5, 20);
    maroonLight.position.set(-4, -4, 3);
    scene.add(maroonLight);

    // Animation loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      sphere.rotation.y = t * 0.25;
      sphere.rotation.x = Math.sin(t * 0.2) * 0.15;

      ring1.rotation.z = t * 0.35;
      ring2.rotation.z = -t * 0.3;

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      sphereGeom.dispose();
      sphereMat.dispose();
      ringGeom.dispose();
      ringMat.dispose();
      microNodeGeom.dispose();
      microNodeMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className={className} />;
}
