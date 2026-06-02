import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function ExplodingChristmasTree() {
  const [isBlurred, setIsBlurred] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const treeGroupRef = useRef<THREE.Group | null>(null);
  const particlesRef = useRef<THREE.Points[]>([]);
  const explosionParticlesRef = useRef<THREE.Points | null>(null);
  const animationIdRef = useRef(0);
  const timeRef = useRef(0);
  const phaseRef = useRef<'show' | 'explode' | 'dissipate' | 'background' | 'return'>('show');
  const phaseStartTimeRef = useRef(0);

  const blurTriggeredRef = useRef(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // ✨ 稍微拉远相机一点点，以容纳更大的树，或者调整 Y 轴确保居中
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 1.0, 5.5); 
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0x404040, 2.5);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xffd700, 2, 50);
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xff69b4, 1.5, 50);
    pointLight2.position.set(-5, 3, 3);
    scene.add(pointLight2);

    const treeGroup = new THREE.Group();
    treeGroupRef.current = treeGroup;

    const treeGeometry = new THREE.BufferGeometry();
    const treeCount = 10000; // ✨ 增加一点粒子数量，让大树不至于显得稀疏
    const treePositions = new Float32Array(treeCount * 3);
    const treeOrigPositions = new Float32Array(treeCount * 3);
    const treeColors = new Float32Array(treeCount * 3);
    const treeVelocities = new Float32Array(treeCount * 3);

    for (let i = 0; i < treeCount; i++) {
      const heightVal = Math.random();
      const taper = 1 - heightVal;
      // ✨ 放大半径参数：从 1.5 放大到 2.2
      const radius = taper * 2.2 * (0.3 + 0.7 * Math.pow(1 - (heightVal * 8) % 1, 0.8));
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      // ✨ 放大高度参数：从 3.5 放大到 5.0，并往下挪一点保持居中
      const y = heightVal * 5.0 - 1.5;
      const z = radius * Math.sin(phi) * Math.sin(theta);

      treePositions[i * 3] = x;
      treePositions[i * 3 + 1] = y;
      treePositions[i * 3 + 2] = z;
      treeOrigPositions[i * 3] = x;
      treeOrigPositions[i * 3 + 1] = y;
      treeOrigPositions[i * 3 + 2] = z;

      const colorType = Math.random();
      let r, g, b;
      if (colorType < 0.6) {
        r = 0.1 + Math.random() * 0.15;
        g = 0.4 + Math.random() * 0.2;
        b = 0.1 + Math.random() * 0.1;
      } else if (colorType < 0.85) {
        r = 1;
        g = 0.84 + Math.random() * 0.16;
        b = 0;
      } else {
        r = 0.8 + Math.random() * 0.2;
        g = 0.1 + Math.random() * 0.1;
        b = 0.1 + Math.random() * 0.1;
      }

      treeColors[i * 3] = r;
      treeColors[i * 3 + 1] = g;
      treeColors[i * 3 + 2] = b;

      const explodeDir = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        Math.random() * 1.5 + 0.5,
        (Math.random() - 0.5) * 2
      ).normalize();
      treeVelocities[i * 3] = explodeDir.x * (3 + Math.random() * 4); // ✨ 稍微加快一点爆炸初速度
      treeVelocities[i * 3 + 1] = explodeDir.y * (2 + Math.random() * 3);
      treeVelocities[i * 3 + 2] = explodeDir.z * (3 + Math.random() * 4);
    }

    treeGeometry.setAttribute('position', new THREE.BufferAttribute(treePositions, 3));
    treeGeometry.setAttribute('color', new THREE.BufferAttribute(treeColors, 3));

    const treeMaterial = new THREE.PointsMaterial({
      size: 0.07, // ✨ 稍微加大单颗粒子
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const treeParticles = new THREE.Points(treeGeometry, treeMaterial);
    treeParticles.userData.velocities = treeVelocities;
    treeParticles.userData.origPositions = treeOrigPositions;
    particlesRef.current.push(treeParticles);
    treeGroup.add(treeParticles);

    // ✨ 放大树干
    const trunkGeometry = new THREE.CylinderGeometry(0.25, 0.35, 1.5, 12);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x4A3728 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = -2.25;
    trunk.userData.isTrunk = true;
    treeGroup.add(trunk);

    const decorations = new THREE.Group();
    const decorColors = [0xff69b4, 0x00bfff, 0xffd700, 0x00ff7f];
    for (let i = 0; i < 25; i++) { // ✨ 增加几颗装饰球
      const sphereGeo = new THREE.SphereGeometry(0.12, 16, 16); // ✨ 放大装饰球
      const sphereMat = new THREE.MeshStandardMaterial({
        color: decorColors[Math.floor(Math.random() * decorColors.length)],
        metalness: 0.6,
        roughness: 0.2,
      });
      const sphere = new THREE.Mesh(sphereGeo, sphereMat);

      // ✨ 根据新的树高调整装饰球的分布
      const h = Math.random() * 4.0;
      const taper = 1 - h / 4.0;
      const theta = Math.random() * Math.PI * 2;
      const radius = taper * 1.8;
      sphere.position.set(radius * Math.cos(theta), h - 1.0, radius * Math.sin(theta));
      
      sphere.userData.homePosition = sphere.position.clone();
      sphere.userData.explodeVelocity = new THREE.Vector3(
        (Math.random() - 0.5) * 6,
        Math.random() * 4 + 1,
        (Math.random() - 0.5) * 6
      );
      decorations.add(sphere);
    }
    treeGroup.add(decorations);

    const explosionGeometry = new THREE.BufferGeometry();
    const explosionCount = 1000;
    const explosionPositions = new Float32Array(explosionCount * 3);
    const explosionColors = new Float32Array(explosionCount * 3);
    const explosionVelocities = new Float32Array(explosionCount * 3);

    for (let i = 0; i < explosionCount; i++) {
      explosionPositions[i * 3] = 0;
      explosionPositions[i * 3 + 1] = 1;
      explosionPositions[i * 3 + 2] = 0;

      const colorChoice = Math.random();
      if (colorChoice < 0.4) {
        explosionColors[i * 3] = 1;
        explosionColors[i * 3 + 1] = 0.84;
        explosionColors[i * 3 + 2] = 0;
      } else if (colorChoice < 0.7) {
        explosionColors[i * 3] = 1;
        explosionColors[i * 3 + 1] = 0.4;
        explosionColors[i * 3 + 2] = 0.6;
      } else {
        explosionColors[i * 3] = 0.3;
        explosionColors[i * 3 + 1] = 0.6;
        explosionColors[i * 3 + 2] = 0.3;
      }

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 4 + Math.random() * 6;
      explosionVelocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      explosionVelocities[i * 3 + 1] = Math.cos(phi) * speed;
      explosionVelocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }

    explosionGeometry.setAttribute('position', new THREE.BufferAttribute(explosionPositions, 3));
    explosionGeometry.setAttribute('color', new THREE.BufferAttribute(explosionColors, 3));

    const explosionMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const explosionParticles = new THREE.Points(explosionGeometry, explosionMaterial);
    explosionParticles.userData.velocities = explosionVelocities;
    explosionParticles.visible = false;
    explosionParticlesRef.current = explosionParticles;
    scene.add(explosionParticles);

    scene.add(treeGroup);

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      timeRef.current += 0.016;

      if (phaseRef.current === 'show') {
        treeGroup.rotation.y = timeRef.current * 0.6;

        if (timeRef.current - phaseStartTimeRef.current > 2.3) {
          phaseRef.current = 'explode';
          phaseStartTimeRef.current = timeRef.current;
          if (explosionParticlesRef.current) {
            explosionParticlesRef.current.visible = true;
            explosionParticlesRef.current.material.opacity = 1;
          }
        }
      } else if (phaseRef.current === 'explode') {
        const elapsed = timeRef.current - phaseStartTimeRef.current;

        if (elapsed < 2) {
          const progress = elapsed / 2;
          treeGroup.rotation.y = timeRef.current * 0.3;

          particlesRef.current.forEach(particleSystem => {
            const positions = particleSystem.geometry.attributes.position;
            const velocities = particleSystem.userData.velocities;
            const count = positions.count;

            for (let i = 0; i < count; i++) {
              const explodeProgress = Math.min(progress * 2, 1);
              const x = positions.getX(i) + velocities[i * 3] * explodeProgress * 0.05;
              const y = positions.getY(i) + velocities[i * 3 + 1] * explodeProgress * 0.05;
              const z = positions.getZ(i) + velocities[i * 3 + 2] * explodeProgress * 0.05;
              positions.setXYZ(i, x, y, z);
            }
            positions.needsUpdate = true;

            particleSystem.material.opacity = 1 - progress * 0.5;
          });

          treeGroup.children.forEach(child => {
            if (child.userData.isTrunk) {
              child.scale.y = 1 - progress * 0.8;
              child.position.y = -2.25 - progress * 0.5; // 根据新高度调整
            } else if (child instanceof THREE.Group && child.children.length > 0) {
              child.children.forEach((sphere: any) => {
                if (sphere.userData.explodeVelocity) {
                  sphere.position.add(sphere.userData.explodeVelocity.clone().multiplyScalar(progress * 0.05));
                  sphere.scale.setScalar(1 - progress * 0.6);
                }
              });
            }
          });

          if (explosionParticlesRef.current) {
            const positions = explosionParticlesRef.current.geometry.attributes.position;
            const velocities = explosionParticlesRef.current.userData.velocities;
            const count = positions.count;

            for (let i = 0; i < count; i++) {
              const x = positions.getX(i) + velocities[i * 3] * 0.08;
              const y = positions.getY(i) + velocities[i * 3 + 1] * 0.08;
              const z = positions.getZ(i) + velocities[i * 3 + 2] * 0.08;
              positions.setXYZ(i, x, y, z);
            }
            positions.needsUpdate = true;
          }
        } else {
          phaseRef.current = 'dissipate';
          phaseStartTimeRef.current = timeRef.current;
        }
      } else if (phaseRef.current === 'dissipate') {
        const elapsed = timeRef.current - phaseStartTimeRef.current;
        const fadeProgress = Math.min(elapsed / 1, 1);

        particlesRef.current.forEach(particleSystem => {
          particleSystem.material.opacity = 0.3 + (1 - fadeProgress) * 0.7;
        });

        treeGroup.rotation.y = timeRef.current * 0.1;

        if (explosionParticlesRef.current) {
          explosionParticlesRef.current.material.opacity = 1 - fadeProgress;
          const positions = explosionParticlesRef.current.geometry.attributes.position;
          const velocities = explosionParticlesRef.current.userData.velocities;
          const count = positions.count;

          for (let i = 0; i < count; i++) {
            const x = positions.getX(i) + velocities[i * 3] * 0.04;
            const y = positions.getY(i) + velocities[i * 3 + 1] * 0.04 - 0.03;
            const z = positions.getZ(i) + velocities[i * 3 + 2] * 0.04;
            positions.setXYZ(i, x, y, z);
          }
          positions.needsUpdate = true;
        }

        if (fadeProgress >= 1) {
          if (explosionParticlesRef.current) {
            explosionParticlesRef.current.material.opacity = 0;
            explosionParticlesRef.current.visible = false;
          }
          phaseRef.current = 'return';
          phaseStartTimeRef.current = timeRef.current;
          
          if (!blurTriggeredRef.current) {
            setIsBlurred(true);
            blurTriggeredRef.current = true;
          }
        }
      } else if (phaseRef.current === 'return') {
        const elapsed = timeRef.current - phaseStartTimeRef.current;
        
        // ✨ 将返回时间从 1.2 秒拉长到 2.5 秒，让粒子缓慢拼合
        const returnDuration = 2.5; 
        const returnProgress = Math.min(elapsed / returnDuration, 1);
        
        // 缓动函数，让返回的过程先快后慢，显得更自然
        const easeProgress = 1 - Math.pow(1 - returnProgress, 3);

        treeGroup.rotation.y = timeRef.current * 0.1;

        particlesRef.current.forEach(particleSystem => {
          const positions = particleSystem.geometry.attributes.position;
          const origPositions = particleSystem.userData.origPositions;
          const velocities = particleSystem.userData.velocities; // 在这里可以用作向外扩散的反向参考，但我们直接插值
          const count = positions.count;

          // 为了让 2.5 秒的动画更平滑，我们每次根据 easeProgress 计算当前应该在的位置，而不是累加
          for (let i = 0; i < count; i++) {
            // 假设爆炸结束时的最远位置大概是 origPosition + explodeVelocity * a_factor
            // 但因为我们在 explode 阶段是累加位置，这里我们简单的做一个原路返回插值
            
            // 为了完全掌控，我们需要一个 "爆炸最大范围位置"。
            // 之前你的代码里没有存这个变量。既然直接用当前位置做插值会有累加误差，
            // 我们可以利用 velocity 逆推一个大致的最远距离。
            
            // 更稳妥的做法是：计算爆炸后停留的位置与原位置的距离，按 easeProgress 缩减。
            // 你的原代码：
            // const x = currX + (origX - currX) * easeProgress * 0.2; 
            // 这种写法在较长时间的帧循环中会有不可控的加速度。

            // ✨ 改进的算法：利用差值直接逼近，配合拉长的时间，让粒子如同星光般缓缓归位
            const currX = positions.getX(i);
            const currY = positions.getY(i);
            const currZ = positions.getZ(i);
            const origX = origPositions[i * 3];
            const origY = origPositions[i * 3 + 1];
            const origZ = origPositions[i * 3 + 2];

            // 每次拉近一点点距离 (0.05 越小，动画越慢越柔和)
            const speedFactor = 0.03; 
            const x = currX + (origX - currX) * speedFactor;
            const y = currY + (origY - currY) * speedFactor;
            const z = currZ + (origZ - currZ) * speedFactor;
            
            positions.setXYZ(i, x, y, z);
          }
          positions.needsUpdate = true;

          // 透明度平滑过渡
          particleSystem.material.opacity = 0.30 - (returnProgress * 0.02);
        });

        if (returnProgress >= 1) {
          phaseRef.current = 'background';
        }
      } else if (phaseRef.current === 'background') {
        treeGroup.rotation.y = timeRef.current * 0.1;
        particlesRef.current.forEach(p => {
          p.material.opacity = 0.28;
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationIdRef.current);
      if (renderer && container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer?.dispose();
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <div
        ref={containerRef}
        className="absolute inset-0 transition-all duration-1000 ease-out"
        style={{ 
          background: 'radial-gradient(ellipse at center, #0a0a1a 0%, #000005 100%)',
          filter: isBlurred ? 'blur(3px)' : 'blur(0px)',
        }}
      />
    </div>
  );
}