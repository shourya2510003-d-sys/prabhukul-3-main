import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Three.js 3D Floating Spice & Resin Crystals Canvas
 * Creates a lightweight, GPU-accelerated atmospheric background with golden sparkles & resin crystal geometry.
 */
export default function FloatingSpiceCanvas({ className = "absolute inset-0 pointer-events-none" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 400;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 25;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // 1. Golden Resin Crystal Polyhedra
    const crystals = [];
    const crystalGeom = new THREE.IcosahedronGeometry(0.8, 0);
    const materialGold = new THREE.MeshStandardMaterial({
      color: 0xE6B747,
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 0.75,
      wireframe: false,
    });
    const materialCrimson = new THREE.MeshStandardMaterial({
      color: 0x8D1B1C,
      metalness: 0.7,
      roughness: 0.3,
      transparent: true,
      opacity: 0.65,
    });

    for (let i = 0; i < 18; i++) {
      const isGold = i % 2 === 0;
      const mesh = new THREE.Mesh(crystalGeom, isGold ? materialGold : materialCrimson);
      mesh.position.set(
        (Math.random() - 0.5) * 35,
        (Math.random() - 0.5) * 20,
        (Math.random() - 0.5) * 15
      );
      const scale = 0.4 + Math.random() * 0.7;
      mesh.scale.set(scale, scale, scale);
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      mesh.userData = {
        rotX: (Math.random() - 0.5) * 0.015,
        rotY: (Math.random() - 0.5) * 0.015,
        floatSpeed: 0.005 + Math.random() * 0.01,
        floatOffset: Math.random() * Math.PI * 2,
        initialY: mesh.position.y
      };
      scene.add(mesh);
      crystals.push(mesh);
    }

    // 2. Star dust / Golden particle field
    const particlesCount = 90;
    const posArray = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 45;
      posArray[i + 1] = (Math.random() - 0.5) * 25;
      posArray[i + 2] = (Math.random() - 0.5) * 20;
    }
    const particlesGeom = new THREE.BufferGeometry();
    particlesGeom.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({
      size: 0.18,
      color: 0xD4A64A,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending
    });
    const particleMesh = new THREE.Points(particlesGeom, particlesMat);
    scene.add(particleMesh);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xfff5e6, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xE6B747, 1.5);
    dirLight.position.set(10, 15, 10);
    scene.add(dirLight);

    const dirLight2 = new THREE.DirectionalLight(0x8D1B1C, 1);
    dirLight2.position.set(-10, -10, 5);
    scene.add(dirLight2);

    // Animation Loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate and float crystals
      crystals.forEach(c => {
        c.rotation.x += c.userData.rotX;
        c.rotation.y += c.userData.rotY;
        c.position.y = c.userData.initialY + Math.sin(elapsedTime * 0.8 + c.userData.floatOffset) * 0.6;
      });

      // Slowly rotate particle field
      particleMesh.rotation.y = elapsedTime * 0.02;
      particleMesh.rotation.x = Math.sin(elapsedTime * 0.015) * 0.05;

      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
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
      // Dispose resources
      crystalGeom.dispose();
      materialGold.dispose();
      materialCrimson.dispose();
      particlesGeom.dispose();
      particlesMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className={className} style={{ zIndex: 0 }} />;
}
