import { getProject, types } from '@theatre/core';
import projectState from './state.json';

const SEQUENCE_LENGTH = 10;

export async function initTheatre(rigs, domRefs, { isMobile = false, reducedMotion = false } = {}) {
  const params = new URLSearchParams(window.location.search);
  const enableStudio = import.meta.env.DEV && params.has('studio');

  if (enableStudio) {
    const studioModule = await import('@theatre/studio');
    const studio = studioModule.default;
    studio.initialize();
  }

  const project = getProject('Lucas Constantino', { state: projectState });
  const sheet = project.sheet('LucasSite');

  const cameraObj = sheet.object('Camera', {
    posX: types.number(1.35, { range: [-6, 6] }),
    posY: types.number(0.55, { range: [-4, 4] }),
    posZ: types.number(9.8, { range: [5, 16] }),
    targetX: types.number(-0.25, { range: [-4, 4] }),
  });

  const sculptureObj = sheet.object('Sculpture', {
    posX: types.number(2.15, { range: [-5, 5] }),
    posY: types.number(0.15, { range: [-3, 3] }),
    rotX: types.number(-0.16, { range: [-Math.PI, Math.PI] }),
    rotY: types.number(-0.38, { range: [-Math.PI * 2, Math.PI * 2] }),
    scale: types.number(1.0, { range: [0.4, 1.5] }),
  });

  const layersObj = sheet.object('Layers', {
    spread: types.number(0.15, { range: [0, 2.5] }),
    arrowZ: types.number(0.88, { range: [0.4, 3.0] }),
    arrowRot: types.number(0.0, { range: [-Math.PI, Math.PI] }),
    orbitRotY: types.number(0.0, { range: [0, Math.PI * 2] }),
  });

  const editorialObj = sheet.object('Editorial', {
    lineOneX: types.number(0, { range: [-20, 20] }),
    lineTwoX: types.number(0, { range: [-20, 20] }),
    lineThreeX: types.number(0, { range: [-20, 20] }),
    lineFourX: types.number(0, { range: [-20, 20] }),
    heroArrowDeg: types.number(0, { range: [-90, 90] }),
    tickerX: types.number(0, { range: [-60, 0] }),
    methodMarkDeg: types.number(0, { range: [-45, 90] }),
  });

  // Runtime state mixed with pointer parallax & intro envelope
  const live = {
    camX: 1.35,
    camY: 0.55,
    camZ: 9.8,
    targetX: -0.25,
    scX: 2.15,
    scY: 0.15,
    scRotX: -0.16,
    scRotY: -0.38,
    scScale: 1.0,
    spread: 0.15,
    arrowZ: 0.88,
    arrowRot: 0.0,
    orbitRotY: 0.0,
    pointerX: 0,
    pointerY: 0,
    introProgress: reducedMotion ? 1 : 0,
    mobile: isMobile,
  };

  function applyRigTransforms(timeSec = 0) {
    const mobileScale = live.mobile ? 0.48 : 1.0;
    const introEase = 1 - Math.pow(1 - live.introProgress, 3);
    const introLift = (1 - introEase) * -0.55;
    const introSpin = (1 - introEase) * -0.45;
    const idleFloat = reducedMotion ? 0 : Math.sin(timeSec * 0.9) * 0.075;
    const idleTilt = reducedMotion ? 0 : Math.cos(timeSec * 0.65) * 0.025;

    // On narrow portrait mobile viewports, keep camera centered and sculpture inside the frustum
    const camX = live.mobile ? live.camX * 0.15 : live.camX;
    const camY = live.mobile ? 0.15 + live.camY * 0.15 : live.camY;
    const camZ = live.camZ + (live.mobile ? 2.2 : 0);

    // Camera with damped pointer parallax
    rigs.camera.position.set(
      camX + live.pointerX * 0.42,
      camY - live.pointerY * 0.28,
      camZ
    );
    rigs.cameraTarget.set(
      live.targetX * (live.mobile ? 0.05 : 1) + live.pointerX * 0.12,
      0.0,
      0
    );

    // Sculpture group
    const scX = live.mobile ? live.scX * 0.14 : live.scX;
    const scY = live.mobile ? 0.2 + live.scY * 0.25 : live.scY;
    rigs.sculptureGroup.position.set(
      scX,
      scY + idleFloat + introLift,
      0
    );
    rigs.sculptureGroup.rotation.set(
      live.scRotX + live.pointerY * 0.14 + idleTilt,
      live.scRotY + live.pointerX * 0.22 + introSpin,
      0
    );
    rigs.sculptureGroup.scale.setScalar(live.scScale * mobileScale * (0.88 + 0.12 * introEase));

    // Exploded depth layers driven by Theatre.js `spread`
    const s = live.spread * (0.5 + 0.5 * introEase);
    rigs.pieceOuter.position.set(-0.18 - s * 0.24, -0.18 - s * 0.16, -0.22 - s * 0.72);
    rigs.pieceMid.position.set(0.32, 0.32, 0.14);
    rigs.pieceInner.position.set(0.84 + s * 0.22, 0.84 + s * 0.18, 0.48 + s * 0.68);
    rigs.arrow.position.set(0.18 + s * 0.18, 0.18 + s * 0.18, live.arrowZ + s * 0.32);
    rigs.arrow.rotation.z = live.arrowRot;

    // Orbital calibration rings
    rigs.orbitGroup.rotation.y = live.orbitRotY + (reducedMotion ? 0 : timeSec * 0.09);
    rigs.ringOuter.rotation.z = reducedMotion ? 0 : timeSec * 0.04;
    rigs.ringInner.rotation.x = -Math.PI * 0.32 + (reducedMotion ? 0 : Math.sin(timeSec * 0.4) * 0.08);
  }

  cameraObj.onValuesChange((vals) => {
    live.camX = vals.posX;
    live.camY = vals.posY;
    live.camZ = vals.posZ;
    live.targetX = vals.targetX;
  });

  sculptureObj.onValuesChange((vals) => {
    live.scX = vals.posX;
    live.scY = vals.posY;
    live.scRotX = vals.rotX;
    live.scRotY = vals.rotY;
    live.scScale = vals.scale;
  });

  layersObj.onValuesChange((vals) => {
    live.spread = vals.spread;
    live.arrowZ = vals.arrowZ;
    live.arrowRot = vals.arrowRot;
    live.orbitRotY = vals.orbitRotY;
  });

  editorialObj.onValuesChange((vals) => {
    if (reducedMotion) return;
    const factor = live.mobile ? 0.45 : 1;
    if (domRefs.lineOne) domRefs.lineOne.style.transform = `translate3d(${vals.lineOneX * factor}%, 0, 0)`;
    if (domRefs.lineTwo) domRefs.lineTwo.style.transform = `translate3d(${vals.lineTwoX * factor}%, 0, 0)`;
    if (domRefs.lineThree) domRefs.lineThree.style.transform = `translate3d(${vals.lineThreeX * factor}%, 0, 0)`;
    if (domRefs.lineFour) domRefs.lineFour.style.transform = `translate3d(${vals.lineFourX * factor}%, 0, 0)`;
    if (domRefs.heroArrow) domRefs.heroArrow.style.transform = `rotate(${vals.heroArrowDeg}deg)`;
    if (domRefs.tickerTrack) domRefs.tickerTrack.style.transform = `translate3d(${vals.tickerX}%, 0, 0)`;
    if (domRefs.methodMark) domRefs.methodMark.style.transform = `rotate(${vals.methodMarkDeg}deg)`;
  });

  function setScrollProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    sheet.sequence.position = clamped * SEQUENCE_LENGTH;
  }

  function setPointer(nx, ny) {
    live.pointerX = nx;
    live.pointerY = ny;
  }

  function setMobile(mobile) {
    live.mobile = mobile;
  }

  function setIntroProgress(p) {
    live.introProgress = Math.max(0, Math.min(1, p));
  }

  // Ensure Theatre.js hydrates initial frame cleanly
  await project.ready;
  sheet.sequence.position = 0;
  applyRigTransforms(0);

  return {
    project,
    sheet,
    setScrollProgress,
    setPointer,
    setMobile,
    setIntroProgress,
    applyRigTransforms,
    isStudioActive: enableStudio,
  };
}
