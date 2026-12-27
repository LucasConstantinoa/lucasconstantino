import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const THEME_PALETTES = {
  light: {
    outer: 0x262420,
    mid: 0x5c5850,
    inner: 0xd94e1f,
    arrow: 0xe6531c,
    orbit: 0x262420,
    orbitOpacity: 0.16,
    orbitAccent: 0xd94e1f,
    hemiSky: 0xfffdf7,
    hemiGround: 0xd8d3c8,
    hemiIntensity: 1.05,
    keyColor: 0xfff4e6,
    keyIntensity: 2.3,
    rimColor: 0xff8c5a,
    rimIntensity: 1.4,
    fillColor: 0xe8e4da,
    fillIntensity: 0.9,
    fog: 0xf3f2ed,
  },
  dark: {
    outer: 0xe8e4da,
    mid: 0x9d978b,
    inner: 0xe86c36,
    arrow: 0xf07a42,
    orbit: 0xf2efe8,
    orbitOpacity: 0.18,
    orbitAccent: 0xf07a42,
    hemiSky: 0xfaf5eb,
    hemiGround: 0x2b2722,
    hemiIntensity: 0.72,
    keyColor: 0xfff0dd,
    keyIntensity: 2.6,
    rimColor: 0xff854d,
    rimIntensity: 2.1,
    fillColor: 0xcfc9bc,
    fillIntensity: 0.65,
    fog: 0x191713,
  },
};

function createLBracketGeometry(outerSize, thickness, depth, bevel = 0.045) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(outerSize, 0);
  shape.lineTo(outerSize, thickness);
  shape.lineTo(thickness, thickness);
  shape.lineTo(thickness, outerSize);
  shape.lineTo(0, outerSize);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 16,
  });

  geometry.translate(-outerSize * 0.5, -outerSize * 0.5, -depth * 0.5);
  geometry.computeVertexNormals();
  return geometry;
}

function createCornerBracketGeometry(size, thickness, depth, bevel = 0.04) {
  const shape = new THREE.Shape();
  shape.moveTo(0, size);
  shape.lineTo(size, size);
  shape.lineTo(size, 0);
  shape.lineTo(size - thickness, 0);
  shape.lineTo(size - thickness, size - thickness);
  shape.lineTo(0, size - thickness);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 16,
  });

  geometry.translate(-size * 0.5, -size * 0.5, -depth * 0.5);
  geometry.computeVertexNormals();
  return geometry;
}

function createArrowGeometry(depth = 0.24) {
  // Architectural diagonal arrow pointing up-right (↗), centered around origin.
  const shape = new THREE.Shape();
  shape.moveTo(-0.52, -0.44);
  shape.lineTo(-0.34, -0.62);
  shape.lineTo(0.28, 0.0);
  shape.lineTo(0.28, -0.46);
  shape.lineTo(0.54, -0.46);
  shape.lineTo(0.54, 0.44);
  shape.lineTo(-0.36, 0.44);
  shape.lineTo(-0.36, 0.18);
  shape.lineTo(0.1, 0.18);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.038,
    bevelSize: 0.032,
    bevelSegments: 4,
    curveSegments: 12,
  });

  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

export function createSculptureScene(canvas, initialTheme = 'light') {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.set(1.6, 0.8, 9.6);

  // 3-point editorial studio lighting
  const hemiLight = new THREE.HemisphereLight(0xfffdf7, 0xd8d3c8, 1.05);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.3);
  keyLight.position.set(5.5, 6.5, 7.0);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xff8c5a, 1.4);
  rimLight.position.set(-6.0, 2.5, -5.0);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xe8e4da, 0.9);
  fillLight.position.set(-4.5, -3.5, 4.5);
  scene.add(fillLight);

  // Materials calibrated for architectural ceramic + anodized accent metal
  const outerMat = new THREE.MeshStandardMaterial({
    color: THEME_PALETTES.light.outer,
    roughness: 0.42,
    metalness: 0.16,
    envMapIntensity: 0.9,
  });

  const midMat = new THREE.MeshStandardMaterial({
    color: THEME_PALETTES.light.mid,
    roughness: 0.34,
    metalness: 0.48,
    envMapIntensity: 1.05,
  });

  const innerMat = new THREE.MeshStandardMaterial({
    color: THEME_PALETTES.light.inner,
    roughness: 0.28,
    metalness: 0.22,
    envMapIntensity: 1.15,
  });

  const arrowMat = new THREE.MeshStandardMaterial({
    color: THEME_PALETTES.light.arrow,
    roughness: 0.22,
    metalness: 0.38,
    envMapIntensity: 1.3,
  });

  const orbitMat = new THREE.MeshBasicMaterial({
    color: THEME_PALETTES.light.orbit,
    transparent: true,
    opacity: THEME_PALETTES.light.orbitOpacity,
  });

  const orbitNodeMat = new THREE.MeshStandardMaterial({
    color: THEME_PALETTES.light.orbitAccent,
    roughness: 0.25,
    metalness: 0.4,
  });

  // Root sculpture group
  const sculptureGroup = new THREE.Group();
  sculptureGroup.position.set(1.55, 0.05, 0);
  scene.add(sculptureGroup);

  // Piece 1: Outer L-beam (M7 6v34h33)
  const outerGeo = createLBracketGeometry(3.25, 0.46, 0.48, 0.05);
  const pieceOuter = new THREE.Mesh(outerGeo, outerMat);
  pieceOuter.position.set(-0.18, -0.18, -0.22);
  sculptureGroup.add(pieceOuter);

  // Piece 2: Middle L-beam (M18 6v23h22)
  const midGeo = createLBracketGeometry(2.22, 0.42, 0.44, 0.045);
  const pieceMid = new THREE.Mesh(midGeo, midMat);
  pieceMid.position.set(0.32, 0.32, 0.14);
  sculptureGroup.add(pieceMid);

  // Piece 3: Inner upper-right corner bracket (M29 6h11v12)
  const innerGeo = createCornerBracketGeometry(1.18, 0.36, 0.42, 0.04);
  const pieceInner = new THREE.Mesh(innerGeo, innerMat);
  pieceInner.position.set(0.84, 0.84, 0.48);
  sculptureGroup.add(pieceInner);

  // Piece 4: Signature directional arrow (↗)
  const arrowGeo = createArrowGeometry(0.28);
  const arrow = new THREE.Mesh(arrowGeo, arrowMat);
  arrow.position.set(0.18, 0.18, 0.86);
  arrow.scale.setScalar(1.05);
  sculptureGroup.add(arrow);

  // Precision orbital rings framing the sculpture
  const orbitGroup = new THREE.Group();
  sculptureGroup.add(orbitGroup);

  const ringOuterGeo = new THREE.TorusGeometry(2.82, 0.012, 12, 128);
  const ringOuter = new THREE.Mesh(ringOuterGeo, orbitMat);
  ringOuter.rotation.set(Math.PI * 0.18, -Math.PI * 0.14, 0);
  orbitGroup.add(ringOuter);

  const ringInnerGeo = new THREE.TorusGeometry(2.35, 0.008, 10, 96);
  const ringInner = new THREE.Mesh(ringInnerGeo, orbitMat);
  ringInner.rotation.set(-Math.PI * 0.32, Math.PI * 0.2, 0);
  orbitGroup.add(ringInner);

  // Three subtle calibration nodes on the outer ring
  const nodeGeo = new THREE.OctahedronGeometry(0.068, 0);
  const nodeAngles = [0.65, 2.55, 4.7];
  nodeAngles.forEach((angle) => {
    const node = new THREE.Mesh(nodeGeo, orbitNodeMat);
    node.position.set(Math.cos(angle) * 2.82, Math.sin(angle) * 2.82, 0);
    ringOuter.add(node);
  });

  // Track target for smooth camera lookAt
  const cameraTarget = new THREE.Vector3(0.4, 0.0, 0.0);

  function setTheme(theme) {
    const palette = THEME_PALETTES[theme === 'dark' ? 'dark' : 'light'];
    outerMat.color.setHex(palette.outer);
    midMat.color.setHex(palette.mid);
    innerMat.color.setHex(palette.inner);
    arrowMat.color.setHex(palette.arrow);
    orbitMat.color.setHex(palette.orbit);
    orbitMat.opacity = palette.orbitOpacity;
    orbitNodeMat.color.setHex(palette.orbitAccent);

    hemiLight.color.setHex(palette.hemiSky);
    hemiLight.groundColor.setHex(palette.hemiGround);
    hemiLight.intensity = palette.hemiIntensity;

    keyLight.color.setHex(palette.keyColor);
    keyLight.intensity = palette.keyIntensity;

    rimLight.color.setHex(palette.rimColor);
    rimLight.intensity = palette.rimIntensity;

    fillLight.color.setHex(palette.fillColor);
    fillLight.intensity = palette.fillIntensity;
  }

  function resize(width, height) {
    const safeWidth = Math.max(1, width);
    const safeHeight = Math.max(1, height);
    camera.aspect = safeWidth / safeHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(safeWidth, safeHeight, false);
  }

  function render() {
    camera.lookAt(cameraTarget);
    renderer.render(scene, camera);
  }

  function dispose() {
    outerGeo.dispose();
    midGeo.dispose();
    innerGeo.dispose();
    arrowGeo.dispose();
    ringOuterGeo.dispose();
    ringInnerGeo.dispose();
    nodeGeo.dispose();
    outerMat.dispose();
    midMat.dispose();
    innerMat.dispose();
    arrowMat.dispose();
    orbitMat.dispose();
    orbitNodeMat.dispose();
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  setTheme(initialTheme);
  resize(window.innerWidth, window.innerHeight);

  return {
    renderer,
    scene,
    camera,
    rigs: {
      camera,
      cameraTarget,
      sculptureGroup,
      pieceOuter,
      pieceMid,
      pieceInner,
      arrow,
      orbitGroup,
      ringOuter,
      ringInner,
      keyLight,
      rimLight,
    },
    setTheme,
    resize,
    render,
    dispose,
  };
}
