import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const MiniOrb3D = ({ size = 36, isThinking = false }) => {
  const mountRef = useRef(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 2.8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(size, size);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    currentMount.appendChild(renderer.domElement);

    const geo = new THREE.IcosahedronGeometry(0.9, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: isThinking ? 0xf59e0b : 0x06b6d4, // Amber if thinking, Cyan default
      wireframe: true,
      emissive: isThinking ? 0xd97706 : 0x0891b2,
      emissiveIntensity: 0.8,
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    const pointLight = new THREE.PointLight(0xffffff, 2, 10);
    pointLight.position.set(2, 2, 2);
    scene.add(pointLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const speed = isThinking ? 0.08 : 0.02;
      mesh.rotation.x += speed;
      mesh.rotation.y += speed * 1.3;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [size, isThinking]);

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size }}
      className="inline-flex items-center justify-center flex-shrink-0 drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]"
    />
  );
};

export default MiniOrb3D;
