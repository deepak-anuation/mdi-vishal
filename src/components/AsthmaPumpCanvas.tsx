import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { drawRoundedRect } from '../utils/canvasHelpers';

interface AsthmaPumpCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  dockProgressRef: React.MutableRefObject<number>;
  activeIndex: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRoundedOvalShape(rx: number, rz: number): THREE.Shape {
  const shape = new THREE.Shape();
  const segments = 48;
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const x = Math.sign(cos) * Math.pow(Math.abs(cos), 0.78) * rx;
    const y = Math.sign(sin) * Math.pow(Math.abs(sin), 0.78) * rz;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  shape.moveTo(-hw + rad, -hh);
  shape.lineTo(hw - rad, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  shape.lineTo(hw, hh - rad);
  shape.quadraticCurveTo(hw, hh, hw - rad, hh);
  shape.lineTo(-hw + rad, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  shape.lineTo(-hw, -hh + rad);
  shape.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  shape.closePath();
  return shape;
}

function createRoundedRectHolePath(w: number, h: number, r: number): THREE.Path {
  const path = new THREE.Path();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  path.moveTo(-hw + rad, -hh);
  path.lineTo(hw - rad, -hh);
  path.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  path.lineTo(hw, hh - rad);
  path.quadraticCurveTo(hw, hh, hw - rad, hh);
  path.lineTo(-hw + rad, hh);
  path.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  path.lineTo(-hw, -hh + rad);
  path.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  path.closePath();
  return path;
}

function createCanisterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#d8dfe8');
  grad.addColorStop(0.25, '#eef2f6');
  grad.addColorStop(0.5, '#cbd4df');
  grad.addColorStop(0.75, '#e8edf3');
  grad.addColorStop(1, '#d8dfe8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y += 2) {
    const alpha = (Math.sin(y * 0.7) * 0.5 + 0.5) * 0.035;
    ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
    ctx.fillRect(0, y, canvas.width, 1);
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(0, 178, canvas.width, 2);
  ctx.fillRect(0, 290, canvas.width, 2);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MDI PLUS  ·  pMDI CANISTER', 256, 230);
  ctx.fillText('200 METERED DOSES', 768, 230);

  ctx.font = '500 15px "DM Sans", sans-serif';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.fillText('PRESSURIZED HFA ACTUATION  ·  PHARMACEUTICAL GRADE', 256, 260);
  ctx.fillText('ANTI-COUNTERFEIT SERIALIZED SEAL', 768, 260);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createActuatorEmblemTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#38aef0';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const y = 190 + i * 24;
    ctx.beginPath();
    ctx.moveTo(156, y);
    ctx.lineTo(356, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(12, 74, 110, 0.25)';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MDI +', 256, 148);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createMdiPlusCartonTexture(
  maxAnisotropy: number,
  flipped = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Clean pharmaceutical satin white paperboard surface
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle paperboard border seam & corner shading
  ctx.strokeStyle = '#dbe3ee';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  ctx.save();
  if (flipped) {
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(-1, 1);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
  }

  // Subtle inner label card relief
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  drawRoundedRect(ctx, 76, 62, 872, 388, 22);
  ctx.fill();
  ctx.stroke();

  // "MDI" bold deep indigo navy wordmark (matching photo reference)
  ctx.fillStyle = '#25296B';
  ctx.font = '800 170px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('MDI', 140, 266);

  // "PLUS" wide-tracked lighter submark
  ctx.fillStyle = '#333878';
  ctx.font = '400 84px "Plus Jakarta Sans", sans-serif';
  const letters = ['P', 'L', 'U', 'S'];
  const xPositions = [152, 232, 308, 392];
  letters.forEach((ch, idx) => {
    ctx.fillText(ch, xPositions[idx], 372);
  });

  // Circular orbital emblem + cyan rounded medical cross on the right
  const cx = 716;
  const cy = 256;
  const r = 132;

  // Swirling navy outer orbital rings
  ctx.strokeStyle = '#25296B';
  ctx.lineCap = 'round';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, r, -0.45, Math.PI * 0.88);
  ctx.stroke();

  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 6, Math.PI * 0.98, Math.PI * 1.92);
  ctx.stroke();

  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 22, 0.25, Math.PI * 1.25);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 20, Math.PI * 1.38, Math.PI * 2.15);
  ctx.stroke();

  // Bright cyan medical plus cross with navy outline
  const armW = 48;
  const armL = 144;
  ctx.fillStyle = '#29C5DC';
  ctx.strokeStyle = '#25296B';
  ctx.lineWidth = 7;

  ctx.beginPath();
  drawRoundedRect(ctx, cx - armW / 2, cy - armL / 2, armW, armL, 12);
  drawRoundedRect(ctx, cx - armL / 2, cy - armW / 2, armL, armW, 12);
  ctx.fill();

  // Clean outline around cross
  ctx.beginPath();
  drawRoundedRect(ctx, cx - armW / 2, cy - armL / 2, armW, armL, 12);
  ctx.stroke();
  ctx.beginPath();
  drawRoundedRect(ctx, cx - armL / 2, cy - armW / 2, armL, armW, 12);
  ctx.stroke();
  // Re-fill inner cross cleanly so stroke intersections stay seamless
  ctx.beginPath();
  drawRoundedRect(ctx, cx - armW / 2 + 3, cy - armL / 2 + 3, armW - 6, armL - 6, 10);
  drawRoundedRect(ctx, cx - armL / 2 + 3, cy - armW / 2 + 3, armL - 6, armW - 6, 10);
  ctx.fill();

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createKraftCardboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6c4f37';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 400; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(40, 24, 14, 0.14)' : 'rgba(210, 180, 140, 0.08)';
    ctx.fillRect(x, y, 16 + (i % 24), 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 14, 128, 128, 122);
  grad.addColorStop(0, 'rgba(11, 18, 32, 0.25)');
  grad.addColorStop(0.5, 'rgba(11, 18, 32, 0.09)');
  grad.addColorStop(1, 'rgba(11, 18, 32, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildAsthmaPumpGroup(maxAnisotropy: number) {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const canisterTexture = createCanisterTexture(maxAnisotropy);
  const actuatorEmblemTex = createActuatorEmblemTexture(maxAnisotropy);
  disposables.push(canisterTexture, actuatorEmblemTex);

  const bluePolymerMat = new THREE.MeshPhysicalMaterial({
    color: 0x3fb4f2,
    roughness: 0.3,
    metalness: 0.02,
    clearcoat: 0.32,
    clearcoatRoughness: 0.28,
  });

  const blueGripMat = new THREE.MeshStandardMaterial({
    map: actuatorEmblemTex,
    color: 0xffffff,
    roughness: 0.58,
    metalness: 0.0,
  });

  const blueRimMat = new THREE.MeshPhysicalMaterial({
    color: 0x329fdb,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.4,
    clearcoatRoughness: 0.2,
  });

  const cavityMat = new THREE.MeshStandardMaterial({
    color: 0x0f273c,
    roughness: 0.78,
    metalness: 0.05,
  });

  const nozzleMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.35,
    metalness: 0.05,
  });

  const aluminumCanisterMat = new THREE.MeshPhysicalMaterial({
    map: canisterTexture,
    color: 0xffffff,
    metalness: 0.92,
    roughness: 0.21,
    anisotropy: 0.8,
    clearcoat: 0.14,
    clearcoatRoughness: 0.25,
  });

  const crimpMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    metalness: 0.96,
    roughness: 0.15,
    anisotropy: 0.75,
  });

  disposables.push(
    bluePolymerMat,
    blueGripMat,
    blueRimMat,
    cavityMat,
    nozzleMat,
    aluminumCanisterMat,
    crimpMetalMat
  );

  // 1. Vertical Actuator Sleeve
  const sleeveShape = createRoundedOvalShape(0.45, 0.53);
  const sleeveGeo = new THREE.ExtrudeGeometry(sleeveShape, {
    depth: 1.9,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 5,
    curveSegments: 32,
  });
  sleeveGeo.rotateX(-Math.PI / 2);
  sleeveGeo.translate(0, -1.12, 0);
  sleeveGeo.computeVertexNormals();
  disposables.push(sleeveGeo);

  const sleeveMesh = new THREE.Mesh(sleeveGeo, bluePolymerMat);
  sleeveMesh.castShadow = true;
  sleeveMesh.receiveShadow = true;
  root.add(sleeveMesh);

  // 2. Rounded Heel Base Cap
  const baseCapGeo = new THREE.SphereGeometry(
    0.49,
    36,
    20,
    0,
    Math.PI * 2,
    Math.PI * 0.5,
    Math.PI * 0.5
  );
  baseCapGeo.scale(0.95, 0.52, 1.1);
  baseCapGeo.translate(0, -1.12, 0);
  disposables.push(baseCapGeo);
  const baseCapMesh = new THREE.Mesh(baseCapGeo, bluePolymerMat);
  baseCapMesh.castShadow = true;
  root.add(baseCapMesh);

  // 3. Top Actuator Collar Rim + Inner Cavity
  const collarRingShape = createRoundedOvalShape(0.485, 0.565);
  const collarHole = createRoundedOvalShape(0.39, 0.43);
  collarRingShape.holes.push(collarHole);
  const collarGeo = new THREE.ExtrudeGeometry(collarRingShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 4,
    curveSegments: 32,
  });
  collarGeo.rotateX(-Math.PI / 2);
  collarGeo.translate(0, 0.72, 0);
  disposables.push(collarGeo);
  const collarMesh = new THREE.Mesh(collarGeo, blueRimMat);
  collarMesh.castShadow = true;
  root.add(collarMesh);

  const innerWellGeo = new THREE.CylinderGeometry(0.41, 0.39, 0.18, 36, 1, true);
  innerWellGeo.translate(0, 0.76, 0);
  disposables.push(innerWellGeo);
  const innerWellMat = cavityMat.clone();
  innerWellMat.side = THREE.DoubleSide;
  disposables.push(innerWellMat);
  root.add(new THREE.Mesh(innerWellGeo, innerWellMat));

  // 4. Horizontal / Slightly Angled Mouthpiece Barrel (+Z) aligned for carton docking
  const mouthpieceShape = createRoundedOvalShape(0.38, 0.32);
  const mouthpieceHole = createRoundedOvalShape(0.295, 0.235);
  mouthpieceShape.holes.push(mouthpieceHole);

  const mouthpieceGeo = new THREE.ExtrudeGeometry(mouthpieceShape, {
    depth: 0.88,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.025,
    bevelSegments: 4,
    curveSegments: 32,
  });
  mouthpieceGeo.rotateX(0.05);
  mouthpieceGeo.translate(0, -0.82, 0.34);
  disposables.push(mouthpieceGeo);

  const mouthpieceMesh = new THREE.Mesh(mouthpieceGeo, bluePolymerMat);
  mouthpieceMesh.castShadow = true;
  mouthpieceMesh.receiveShadow = true;
  root.add(mouthpieceMesh);

  const boreShape = createRoundedOvalShape(0.3, 0.24);
  const boreGeo = new THREE.ExtrudeGeometry(boreShape, {
    depth: 0.72,
    bevelEnabled: false,
    curveSegments: 24,
  });
  boreGeo.rotateX(0.05);
  boreGeo.translate(0, -0.82, 0.28);
  disposables.push(boreGeo);
  const boreMat = cavityMat.clone();
  boreMat.side = THREE.BackSide;
  disposables.push(boreMat);
  root.add(new THREE.Mesh(boreGeo, boreMat));

  const tipLipShape = createRoundedOvalShape(0.395, 0.335);
  const tipLipHole = createRoundedOvalShape(0.295, 0.235);
  tipLipShape.holes.push(tipLipHole);
  const tipLipGeo = new THREE.ExtrudeGeometry(tipLipShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 32,
  });
  tipLipGeo.rotateX(0.05);
  tipLipGeo.translate(0, -0.86, 1.13);
  disposables.push(tipLipGeo);
  const tipLipMesh = new THREE.Mesh(tipLipGeo, blueRimMat);
  tipLipMesh.castShadow = true;
  root.add(tipLipMesh);

  // 5. Internal Nozzle Block & Micro-Orifice
  const nozzleSeatGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.34, 24);
  nozzleSeatGeo.translate(0, -0.84, 0.42);
  disposables.push(nozzleSeatGeo);
  root.add(new THREE.Mesh(nozzleSeatGeo, nozzleMat));

  const orificeGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.05, 16);
  orificeGeo.rotateX(Math.PI / 2 + 0.05);
  orificeGeo.translate(0, -0.82, 0.53);
  disposables.push(orificeGeo);
  root.add(new THREE.Mesh(orificeGeo, cavityMat));

  // 6. Side Grip Panels & Rear Ergonomic Spine
  const sidePadGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.06, 24);
  sidePadGeo.rotateZ(Math.PI / 2);
  sidePadGeo.scale(1, 1.75, 0.72);
  disposables.push(sidePadGeo);

  const leftPad = new THREE.Mesh(sidePadGeo, blueGripMat);
  leftPad.position.set(-0.445, -0.05, -0.04);
  root.add(leftPad);

  const rightPad = new THREE.Mesh(sidePadGeo, blueGripMat);
  rightPad.position.set(0.445, -0.05, -0.04);
  root.add(rightPad);

  const rearSpineGeo = new THREE.CapsuleGeometry(0.075, 1.25, 6, 16);
  disposables.push(rearSpineGeo);
  const rearSpine = new THREE.Mesh(rearSpineGeo, blueRimMat);
  rearSpine.position.set(0, -0.15, -0.52);
  rearSpine.scale.set(1.2, 1, 0.65);
  root.add(rearSpine);

  // 7. Pressurized Brushed-Aluminum Canister
  const canisterPoints = [
    new THREE.Vector2(0.01, 0.55),
    new THREE.Vector2(0.365, 0.55),
    new THREE.Vector2(0.375, 0.62),
    new THREE.Vector2(0.375, 1.66),
    new THREE.Vector2(0.345, 1.74),
    new THREE.Vector2(0.315, 1.8),
    new THREE.Vector2(0.36, 1.85),
    new THREE.Vector2(0.355, 1.94),
    new THREE.Vector2(0.31, 1.96),
    new THREE.Vector2(0.18, 1.93),
    new THREE.Vector2(0.0, 1.92),
  ];
  const canisterGeo = new THREE.LatheGeometry(canisterPoints, 56);
  canisterGeo.computeVertexNormals();
  disposables.push(canisterGeo);

  const canisterMesh = new THREE.Mesh(canisterGeo, aluminumCanisterMat);
  canisterMesh.castShadow = true;
  canisterMesh.receiveShadow = true;
  root.add(canisterMesh);

  // 8. Top Canister Crimp Ring
  const topRingGeo = new THREE.TorusGeometry(0.335, 0.016, 14, 48);
  topRingGeo.rotateX(Math.PI / 2);
  topRingGeo.translate(0, 1.945, 0);
  disposables.push(topRingGeo);
  root.add(new THREE.Mesh(topRingGeo, crimpMetalMat));

  return { root, disposables };
}

function buildMdiCartonGroup(maxAnisotropy: number) {
  const boxRoot = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const transparentMaterials: THREE.Material[] = [];

  const brandTex = createMdiPlusCartonTexture(maxAnisotropy, false);
  const brandTexFlipped = createMdiPlusCartonTexture(maxAnisotropy, true);
  const kraftTex = createKraftCardboardTexture(maxAnisotropy);
  disposables.push(brandTex, brandTexFlipped, kraftTex);

  const whiteBoardMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7fb,
    roughness: 0.65,
    metalness: 0.0,
    clearcoat: 0.08,
    transparent: true,
    opacity: 1,
  });

  const brandLeftMat = new THREE.MeshPhysicalMaterial({
    map: brandTexFlipped,
    color: 0xffffff,
    roughness: 0.56,
    metalness: 0.0,
    clearcoat: 0.12,
    transparent: true,
    opacity: 1,
  });

  const brandRightMat = new THREE.MeshPhysicalMaterial({
    map: brandTex,
    color: 0xffffff,
    roughness: 0.56,
    metalness: 0.0,
    clearcoat: 0.12,
    transparent: true,
    opacity: 1,
  });

  const kraftInnerMat = new THREE.MeshStandardMaterial({
    map: kraftTex,
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
  });

  const seamEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.72,
    transparent: true,
    opacity: 1,
  });

  disposables.push(whiteBoardMat, brandLeftMat, brandRightMat, kraftInnerMat, seamEdgeMat);
  transparentMaterials.push(
    whiteBoardMat,
    brandLeftMat,
    brandRightMat,
    kraftInnerMat,
    seamEdgeMat
  );

  const W = 1.14; // X width
  const H = 1.06; // Y height
  const L = 2.38; // Z length
  const wallT = 0.045;

  // Hollow rectangular carton sleeve (left, right, top, bottom white outer panels + kraft inner liner)
  // Left & Right branded walls (±X)
  const sideWallGeo = new THREE.BoxGeometry(wallT, H, L);
  disposables.push(sideWallGeo);

  const leftWall = new THREE.Mesh(sideWallGeo, brandLeftMat);
  leftWall.position.set(-W / 2 + wallT / 2, 0, 0);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  boxRoot.add(leftWall);

  const rightWall = new THREE.Mesh(sideWallGeo, brandRightMat);
  rightWall.position.set(W / 2 - wallT / 2, 0, 0);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  boxRoot.add(rightWall);

  // Top & Bottom white carton panels (±Y)
  const topBotGeo = new THREE.BoxGeometry(W - wallT * 2, wallT, L);
  disposables.push(topBotGeo);

  const topWall = new THREE.Mesh(topBotGeo, whiteBoardMat);
  topWall.position.set(0, H / 2 - wallT / 2, 0);
  topWall.castShadow = true;
  topWall.receiveShadow = true;
  boxRoot.add(topWall);

  const bottomWall = new THREE.Mesh(topBotGeo, whiteBoardMat);
  bottomWall.position.set(0, -H / 2 + wallT / 2, 0);
  bottomWall.castShadow = true;
  bottomWall.receiveShadow = true;
  boxRoot.add(bottomWall);

  // Kraft cardboard inner lining tunnel (visible through the die-cut ports!)
  const innerTubeGeo = new THREE.BoxGeometry(W - wallT * 2.1, H - wallT * 2.1, L - 0.04);
  disposables.push(innerTubeGeo);
  const innerKraftMatBack = kraftInnerMat.clone();
  innerKraftMatBack.side = THREE.BackSide;
  disposables.push(innerKraftMatBack);
  transparentMaterials.push(innerKraftMatBack);
  const innerTube = new THREE.Mesh(innerTubeGeo, innerKraftMatBack);
  boxRoot.add(innerTube);

  // Docking End Face (-Z): White carton panel with stadium-oval die-cut port for the inhaler mouthpiece!
  const dockFaceShape = createRoundedRectShape(W, H, 0.05);
  const dockPortHole = createRoundedRectHolePath(0.84, 0.68, 0.24);
  dockFaceShape.holes.push(dockPortHole);

  const dockFaceGeo = new THREE.ExtrudeGeometry(dockFaceShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  dockFaceGeo.translate(0, 0, -L / 2);
  disposables.push(dockFaceGeo);
  const dockFace = new THREE.Mesh(dockFaceGeo, whiteBoardMat);
  dockFace.castShadow = true;
  boxRoot.add(dockFace);

  // Opposite Spacer Inhalation End (+Z): White carton end panel with crisp circular/oval inhalation port
  const spacerEndShape = createRoundedRectShape(W, H, 0.05);
  const spacerPortHole = createRoundedRectHolePath(0.76, 0.62, 0.28);
  spacerEndShape.holes.push(spacerPortHole);

  const spacerEndGeo = new THREE.ExtrudeGeometry(spacerEndShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  spacerEndGeo.translate(0, 0, L / 2 - 0.04);
  disposables.push(spacerEndGeo);
  const spacerEnd = new THREE.Mesh(spacerEndGeo, whiteBoardMat);
  spacerEnd.castShadow = true;
  boxRoot.add(spacerEnd);

  // Crisp folded cardboard edge trim strips along top edges for high-key white studio definition
  const railGeo = new THREE.BoxGeometry(0.014, 0.014, L + 0.01);
  disposables.push(railGeo);
  [
    [-W / 2, H / 2],
    [W / 2, H / 2],
    [-W / 2, -H / 2],
    [W / 2, -H / 2],
  ].forEach(([rx, ry]) => {
    const rail = new THREE.Mesh(railGeo, seamEdgeMat);
    rail.position.set(rx, ry, 0);
    boxRoot.add(rail);
  });

  return { boxRoot, disposables, transparentMaterials };
}

export default function AsthmaPumpCanvas({
  scrollProgressRef,
  dockProgressRef,
  activeIndex,
}: AsthmaPumpCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragAngleRef = useRef<number>(0);
  const activeIndexRef = useRef<number>(activeIndex);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    let renderer: THREE.WebGLRenderer;
    let scene: THREE.Scene;
    let camera: THREE.PerspectiveCamera;
    let envTexture: THREE.Texture;
    let rectLights: THREE.RectAreaLight[] = [];
    let assemblyGroup: THREE.Group;
    let pumpGroup: THREE.Group;
    let boxRoot: THREE.Group;
    let pumpDisposables: Array<{ dispose: () => void }> = [];
    let boxDisposables: Array<{ dispose: () => void }> = [];
    let transparentMaterials: THREE.Material[] = [];
    let shadowTex: THREE.CanvasTexture;
    let shadowGeo: THREE.PlaneGeometry;
    let shadowMat: THREE.MeshBasicMaterial;
    let shadowPlane: THREE.Mesh;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.touchAction = 'pan-y';
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0xffffff);

      camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 45);
      camera.position.set(0.15, 0.45, 7.6);
      camera.lookAt(0, 0.05, 0);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmremGenerator.dispose();

      const hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0xdbeafe, 0.9);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.8);
      keyLight.position.set(4.8, 6.4, 5.8);
      keyLight.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 22;
        keyLight.shadow.camera.left = -4;
        keyLight.shadow.camera.right = 4;
        keyLight.shadow.camera.top = 4;
        keyLight.shadow.camera.bottom = -4;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.15);
      rimLight.position.set(-4.5, 3.0, -4.2);
      scene.add(rimLight);

      if (!isSoftwareGl) {
        RectAreaLightUniformsLib.init();
        const leftSoftbox = new THREE.RectAreaLight(0xffffff, 2.0, 3.4, 5.8);
        leftSoftbox.position.set(-4.4, 1.4, 3.4);
        leftSoftbox.lookAt(0, 0.1, 0);
        scene.add(leftSoftbox);
        rectLights.push(leftSoftbox);

        const rightSoftbox = new THREE.RectAreaLight(0xe0f2fe, 1.5, 2.8, 5.0);
        rightSoftbox.position.set(4.5, 0.8, 2.5);
        rightSoftbox.lookAt(0, 0.1, 0);
        scene.add(rightSoftbox);
        rectLights.push(rightSoftbox);
      }

      const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
      assemblyGroup = new THREE.Group();
      scene.add(assemblyGroup);

      const builtPump = buildAsthmaPumpGroup(maxAnisotropy);
      pumpGroup = builtPump.root;
      pumpDisposables = builtPump.disposables;

      const builtBox = buildMdiCartonGroup(maxAnisotropy);
      boxRoot = builtBox.boxRoot;
      boxDisposables = builtBox.disposables;
      transparentMaterials = builtBox.transparentMaterials;

      assemblyGroup.add(pumpGroup);
      assemblyGroup.add(boxRoot);

      shadowTex = createContactShadowTexture();
      shadowGeo = new THREE.PlaneGeometry(4.4, 4.4);
      shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      });
      shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.set(0, -1.78, 0.1);
      scene.add(shadowPlane);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
    } catch {
      setWebglFailed(true);
      return;
    }

    let isDragging = false;
    let lastClientX = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastClientX = e.clientX;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastClientX;
      lastClientX = e.clientX;
      dragAngleRef.current += dx * 0.012;
    };

    const onPointerUp = () => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 280);
        const h = Math.max(entry.contentRect.height, 320);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    let currentRotY = 0.72;
    let currentRotX = 0.1;
    let currentRotZ = -0.05;
    let currentAssemblyY = -0.08;
    let currentDock = 0;
    let currentCamZ = 7.4;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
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
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const progress = scrollProgressRef.current;

      // 2-Stage Scroll Choreography:
      // Stage 1 (Section Entry -> Benefit [01]): MDI PLUS carton cover rises, aligns & plugs cleanly onto the mouthpiece right from Benefit 1
      // Stage 2 (Benefit [01] -> [08]): Full docked assembly rotates smoothly 360+ degrees showing every side of the carton spacer
      const rawDock = THREE.MathUtils.clamp(dockProgressRef.current, 0, 1);
      const easeDock = rawDock * rawDock * (3 - 2 * rawDock); // smoothstep

      const damping = prefersReducedMotion ? 18 : 7.5;
      currentDock = THREE.MathUtils.damp(currentDock, easeDock, damping, delta);

      // Start at a crisp 3/4 side view (0.72 rad) so docking onto the mouthpiece is immediately legible,
      // then rotate smoothly 360+ degrees across Benefits [01] - [08].
      const rotateProgress = THREE.MathUtils.clamp((progress - 0.03) / 0.97, 0, 1);
      const targetRotY =
        0.72 +
        easeDock * 0.28 +
        rotateProgress * Math.PI * 2.55 +
        dragAngleRef.current;

      const targetRotX = prefersReducedMotion
        ? 0.1
        : 0.12 + Math.sin(progress * Math.PI * 2) * 0.06;
      const targetRotZ = prefersReducedMotion
        ? 0
        : -0.05 * (1 - currentDock) + Math.sin(progress * Math.PI * 2) * 0.03;
      const targetAssemblyY = prefersReducedMotion
        ? -0.08
        : -0.08 + Math.sin(elapsed * 1.4) * 0.035;

      // Zoom camera out slightly once carton docks so full assembly never clips edges
      const targetCamZ = THREE.MathUtils.lerp(7.35, 9.45, currentDock);

      currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, damping, delta);
      currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, damping, delta);
      currentRotZ = THREE.MathUtils.damp(currentRotZ, targetRotZ, damping, delta);
      currentAssemblyY = THREE.MathUtils.damp(currentAssemblyY, targetAssemblyY, 5.5, delta);
      currentCamZ = THREE.MathUtils.damp(currentCamZ, targetCamZ, 6.0, delta);

      camera.position.z = currentCamZ;

      assemblyGroup.rotation.set(currentRotX, currentRotY, currentRotZ);
      assemblyGroup.position.y = currentAssemblyY;

      // Pump shifts back along Z as carton docks so combined assembly pivots squarely at center
      const pumpShiftZ = THREE.MathUtils.lerp(0, -0.92, currentDock);
      pumpGroup.position.set(0, 0, pumpShiftZ);

      // Carton enters from below/front, aligns along the mouthpiece axis, and slides onto mouthpiece
      const boxVisible = currentDock > 0.01;
      boxRoot.visible = boxVisible;
      if (boxVisible) {
        const slideZ = THREE.MathUtils.lerp(3.2, 0.54, currentDock);
        const dropY = THREE.MathUtils.lerp(-1.95, -0.84, currentDock);
        const scale = THREE.MathUtils.lerp(0.74, 1.0, currentDock);
        const alpha = THREE.MathUtils.clamp(currentDock * 2.2, 0, 1);

        boxRoot.position.set(0, dropY, slideZ);
        boxRoot.scale.setScalar(scale);
        transparentMaterials.forEach((m) => {
          m.opacity = alpha;
        });
      }

      // Ground shadow expands gently to support combined assembly width
      const shadowScale = THREE.MathUtils.lerp(0.72, 1.15, currentDock);
      shadowPlane.scale.set(shadowScale, shadowScale, 1);
      shadowMat.opacity = THREE.MathUtils.lerp(0.68, 0.56, currentDock);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      pumpDisposables.forEach((d) => d.dispose());
      boxDisposables.forEach((d) => d.dispose());
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      envTexture.dispose();
      rectLights.forEach((l) => l.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef, dockProgressRef]);

  if (webglFailed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center rounded-xl bg-white p-6 text-center">
        <img
          src="/assets/aistudio/image_81d83b01.png"
          alt="MDI Plus asthma inhaler and carton spacer"
          referrerPolicy="no-referrer"
          className="max-h-[260px] w-auto object-contain"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D pMDI inhaler docking into the MDI Plus protection carton cover on scroll"
      className="relative h-full w-full select-none"
    />
  );
}
