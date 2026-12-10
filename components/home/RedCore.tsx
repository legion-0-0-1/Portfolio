'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import styles from './RedCore.module.css';

export default function RedCore() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isVisible = useRef(true);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    let width = container.clientWidth;
    let height = container.clientHeight;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    // Far enough back that the outer rings (r≈2.9) and particle shell never clip at the canvas edge
    const BASE_Z = 9.4;
    camera.position.z = BASE_Z;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 2. Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x020202);
    
    const redPlane = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: 0xff2d2d }));
    redPlane.position.set(5, 0, 0);
    redPlane.lookAt(0, 0, 0);
    envScene.add(redPlane);

    const whitePlane = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: 0xf0f0f0 }));
    whitePlane.position.set(-4, 4, 3);
    whitePlane.lookAt(0, 0, 0);
    envScene.add(whitePlane);

    const darkPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ color: 0x0a0a0a }));
    darkPlane.position.set(0, -6, 0);
    darkPlane.rotation.x = Math.PI / 2;
    envScene.add(darkPlane);

    const envMap = pmremGenerator.fromScene(envScene, 0.04).texture;

    // 3. Lights
    const ambientLight = new THREE.AmbientLight(0x220505, 1.6);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight1.position.set(3, 4, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xff2d2d, 2.6);
    dirLight2.position.set(-4, -2, -3);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xff2d2d, 12, 14);
    scene.add(pointLight);

    // 4. Core Mesh
    const coreGeo = new THREE.IcosahedronGeometry(0.95, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x1a0505, metalness: 1, roughness: 0.18, envMap,
      emissive: 0xff2d2d, emissiveIntensity: 0.06
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    // 5. Inner Glow
    const innerGeo = new THREE.SphereGeometry(0.55, 32, 32);
    const innerMat = new THREE.MeshBasicMaterial({ color: 0xff2d2d, transparent: true, opacity: 0.85 });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);

    // 6. Rings
    const ringMat1 = new THREE.MeshStandardMaterial({ color: 0xff2d2d, metalness: 1, roughness: 0.2, emissive: 0xff2d2d, emissiveIntensity: 0.7, envMap });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.018, 16, 128), ringMat1);
    ring1.rotation.x = Math.PI / 2;
    scene.add(ring1);

    const ringMat2 = new THREE.MeshStandardMaterial({ color: 0xdddddd, metalness: 1, roughness: 0.2, envMap });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.012, 16, 128), ringMat2);
    ring2.rotation.x = Math.PI / 2 + 0.35;
    ring2.rotation.y = 0.6;
    scene.add(ring2);

    const ringMat3 = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 1, roughness: 0.2, emissive: 0xdc2626, emissiveIntensity: 0.35, envMap });
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.008, 16, 128), ringMat3);
    ring3.rotation.x = Math.PI / 2 + 0.7;
    ring3.rotation.y = 1.2;
    scene.add(ring3);

    // 7. Outer Rim
    const rimGeo = new THREE.TorusGeometry(2.9, 0.004, 8, 200);
    const rimMat = new THREE.MeshBasicMaterial({ color: 0xff2d2d, transparent: true, opacity: 0.35 });
    const outerRim = new THREE.Mesh(rimGeo, rimMat);
    outerRim.rotation.x = Math.PI / 2;
    scene.add(outerRim);

    // 8. Particles
    const particlesGeo = new THREE.BufferGeometry();
    const particlesCount = 100;
    const posArray = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      // Random position on a shell between r=2.8 and r=4.0
      const r = 2.8 + Math.random() * 1.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      posArray[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      posArray[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      posArray[i * 3 + 2] = r * Math.cos(phi);
    }
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const particlesMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.025, opacity: 0.5, transparent: true, sizeAttenuation: true });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // 9. Mouse & Scroll State
    let mouseX = 0, mouseY = 0;
    let cx = 0, cy = 0;
    let scrollP = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const handleScroll = () => {
      scrollP = window.scrollY / window.innerHeight;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    // 10. Pause Logic (Intersection Observer)
    const observer = new IntersectionObserver(([entry]) => {
      isVisible.current = entry.isIntersecting;
    }, { threshold: 0 });
    observer.observe(container);

    // 11. Animation Loop
    const timer = new THREE.Timer();
    let animationFrameId: number;

    const animate = (timestamp?: number) => {
      animationFrameId = requestAnimationFrame(animate);
      timer.update(timestamp);

      // Pause rendering if off-screen
      if (!isVisible.current) return;

      const t = timer.getElapsed();

      // Parallax easing
      cx += (mouseX - cx) * 0.05;
      cy += (mouseY - cy) * 0.05;

      // Core animations
      coreMesh.rotation.y = t * 0.15 + cx * 0.5 + scrollP * 2;
      coreMesh.rotation.x = cy * 0.5;
      innerMesh.scale.setScalar(1 + Math.sin(t * 1.5) * 0.06);
      pointLight.intensity = 12 + Math.sin(t * 2.2) * 3;

      // Rings
      ring1.rotation.x += 0.002;
      ring1.rotation.y += 0.001;
      ring2.rotation.y -= 0.0015;
      ring2.rotation.z += 0.0012;
      ring3.rotation.y += 0.0018;
      ring3.rotation.z -= 0.001;

      // Outer rim
      outerRim.scale.setScalar(1 + Math.sin(t * 1.2) * 0.03);
      outerRim.material.opacity = 0.3 + Math.sin(t * 1.2) * 0.12;

      // Particles
      particles.rotation.y = t * 0.03;
      particles.rotation.x = t * 0.015;

      // Camera scroll zoom
      camera.position.z = BASE_Z + Math.min(scrollP, 1.5) * 1.2;

      renderer.render(scene, camera);
    };
    animate();

    // 12. Resize Handler
    // Track the container itself (it changes size with the grid layout, not only on window resize)
    const handleResize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // 13. Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
      observer.disconnect();
      timer.dispose();

      // Dispose of Three.js objects (geometries, materials, env map) to free GPU memory
      const disposeTree = (root: THREE.Object3D) =>
        root.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat?.dispose();
        });
      disposeTree(scene);
      disposeTree(envScene);
      envMap.dispose();
      scene.clear();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className={styles.canvasContainer} />;
}