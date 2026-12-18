import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function createSidePanelTexture(variant: 'side' | 'cap'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = variant === 'side' ? 1024 : 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#F7F9FC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle cardstock perimeter crease
    ctx.strokeStyle = '#DCE5EF';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    if (variant === 'side') {
      // Subtle teal accent stripe near bottom
      ctx.fillStyle = '#0FB5A3';
      ctx.fillRect(48, 860, canvas.width - 96, 8);

      // Vertical architectural branding on side face
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height * 0.48);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#162768';
      ctx.font = '700 68px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('MDI', -90, 18);
      ctx.font = '400 56px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#475C78';
      ctx.fillText('PLUS', 78, 16);
      ctx.restore();

      ctx.fillStyle = '#475C78';
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Integrated pMDI Spacer', canvas.width / 2, 920);
    } else {
      // Top/bottom carton fold crease line
      ctx.strokeStyle = '#CBD7E4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(24, canvas.height * 0.28);
      ctx.lineTo(canvas.width - 24, canvas.height * 0.28);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createFrontFallbackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer circle swirl
    ctx.strokeStyle = '#162768';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 360, 145, 0, Math.PI * 2);
    ctx.stroke();

    // Teal medical plus
    ctx.fillStyle = '#0FB5A3';
    ctx.beginPath();
    ctx.roundRect(228, 280, 56, 160, 22);
    ctx.roundRect(176, 332, 160, 56, 22);
    ctx.fill();

    // Vertical MDI PLUS text
    ctx.save();
    ctx.translate(256, 860);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#162768';
    ctx.font = '700 112px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MDI', -135, 34);
    ctx.font = '400 84px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#475C78';
    ctx.fillText('PLUS', 120, 30);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 120);
    grad.addColorStop(0, 'rgba(15, 36, 51, 0.24)');
    grad.addColorStop(0.55, 'rgba(15, 36, 51, 0.08)');
    grad.addColorStop(1, 'rgba(15, 36, 51, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function WhatAreSpacersSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const isInViewRef = useRef(true);
  const dragVelocityRef = useRef(0);

  // Track whether the section is visible in viewport for active turntable speed
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          isInViewRef.current = entries[0].isIntersecting;
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Three.js WebGL 3D Carton Canvas setup
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0.35, 6.2);
    camera.lookAt(0, 0, 0);
    renderer.setSize(width, height, false);

    // Studio environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm Key + Cool Hemisphere + Rim lighting
    const hemiLight = new THREE.HemisphereLight(0xeef6fc, 0xd8e6f2, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.65);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd7f0fa, 0.9);
    rimLight.position.set(-4.5, 2.5, -4);
    scene.add(rimLight);

    // Composite 3D MDI Plus Carton Group
    const cartonGroup = new THREE.Group();
    scene.add(cartonGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const frontFallbackTex = createFrontFallbackTexture();
    frontFallbackTex.anisotropy = maxAniso;

    const sideTex = createSidePanelTexture('side');
    sideTex.anisotropy = maxAniso;
    const capTex = createSidePanelTexture('cap');
    capTex.anisotropy = maxAniso;

    const frontMat = new THREE.MeshStandardMaterial({
      map: frontFallbackTex,
      roughness: 0.55,
      metalness: 0.03,
    });
    const sideMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      roughness: 0.68,
      metalness: 0.02,
    });
    const capMat = new THREE.MeshStandardMaterial({
      map: capTex,
      roughness: 0.72,
      metalness: 0.02,
    });

    // Load user's attached MDI PLUS carton image onto front & back faces
    const textureLoader = new THREE.TextureLoader();
    let loadedBoxTexture: THREE.Texture | null = null;
    textureLoader.load(
      '/assets/aistudio/image_c6457b5d.png',
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        loadedBoxTexture = tex;
        frontMat.map = tex;
        frontMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Fallback texture already active on frontMat
      },
    );

    // 1. Primary Carton Body (proportioned to the tall rectangular pMDI box)
    const bodyGeo = new THREE.BoxGeometry(1.18, 3.15, 0.92);
    const bodyMesh = new THREE.Mesh(bodyGeo, [
      sideMat,
      sideMat,
      capMat,
      capMat,
      frontMat,
      frontMat,
    ]);
    bodyMesh.castShadow = !isSoftwareGl;
    cartonGroup.add(bodyMesh);

    // 2. Top Carton Fold Flap Lip
    const topFlapGeo = new THREE.BoxGeometry(1.19, 0.045, 0.93);
    const flapMat = new THREE.MeshStandardMaterial({
      color: 0xf4f7fb,
      roughness: 0.74,
      metalness: 0.02,
    });
    const topFlapMesh = new THREE.Mesh(topFlapGeo, flapMat);
    topFlapMesh.position.y = 1.575;
    cartonGroup.add(topFlapMesh);

    // 3. Top Inhaler Port Aperture Rim & Recessed Dark Well
    const portRimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.03, 36);
    const portRimMat = new THREE.MeshStandardMaterial({
      color: 0xd9e3ee,
      roughness: 0.5,
      metalness: 0.05,
    });
    const portRimMesh = new THREE.Mesh(portRimGeo, portRimMat);
    portRimMesh.position.set(0, 1.595, -0.04);
    cartonGroup.add(portRimMesh);

    const portWellGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.035, 36);
    const portWellMat = new THREE.MeshStandardMaterial({
      color: 0x162538,
      roughness: 0.85,
      metalness: 0.05,
    });
    const portWellMesh = new THREE.Mesh(portWellGeo, portWellMat);
    portWellMesh.position.set(0, 1.598, -0.04);
    cartonGroup.add(portWellMesh);

    // 4. Bottom Tuck Seam Rim
    const bottomRimGeo = new THREE.BoxGeometry(1.19, 0.035, 0.93);
    const bottomRimMesh = new THREE.Mesh(bottomRimGeo, flapMat);
    bottomRimMesh.position.y = -1.575;
    cartonGroup.add(bottomRimMesh);

    // 5. Soft Grounding Contact Shadow beneath rotating carton
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.86;
    scene.add(shadowPlane);

    // Pointer drag spin support
    let isDragging = false;
    let prevPointerX = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevPointerX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointerX;
      prevPointerX = e.clientX;
      dragVelocityRef.current += dx * 0.012;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // WebGL context safety
    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    // Resize observer for crisp responsiveness
    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    // Animation loop with software WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let baseAngle = 0.25;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      if (contextLost) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Continuous round-and-round turntable rotation when viewing section
      const spinSpeed = reduced ? 0 : isInViewRef.current ? 0.95 : 0.35;
      baseAngle += delta * spinSpeed + dragVelocityRef.current;
      dragVelocityRef.current *= Math.exp(-6 * delta);

      cartonGroup.rotation.y = baseAngle;
      cartonGroup.rotation.x = reduced ? 0.08 : 0.08 + Math.sin(elapsed * 0.9) * 0.05;
      cartonGroup.position.y = reduced ? 0 : Math.sin(elapsed * 1.2) * 0.045;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      bodyGeo.dispose();
      topFlapGeo.dispose();
      portRimGeo.dispose();
      portWellGeo.dispose();
      bottomRimGeo.dispose();
      shadowGeo.dispose();

      frontMat.dispose();
      sideMat.dispose();
      capMat.dispose();
      flapMat.dispose();
      portRimMat.dispose();
      portWellMat.dispose();
      shadowMat.dispose();

      frontFallbackTex.dispose();
      sideTex.dispose();
      capTex.dispose();
      shadowTex.dispose();
      loadedBoxTexture?.dispose();
      envTarget.dispose();

      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <section
      id="what-are-spacers"
      ref={sectionRef}
      aria-labelledby="what-are-spacers-heading"
      className="scroll-mt-16 bg-white py-16 lg:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* LEFT: Interactive 3D Rotating Carton Canvas */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto h-[340px] w-full max-w-[420px] sm:h-[420px] lg:h-[460px]">
              <div
                ref={canvasMountRef}
                className="h-full w-full cursor-grab active:cursor-grabbing"
                aria-label="Interactive 3D rotating MDI Plus spacer carton canvas"
              />
            </div>
           
          </div>

          {/* RIGHT: Full Heading and Paragraph always visible immediately */}
          <div className="lg:col-span-7">
            <h2
              id="what-are-spacers-heading"
              className="font-display text-4xl font-bold tracking-tight text-[#162768] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]"
            >
              What are Spacers?
            </h2>

            <p className="mt-6 max-w-2xl text-base leading-[1.75] text-[#475C78] sm:text-lg">
              Spacers, also known as holding chambers or inhaler chambers, are add-on devices used with pressurised metered-dose inhalers (pMDIs) to enhance medication delivery and coordination during inhalation. These devices, commonly made of plastic, act as an intermediate chamber that holds the medication released from the pMDI, allowing patients to inhale at their own pace and facilitating more of the drug reaching the lungs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
