import * as THREE from 'three';
import {
  createContactShadowTexture,
  createFabricTexture,
  createWoodTexture,
} from './textures.js';

export const CATALOG_ITEMS = [
  {
    type: 'sofa',
    category: 'furniture',
    name: 'Minimalist divan',
    shortDesc: '3 o‘rinli yumshoq divan',
    width: 2.25,
    depth: 0.94,
    height: 0.82,
    minW: 1.4,
    maxW: 3.4,
    minD: 0.75,
    maxD: 1.35,
    minH: 0.65,
    maxH: 1.15,
    defaultColor: '#D5D1C8',
    swatches: ['#D5D1C8', '#8C938E', '#4F5854', '#C4A88B', '#2F3336'],
  },
  {
    type: 'armchair',
    category: 'furniture',
    name: 'Yumshoq kreslo',
    shortDesc: 'Qulay dam olish kreslosi',
    width: 0.84,
    depth: 0.84,
    height: 0.82,
    minW: 0.65,
    maxW: 1.25,
    minD: 0.65,
    maxD: 1.25,
    minH: 0.65,
    maxH: 1.15,
    defaultColor: '#8C938E',
    swatches: ['#8C938E', '#D5D1C8', '#B79373', '#4A524D', '#373C40'],
  },
  {
    type: 'coffee_table',
    category: 'furniture',
    name: 'Jurnal stoli',
    shortDesc: 'Pastki javonli yog‘och stol',
    width: 1.15,
    depth: 0.65,
    height: 0.42,
    minW: 0.6,
    maxW: 1.8,
    minD: 0.45,
    maxD: 1.1,
    minH: 0.3,
    maxH: 0.6,
    defaultColor: '#B5895A',
    swatches: ['#C8A984', '#B5895A', '#7E5938', '#E9E6DF', '#2E3033'],
  },
  {
    type: 'dining_table',
    category: 'furniture',
    name: 'Ovqatlanish stoli',
    shortDesc: 'Keng yog‘och stol',
    width: 1.65,
    depth: 0.95,
    height: 0.76,
    minW: 1.0,
    maxW: 2.8,
    minD: 0.7,
    maxD: 1.4,
    minH: 0.65,
    maxH: 0.95,
    defaultColor: '#B5895A',
    swatches: ['#C8A984', '#B5895A', '#734F32', '#F0EDE6', '#33363A'],
  },
  {
    type: 'chair',
    category: 'furniture',
    name: 'Stul',
    shortDesc: 'Ergonomik yog‘och stul',
    width: 0.5,
    depth: 0.52,
    height: 0.82,
    minW: 0.4,
    maxW: 0.75,
    minD: 0.4,
    maxD: 0.75,
    minH: 0.68,
    maxH: 1.05,
    defaultColor: '#C5A27B',
    swatches: ['#C5A27B', '#8E6642', '#3B3F42', '#DEDAD0', '#7D847F'],
  },
  {
    type: 'bed',
    category: 'furniture',
    name: 'Ikki kishilik karavot',
    shortDesc: 'Bosh qismi yumshoq karavot',
    width: 1.8,
    depth: 2.12,
    height: 1.05,
    minW: 1.1,
    maxW: 2.4,
    minD: 1.85,
    maxD: 2.45,
    minH: 0.85,
    maxH: 1.45,
    defaultColor: '#CFCAC0',
    swatches: ['#CFCAC0', '#969C96', '#B99876', '#565D59', '#32363A'],
  },
  {
    type: 'wardrobe',
    category: 'furniture',
    name: 'Shkaf',
    shortDesc: 'Zamonaviy kiyim shkafi',
    width: 1.5,
    depth: 0.6,
    height: 2.15,
    minW: 0.8,
    maxW: 2.8,
    minD: 0.45,
    maxD: 0.85,
    minH: 1.6,
    maxH: 2.6,
    defaultColor: '#ECE9E2',
    swatches: ['#ECE9E2', '#C5A27B', '#8C6643', '#B6B9B7', '#3B3F42'],
  },
  {
    type: 'tv_stand',
    category: 'furniture',
    name: 'TV tumba',
    shortDesc: 'Televizor va tortmali tumba',
    width: 1.8,
    depth: 0.46,
    height: 0.54,
    minW: 1.1,
    maxW: 2.8,
    minD: 0.35,
    maxD: 0.7,
    minH: 0.4,
    maxH: 0.8,
    defaultColor: '#9C7248',
    swatches: ['#9C7248', '#C8A984', '#ECE9E2', '#64686B', '#2C2F33'],
  },
  {
    type: 'desk',
    category: 'furniture',
    name: 'Ish stoli',
    shortDesc: 'Tortmali kompyuter stoli',
    width: 1.4,
    depth: 0.7,
    height: 0.75,
    minW: 0.9,
    maxW: 2.2,
    minD: 0.5,
    maxD: 1.0,
    minH: 0.65,
    maxH: 0.9,
    defaultColor: '#C5A27B',
    swatches: ['#C5A27B', '#8E6642', '#F2F0EB', '#4E5356', '#2B2E31'],
  },
  {
    type: 'bookshelf',
    category: 'furniture',
    name: 'Kitob javoni',
    shortDesc: 'Ochiq tokchali javon',
    width: 1.1,
    depth: 0.36,
    height: 1.85,
    minW: 0.6,
    maxW: 2.2,
    minD: 0.28,
    maxD: 0.55,
    minH: 1.1,
    maxH: 2.4,
    defaultColor: '#B5895A',
    swatches: ['#B5895A', '#C8A984', '#7B5738', '#EAE7E0', '#36393C'],
  },
  {
    type: 'lamp',
    category: 'furniture',
    name: 'Pol chirog‘i',
    shortDesc: 'Yoqib-o‘chiriladigan torli chiroq',
    width: 0.42,
    depth: 0.42,
    height: 1.62,
    minW: 0.3,
    maxW: 0.7,
    minD: 0.3,
    maxD: 0.7,
    minH: 1.2,
    maxH: 2.1,
    defaultColor: '#EFECE6',
    swatches: ['#EFECE6', '#D5CBB8', '#A59E92', '#35383B', '#C79B63'],
    hasLightToggle: true,
  },
  {
    type: 'plant',
    category: 'furniture',
    name: 'Xona o‘simligi',
    shortDesc: 'Keramik tuvakdagi ko‘kat',
    width: 0.5,
    depth: 0.5,
    height: 1.35,
    minW: 0.3,
    maxW: 0.9,
    minD: 0.3,
    maxD: 0.9,
    minH: 0.6,
    maxH: 2.2,
    defaultColor: '#E7E4DC',
    swatches: ['#E7E4DC', '#C2B7A7', '#9F6E50', '#69706D', '#323538'],
  },
  {
    type: 'rug',
    category: 'furniture',
    name: 'Jun gilam',
    shortDesc: 'Yumshoq pol gilami',
    width: 2.6,
    depth: 1.8,
    height: 0.02,
    minW: 1.0,
    maxW: 5.0,
    minD: 0.8,
    maxD: 4.5,
    minH: 0.015,
    maxH: 0.04,
    defaultColor: '#E5E1D8',
    swatches: ['#E5E1D8', '#C6BFB2', '#9EA39E', '#B89E82', '#5B6164'],
  },
  {
    type: 'door',
    category: 'opening',
    isOpening: true,
    name: 'Yog‘och eshik',
    shortDesc: 'Devor eshigi',
    width: 0.92,
    depth: 0.16,
    height: 2.1,
    minW: 0.7,
    maxW: 1.8,
    minD: 0.12,
    maxD: 0.25,
    minH: 1.85,
    maxH: 2.5,
    defaultElevation: 0,
    defaultColor: '#A97E54',
    swatches: ['#A97E54', '#C8A984', '#6E4C31', '#F4F3EF', '#383C40'],
  },
  {
    type: 'window',
    category: 'opening',
    isOpening: true,
    name: 'Panoramali deraza',
    shortDesc: 'Shaffof oynali deraza',
    width: 2.0,
    depth: 0.18,
    height: 1.45,
    minW: 0.7,
    maxW: 4.0,
    minD: 0.12,
    maxD: 0.28,
    minH: 0.7,
    maxH: 2.2,
    defaultElevation: 0.85,
    defaultColor: '#FFFFFF',
    swatches: ['#FFFFFF', '#D8D6D0', '#383C40', '#A97E54', '#696E72'],
  },
];

export function getCatalogMeta(type) {
  return CATALOG_ITEMS.find((c) => c.type === type) || CATALOG_ITEMS[0];
}

function roundedRectShape(w, d, r) {
  const hw = w / 2;
  const hd = d / 2;
  const rad = Math.min(r, hw * 0.45, hd * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + rad, -hd);
  shape.lineTo(hw - rad, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + rad);
  shape.lineTo(hw, hd - rad);
  shape.quadraticCurveTo(hw, hd, hw - rad, hd);
  shape.lineTo(-hw + rad, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - rad);
  shape.lineTo(-hw, -hd + rad);
  shape.quadraticCurveTo(-hw, -hd, -hw + rad, -hd);
  return shape;
}

function createExtrudedBox(w, h, d, radius = 0.02, bevel = 0.01) {
  const innerW = Math.max(0.02, w - bevel * 2);
  const innerD = Math.max(0.02, d - bevel * 2);
  const innerH = Math.max(0.01, h - bevel * 2);
  const shape = roundedRectShape(innerW, innerD, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerH,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  geo.computeVertexNormals();
  return geo;
}

function addPart(group, geometry, material, pos = [0, 0, 0], rot = [0, 0, 0], castShadow = true, receiveShadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  group.add(mesh);
  return mesh;
}

function makeWoodMat(color = '#B5895A', roughness = 0.48) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    map: createWoodTexture(color, false, 1, 1),
    roughness,
    metalness: 0.04,
  });
}

function makeFabricMat(color = '#D5D1C8', roughness = 0.88) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    map: createFabricTexture(color, 3, 3),
    roughness,
    metalness: 0.0,
  });
}

function makeMetalMat(color = '#2E3134', roughness = 0.3, metalness = 0.85) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness,
    metalness,
  });
}

function addContactShadow(group, w, d) {
  const geo = new THREE.PlaneGeometry(w * 1.18, d * 1.18);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(geo, mat);
  shadowPlane.position.y = 0.004;
  shadowPlane.castShadow = false;
  shadowPlane.receiveShadow = false;
  shadowPlane.userData.isHelper = true;
  group.add(shadowPlane);
}

export function buildItemGroup(item, isSoftwareGl = false) {
  const group = new THREE.Group();
  const W = item.width;
  const H = item.height;
  const D = item.depth;
  const color = item.color || '#D5D1C8';

  const oakMat = makeWoodMat('#B5895A', 0.5);
  const darkMetal = makeMetalMat('#2D3033', 0.32, 0.85);
  const brassMat = makeMetalMat('#C8A25A', 0.25, 0.9);

  switch (item.type) {
    case 'sofa': {
      const fabMat = makeFabricMat(color, 0.88);
      const pillowColor = new THREE.Color(color).offsetHSL(0, 0, -0.1).getStyle();
      const pillowMat = makeFabricMat(pillowColor, 0.9);

      const legH = Math.min(0.14, H * 0.17);
      const baseH = Math.min(0.11, H * 0.14);
      const seatH = Math.min(0.18, H * 0.22);
      const armW = Math.min(0.16, W * 0.09);
      const backD = Math.min(0.2, D * 0.22);

      // 4 tapered oak legs
      const legGeo = new THREE.CylinderGeometry(0.026, 0.016, legH, 10);
      const lx = W / 2 - 0.09;
      const lz = D / 2 - 0.09;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        addPart(group, legGeo, oakMat, [x, legH / 2, z]);
      });

      // Oak plinth rail
      addPart(group, createExtrudedBox(W - 0.04, baseH, D - 0.04, 0.02, 0.006), oakMat, [0, legH, 0]);

      // Armrests
      const armH = H * 0.62 - legH;
      const armGeo = createExtrudedBox(armW, armH, D - 0.04, 0.025, 0.012);
      addPart(group, armGeo, fabMat, [-W / 2 + armW / 2, legH + baseH * 0.7, 0]);
      addPart(group, armGeo, fabMat, [W / 2 - armW / 2, legH + baseH * 0.7, 0]);

      // Backrest frame
      const backH = H - legH - baseH * 0.7;
      addPart(
        group,
        createExtrudedBox(W - armW * 2 + 0.02, backH, backD, 0.03, 0.015),
        fabMat,
        [0, legH + baseH * 0.7, -D / 2 + backD / 2 + 0.02]
      );

      // 3 Seat cushions
      const innerW = W - armW * 2 - 0.02;
      const cushionCount = W >= 1.8 ? 3 : 2;
      const cW = innerW / cushionCount - 0.012;
      const cD = D - backD - 0.04;
      const cGeo = createExtrudedBox(cW, seatH, cD, 0.03, 0.014);
      for (let i = 0; i < cushionCount; i++) {
        const cx = -innerW / 2 + (innerW / cushionCount) * (i + 0.5);
        addPart(group, cGeo, fabMat, [cx, legH + baseH, backD / 2]);
      }

      // Back cushions
      const bcH = Math.max(0.22, backH * 0.72);
      const bcGeo = createExtrudedBox(cW, bcH, 0.14, 0.03, 0.015);
      for (let i = 0; i < cushionCount; i++) {
        const cx = -innerW / 2 + (innerW / cushionCount) * (i + 0.5);
        addPart(group, bcGeo, fabMat, [cx, legH + baseH + seatH * 0.85, -D / 2 + backD + 0.08], [-0.14, 0, 0]);
      }

      // 2 Throw pillows
      const pGeo = createExtrudedBox(0.32, 0.3, 0.11, 0.04, 0.018);
      addPart(group, pGeo, pillowMat, [-innerW / 2 + 0.2, legH + baseH + seatH + 0.02, -0.05], [-0.2, 0.35, 0.12]);
      addPart(group, pGeo, pillowMat, [innerW / 2 - 0.2, legH + baseH + seatH + 0.02, -0.05], [-0.2, -0.35, -0.12]);

      addContactShadow(group, W, D);
      break;
    }

    case 'armchair': {
      const fabMat = makeFabricMat(color, 0.88);
      const legH = Math.min(0.16, H * 0.2);
      const seatY = legH + 0.07;
      const armW = Math.min(0.13, W * 0.16);
      const legGeo = new THREE.CylinderGeometry(0.024, 0.015, legH, 10);
      const lx = W / 2 - 0.08;
      const lz = D / 2 - 0.08;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        addPart(group, legGeo, oakMat, [x, legH / 2, z]);
      });

      // Lower wood frame
      addPart(group, createExtrudedBox(W - 0.04, 0.07, D - 0.04, 0.02, 0.006), oakMat, [0, legH, 0]);

      // Arms
      const armH = H * 0.65 - legH;
      const armGeo = createExtrudedBox(armW, armH, D - 0.05, 0.025, 0.01);
      addPart(group, armGeo, fabMat, [-W / 2 + armW / 2, legH + 0.05, 0]);
      addPart(group, armGeo, fabMat, [W / 2 - armW / 2, legH + 0.05, 0]);

      // Backrest
      addPart(
        group,
        createExtrudedBox(W - armW * 2 + 0.02, H - seatY, 0.16, 0.03, 0.014),
        fabMat,
        [0, seatY, -D / 2 + 0.1]
      );

      // Seat cushion
      addPart(
        group,
        createExtrudedBox(W - armW * 2 - 0.01, 0.16, D - 0.18, 0.03, 0.014),
        fabMat,
        [0, seatY, 0.06]
      );

      addContactShadow(group, W, D);
      break;
    }

    case 'coffee_table': {
      const topMat = makeWoodMat(color, 0.42);
      const topThick = Math.min(0.045, H * 0.12);
      const shelfH = Math.max(0.1, H * 0.28);
      const legH = H - topThick;

      // Tabletop
      addPart(group, createExtrudedBox(W, topThick, D, 0.05, 0.008), topMat, [0, H - topThick, 0]);

      // Lower slatted shelf
      addPart(group, createExtrudedBox(W * 0.84, 0.024, D * 0.78, 0.03, 0.004), topMat, [0, shelfH, 0]);

      // 4 Tapered legs
      const legGeo = new THREE.CylinderGeometry(0.024, 0.014, legH, 12);
      const lx = W / 2 - 0.09;
      const lz = D / 2 - 0.09;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        addPart(group, legGeo, topMat, [x, legH / 2, z]);
      });

      addContactShadow(group, W, D);
      break;
    }

    case 'dining_table': {
      const topMat = makeWoodMat(color, 0.44);
      const topThick = 0.045;
      const legH = H - topThick;

      // Chamfered Tabletop
      addPart(group, createExtrudedBox(W, topThick, D, 0.04, 0.008), topMat, [0, H - topThick, 0]);

      // Apron rails
      addPart(group, new THREE.BoxGeometry(W - 0.18, 0.06, 0.03), topMat, [0, H - topThick - 0.03, D / 2 - 0.1]);
      addPart(group, new THREE.BoxGeometry(W - 0.18, 0.06, 0.03), topMat, [0, H - topThick - 0.03, -D / 2 + 0.1]);
      addPart(group, new THREE.BoxGeometry(0.03, 0.06, D - 0.18), topMat, [-W / 2 + 0.1, H - topThick - 0.03, 0]);
      addPart(group, new THREE.BoxGeometry(0.03, 0.06, D - 0.18), topMat, [W / 2 - 0.1, H - topThick - 0.03, 0]);

      // 4 Solid legs
      const legGeo = new THREE.CylinderGeometry(0.032, 0.022, legH, 12);
      const lx = W / 2 - 0.1;
      const lz = D / 2 - 0.1;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        addPart(group, legGeo, topMat, [x, legH / 2, z]);
      });

      addContactShadow(group, W, D);
      break;
    }

    case 'chair': {
      const chairMat = makeWoodMat(color, 0.46);
      const seatPadMat = makeFabricMat('#E8E4DA', 0.85);
      const seatH = H * 0.54;
      const legGeo = new THREE.CylinderGeometry(0.018, 0.012, seatH, 10);
      const lx = W / 2 - 0.05;
      const lz = D / 2 - 0.05;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        addPart(group, legGeo, chairMat, [x, seatH / 2, z]);
      });

      // Seat frame + cushion
      addPart(group, createExtrudedBox(W - 0.03, 0.03, D - 0.03, 0.03, 0.005), chairMat, [0, seatH - 0.015, 0]);
      addPart(group, createExtrudedBox(W - 0.06, 0.03, D - 0.06, 0.03, 0.008), seatPadMat, [0, seatH + 0.01, 0.01]);

      // Backrest uprights + curved top rail
      const backH = H - seatH;
      const postGeo = new THREE.CylinderGeometry(0.015, 0.017, backH, 10);
      addPart(group, postGeo, chairMat, [-lx, seatH + backH / 2, -lz]);
      addPart(group, postGeo, chairMat, [lx, seatH + backH / 2, -lz]);
      addPart(
        group,
        createExtrudedBox(W - 0.02, Math.max(0.1, backH * 0.35), 0.035, 0.015, 0.006),
        chairMat,
        [0, H - Math.max(0.1, backH * 0.35) - 0.01, -lz]
      );

      addContactShadow(group, W, D);
      break;
    }

    case 'bed': {
      const fabMat = makeFabricMat(color, 0.88);
      const mattressMat = makeFabricMat('#F8F7F4', 0.82);
      const blanketColor = new THREE.Color(color).offsetHSL(0.02, -0.05, -0.14).getStyle();
      const blanketMat = makeFabricMat(blanketColor, 0.9);

      const legH = 0.12;
      const frameH = 0.18;
      const mattressH = 0.22;

      // 4 Oak legs
      const legGeo = new THREE.CylinderGeometry(0.028, 0.02, legH, 10);
      const lx = W / 2 - 0.1;
      const lz = D / 2 - 0.1;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        addPart(group, legGeo, oakMat, [x, legH / 2, z]);
      });

      // Platform wood frame
      addPart(group, createExtrudedBox(W, frameH, D, 0.025, 0.008), oakMat, [0, legH, 0]);

      // Tall upholstered headboard
      addPart(group, createExtrudedBox(W + 0.04, H - legH, 0.12, 0.03, 0.012), fabMat, [0, legH, -D / 2 + 0.06]);

      // Mattress
      const mW = W - 0.08;
      const mD = D - 0.18;
      addPart(group, createExtrudedBox(mW, mattressH, mD, 0.04, 0.016), mattressMat, [0, legH + frameH * 0.78, 0.05]);

      // Folded duvet / blanket over lower 60% of mattress
      const bD = mD * 0.62;
      addPart(
        group,
        createExtrudedBox(mW + 0.03, mattressH * 0.88, bD, 0.04, 0.018),
        blanketMat,
        [0, legH + frameH * 0.78 + 0.04, D / 2 - bD / 2 - 0.03]
      );

      // Two pillows
      const pW = (mW - 0.22) / 2;
      const pGeo = createExtrudedBox(pW, 0.13, 0.42, 0.04, 0.018);
      addPart(group, pGeo, mattressMat, [-mW / 4, legH + frameH * 0.78 + mattressH - 0.01, -D / 2 + 0.38], [0.16, 0, 0]);
      addPart(group, pGeo, mattressMat, [mW / 4, legH + frameH * 0.78 + mattressH - 0.01, -D / 2 + 0.38], [0.16, 0, 0]);

      addContactShadow(group, W, D);
      break;
    }

    case 'wardrobe': {
      const bodyMat = makeWoodMat(color, 0.52);
      const doorMat = makeWoodMat(new THREE.Color(color).offsetHSL(0, 0, 0.02).getStyle(), 0.48);
      const plinthH = 0.09;
      const corniceH = 0.04;
      const bodyH = H - plinthH - corniceH;

      // Plinth base
      addPart(group, new THREE.BoxGeometry(W - 0.04, plinthH, D - 0.06), darkMetal, [0, plinthH / 2, -0.01]);

      // Main cabinet carcass
      addPart(group, new THREE.BoxGeometry(W, bodyH, D - 0.025), bodyMat, [0, plinthH + bodyH / 2, -0.012]);

      // Doors (2 or 3 depending on width)
      const doorCount = W >= 1.7 ? 3 : 2;
      const dW = (W - 0.02) / doorCount - 0.008;
      for (let i = 0; i < doorCount; i++) {
        const dx = -W / 2 + (W / doorCount) * (i + 0.5);
        addPart(
          group,
          createExtrudedBox(dW, bodyH - 0.02, 0.024, 0.008, 0.003),
          doorMat,
          [dx, plinthH + 0.01, D / 2 - 0.012]
        );
        // Handle bar
        const handleX = i === doorCount - 1 && doorCount > 1 ? dx - dW / 2 + 0.05 : dx + dW / 2 - 0.05;
        addPart(
          group,
          new THREE.CylinderGeometry(0.008, 0.008, Math.min(0.45, bodyH * 0.28), 8),
          brassMat,
          [handleX, plinthH + bodyH * 0.48, D / 2 + 0.018]
        );
      }

      // Top architectural cornice
      addPart(group, createExtrudedBox(W + 0.02, corniceH, D + 0.01, 0.008, 0.004), bodyMat, [0, H - corniceH, 0]);

      addContactShadow(group, W, D);
      break;
    }

    case 'tv_stand': {
      const woodMat = makeWoodMat(color, 0.46);
      const legH = Math.min(0.16, H * 0.3);
      const bodyH = H - legH;

      // 4 Slender metal legs
      const legGeo = new THREE.CylinderGeometry(0.015, 0.01, legH, 8);
      const lx = W / 2 - 0.08;
      const lz = D / 2 - 0.06;
      [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([x, z]) => {
        addPart(group, legGeo, darkMetal, [x, legH / 2, z]);
      });

      // Console body
      addPart(group, createExtrudedBox(W, bodyH, D, 0.015, 0.006), woodMat, [0, legH, 0]);

      // 3 Drawer fronts + brass pulls
      const drawerCount = 3;
      const drW = (W - 0.08) / drawerCount - 0.012;
      for (let i = 0; i < drawerCount; i++) {
        const dx = -(W - 0.08) / 2 + ((W - 0.08) / drawerCount) * (i + 0.5);
        addPart(
          group,
          new THREE.BoxGeometry(drW, bodyH - 0.06, 0.018),
          woodMat,
          [dx, legH + bodyH / 2, D / 2 + 0.005]
        );
        addPart(
          group,
          new THREE.BoxGeometry(0.09, 0.012, 0.02),
          brassMat,
          [dx, legH + bodyH * 0.65, D / 2 + 0.018]
        );
      }

      // Minimalist flat-screen TV resting on top
      const tvW = Math.min(W * 0.76, 1.45);
      const tvH = tvW * 0.56;
      const screenMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#141619'),
        roughness: 0.14,
        metalness: 0.4,
      });
      // TV stand neck & base
      addPart(group, new THREE.BoxGeometry(0.32, 0.015, 0.18), darkMetal, [0, H + 0.008, -0.02]);
      addPart(group, new THREE.BoxGeometry(0.06, 0.1, 0.03), darkMetal, [0, H + 0.06, -0.03]);
      // TV bezel & glass screen
      addPart(group, new THREE.BoxGeometry(tvW, tvH, 0.028), darkMetal, [0, H + 0.09 + tvH / 2, -0.03]);
      addPart(group, new THREE.BoxGeometry(tvW - 0.03, tvH - 0.03, 0.006), screenMat, [0, H + 0.09 + tvH / 2, -0.014]);

      addContactShadow(group, W, D);
      break;
    }

    case 'desk': {
      const topMat = makeWoodMat(color, 0.44);
      const topThick = 0.035;
      const legH = H - topThick;

      // Desktop
      addPart(group, createExtrudedBox(W, topThick, D, 0.02, 0.006), topMat, [0, H - topThick, 0]);

      // Left trestle metal frame
      const lx = W / 2 - 0.08;
      const lz = D / 2 - 0.06;
      const legGeo = new THREE.BoxGeometry(0.03, legH, 0.03);
      addPart(group, legGeo, darkMetal, [-lx, legH / 2, -lz]);
      addPart(group, legGeo, darkMetal, [-lx, legH / 2, lz]);
      addPart(group, new THREE.BoxGeometry(0.03, 0.03, D - 0.1), darkMetal, [-lx, 0.14, 0]);

      // Right drawer pedestal
      const pedW = Math.min(0.42, W * 0.32);
      const pedH = Math.min(0.48, legH * 0.68);
      addPart(group, new THREE.BoxGeometry(pedW, pedH, D - 0.06), topMat, [W / 2 - pedW / 2 - 0.04, H - topThick - pedH / 2, 0]);
      addPart(group, legGeo, darkMetal, [W / 2 - 0.06, (legH - pedH) / 2, -lz]);
      addPart(group, legGeo, darkMetal, [W / 2 - 0.06, (legH - pedH) / 2, lz]);
      addPart(group, legGeo, darkMetal, [W / 2 - pedW - 0.02, (legH - pedH) / 2, -lz]);
      addPart(group, legGeo, darkMetal, [W / 2 - pedW - 0.02, (legH - pedH) / 2, lz]);

      // Drawer handles
      const hY1 = H - topThick - pedH * 0.28;
      const hY2 = H - topThick - pedH * 0.72;
      addPart(group, new THREE.BoxGeometry(0.1, 0.012, 0.018), brassMat, [W / 2 - pedW / 2 - 0.04, hY1, D / 2 - 0.02]);
      addPart(group, new THREE.BoxGeometry(0.1, 0.012, 0.018), brassMat, [W / 2 - pedW / 2 - 0.04, hY2, D / 2 - 0.02]);

      addContactShadow(group, W, D);
      break;
    }

    case 'bookshelf': {
      const shelfMat = makeWoodMat(color, 0.5);
      const sideT = 0.032;
      const shelfCount = Math.max(3, Math.round(H / 0.38));

      // Side uprights & back panel
      addPart(group, new THREE.BoxGeometry(sideT, H, D), shelfMat, [-W / 2 + sideT / 2, H / 2, 0]);
      addPart(group, new THREE.BoxGeometry(sideT, H, D), shelfMat, [W / 2 - sideT / 2, H / 2, 0]);
      addPart(group, new THREE.BoxGeometry(W - sideT * 2, H - 0.04, 0.018), shelfMat, [0, H / 2, -D / 2 + 0.01]);

      // Shelves + curated books
      const bookColors = ['#D6D1C7', '#7F8B82', '#9D6B4A', '#434A4E', '#C9B393'];
      for (let i = 0; i < shelfCount; i++) {
        const sy = 0.05 + (i / (shelfCount - 1)) * (H - 0.08);
        addPart(group, new THREE.BoxGeometry(W - sideT * 2, 0.026, D - 0.01), shelfMat, [0, sy, 0]);

        if (i < shelfCount - 1) {
          const offsetSide = i % 2 === 0 ? -W * 0.22 : W * 0.14;
          for (let b = 0; b < 4; b++) {
            const bh = 0.18 + ((i + b) % 3) * 0.035;
            const bw = 0.032;
            const bMat = new THREE.MeshStandardMaterial({
              color: new THREE.Color(bookColors[(i + b) % bookColors.length]),
              roughness: 0.78,
            });
            addPart(
              group,
              new THREE.BoxGeometry(bw, bh, D * 0.58),
              bMat,
              [offsetSide + b * 0.038, sy + 0.013 + bh / 2, 0.02]
            );
          }
        }
      }

      addContactShadow(group, W, D);
      break;
    }

    case 'lamp': {
      const shadeMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.85,
        side: THREE.DoubleSide,
        emissive: new THREE.Color(item.lightOn ? '#FFE6B0' : '#000000'),
        emissiveIntensity: item.lightOn ? 0.55 : 0,
      });

      const baseR = Math.min(W, D) * 0.4;
      const shadeR = Math.min(W, D) * 0.48;
      const shadeH = Math.min(0.32, H * 0.22);
      const stemH = H - shadeH * 0.75;

      // Marble / weighted base
      addPart(group, new THREE.CylinderGeometry(baseR * 0.9, baseR, 0.035, 24), darkMetal, [0, 0.0175, 0]);
      // Brass stem
      addPart(group, new THREE.CylinderGeometry(0.012, 0.016, stemH, 12), brassMat, [0, stemH / 2 + 0.02, 0]);

      // Drum lampshade
      const shadeGeo = new THREE.CylinderGeometry(shadeR * 0.86, shadeR, shadeH, 24, 1, true);
      addPart(group, shadeGeo, shadeMat, [0, H - shadeH / 2, 0], [0, 0, 0], true, false);

      // Inner warm bulb sphere
      const bulbMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#FFF6DF'),
        emissive: new THREE.Color('#FFD782'),
        emissiveIntensity: item.lightOn ? 1.8 : 0.05,
        roughness: 0.2,
      });
      addPart(group, new THREE.SphereGeometry(0.04, 12, 12), bulbMat, [0, H - shadeH * 0.55, 0], [0, 0, 0], false, false);

      // Real PointLight when turned on
      if (item.lightOn) {
        const pt = new THREE.PointLight('#FFDFAA', 2.4, 5.5, 1.7);
        pt.position.set(0, H - shadeH * 0.55, 0);
        pt.castShadow = false; // Keep shadow casters <= 3 for high FPS
        group.add(pt);
      }

      addContactShadow(group, W, D);
      break;
    }

    case 'plant': {
      const potMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.62,
        metalness: 0.04,
      });
      const soilMat = new THREE.MeshStandardMaterial({ color: '#3A2E25', roughness: 0.95 });
      const stemMat = new THREE.MeshStandardMaterial({ color: '#4E5D3B', roughness: 0.8 });
      const leafMat = new THREE.MeshStandardMaterial({
        color: '#4E7447',
        roughness: 0.55,
        side: THREE.DoubleSide,
      });

      const potH = Math.min(0.42, H * 0.34);
      const potR = Math.min(W, D) * 0.38;

      // Lathe ceramic planter
      const pts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(potR * 0.72, 0),
        new THREE.Vector2(potR, potH * 0.88),
        new THREE.Vector2(potR * 0.95, potH),
        new THREE.Vector2(potR * 0.86, potH),
        new THREE.Vector2(potR * 0.86, potH * 0.88),
        new THREE.Vector2(0, potH * 0.88),
      ];
      addPart(group, new THREE.LatheGeometry(pts, 20), potMat, [0, 0, 0]);
      addPart(group, new THREE.CylinderGeometry(potR * 0.84, potR * 0.84, 0.02, 16), soilMat, [0, potH * 0.87, 0]);

      // Botanical stems & sculpted arched leaves
      const leafShape = new THREE.Shape();
      leafShape.moveTo(0, 0);
      leafShape.quadraticCurveTo(0.09, 0.14, 0.04, 0.32);
      leafShape.quadraticCurveTo(0, 0.38, -0.04, 0.32);
      leafShape.quadraticCurveTo(-0.09, 0.14, 0, 0);
      const leafGeo = new THREE.ShapeGeometry(leafShape, 6);

      const leafCount = 9;
      for (let i = 0; i < leafCount; i++) {
        const angle = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.25;
        const heightScale = (H - potH) * (0.55 + (i % 3) * 0.2);
        const tilt = 0.32 + (i % 3) * 0.22;

        const stemGroup = new THREE.Group();
        stemGroup.position.set(Math.cos(angle) * 0.03, potH * 0.86, Math.sin(angle) * 0.03);
        stemGroup.rotation.y = angle;

        const stemH = heightScale * 0.65;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, stemH, 6), stemMat);
        stem.position.set(0, stemH / 2, 0);
        stem.rotation.z = -tilt * 0.5;
        stem.castShadow = true;
        stemGroup.add(stem);

        const leaf = new THREE.Mesh(leafGeo, leafMat);
        const leafScale = Math.max(0.65, heightScale * 1.15);
        leaf.scale.set(leafScale, leafScale, leafScale);
        leaf.position.set(Math.sin(tilt * 0.5) * stemH * 0.5, stemH * 0.92, 0);
        leaf.rotation.set(0.35 + tilt * 0.5, Math.PI / 2, 0);
        leaf.castShadow = true;
        stemGroup.add(leaf);

        group.add(stemGroup);
      }

      addContactShadow(group, W * 0.9, D * 0.9);
      break;
    }

    case 'rug': {
      const rugMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ffffff'),
        map: createFabricTexture(color, Math.max(2, Math.round(W * 2)), Math.max(2, Math.round(D * 2))),
        roughness: 0.95,
        metalness: 0,
      });
      const borderMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color).offsetHSL(0, 0, -0.07),
        roughness: 0.95,
      });

      const rugH = Math.max(0.012, H);
      addPart(group, createExtrudedBox(W, rugH, D, 0.02, 0.004), borderMat, [0, 0, 0], [0, 0, 0], false, true);
      addPart(group, createExtrudedBox(W - 0.14, rugH + 0.003, D - 0.14, 0.015, 0.002), rugMat, [0, 0, 0], [0, 0, 0], false, true);
      break;
    }

    case 'door': {
      const frameMat = makeWoodMat(color, 0.48);
      const leafColor = new THREE.Color(color).offsetHSL(0, 0, 0.04).getStyle();
      const leafMat = makeWoodMat(leafColor, 0.45);
      const jambW = 0.06;
      const frameD = D + 0.04;

      // Left, right, top casing jambs
      addPart(group, new THREE.BoxGeometry(jambW, H, frameD), frameMat, [-W / 2 + jambW / 2, H / 2, 0]);
      addPart(group, new THREE.BoxGeometry(jambW, H, frameD), frameMat, [W / 2 - jambW / 2, H / 2, 0]);
      addPart(group, new THREE.BoxGeometry(W, jambW, frameD), frameMat, [0, H - jambW / 2, 0]);

      // Door panel
      const panelW = W - jambW * 2;
      const panelH = H - jambW;
      addPart(group, new THREE.BoxGeometry(panelW, panelH, D * 0.38), leafMat, [0, panelH / 2, 0]);

      // Recessed architectural decorative trim molding
      const trimMat = makeWoodMat(new THREE.Color(color).offsetHSL(0, 0, -0.06).getStyle(), 0.5);
      addPart(group, new THREE.BoxGeometry(panelW * 0.7, panelH * 0.38, D * 0.44), trimMat, [0, panelH * 0.68, 0]);
      addPart(group, new THREE.BoxGeometry(panelW * 0.7, panelH * 0.28, D * 0.44), trimMat, [0, panelH * 0.24, 0]);

      // Lever handles on both sides
      const handleY = Math.min(1.04, H * 0.5);
      const handleX = panelW / 2 - 0.09;
      addPart(group, new THREE.CylinderGeometry(0.025, 0.025, D * 0.5, 12), brassMat, [handleX, handleY, 0], [Math.PI / 2, 0, 0]);
      addPart(group, new THREE.BoxGeometry(0.11, 0.018, 0.02), brassMat, [handleX - 0.04, handleY, D * 0.28]);
      addPart(group, new THREE.BoxGeometry(0.11, 0.018, 0.02), brassMat, [handleX - 0.04, handleY, -D * 0.28]);
      break;
    }

    case 'window': {
      const frameMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.4,
        metalness: 0.08,
      });
      const sillMat = makeWoodMat('#D8C7AF', 0.45);
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#DDF1FA'),
        roughness: 0.06,
        metalness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.72,
        transparent: true,
        opacity: isSoftwareGl ? 0.45 : 0.72,
        ior: 1.5,
        clearcoat: 1.0,
      });
      const skyGlowMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#E8F3F8'),
        side: THREE.DoubleSide,
      });

      const frameT = 0.055;
      const frameD = D + 0.04;

      // Outer window frame
      addPart(group, new THREE.BoxGeometry(frameT, H, frameD), frameMat, [-W / 2 + frameT / 2, H / 2, 0]);
      addPart(group, new THREE.BoxGeometry(frameT, H, frameD), frameMat, [W / 2 - frameT / 2, H / 2, 0]);
      addPart(group, new THREE.BoxGeometry(W, frameT, frameD), frameMat, [0, H - frameT / 2, 0]);
      addPart(group, new THREE.BoxGeometry(W, frameT, frameD), frameMat, [0, frameT / 2, 0]);

      // Projecting oak windowsill
      addPart(group, createExtrudedBox(W + 0.1, 0.035, frameD + 0.08, 0.01, 0.004), sillMat, [0, 0, 0.02]);

      // Central vertical mullion(s)
      if (W >= 1.2) {
        addPart(group, new THREE.BoxGeometry(0.04, H - frameT * 2, frameD * 0.75), frameMat, [0, H / 2, 0]);
      }
      if (W >= 2.2) {
        addPart(group, new THREE.BoxGeometry(0.04, H - frameT * 2, frameD * 0.75), frameMat, [-W / 4, H / 2, 0]);
        addPart(group, new THREE.BoxGeometry(0.04, H - frameT * 2, frameD * 0.75), frameMat, [W / 4, H / 2, 0]);
      }

      // Daylight backing & glass pane
      addPart(group, new THREE.PlaneGeometry(W - frameT * 2, H - frameT * 2), skyGlowMat, [0, H / 2, -0.02], [0, 0, 0], false, false);
      addPart(group, new THREE.BoxGeometry(W - frameT * 2, H - frameT * 2, 0.02), glassMat, [0, H / 2, 0.01], [0, 0, 0], false, false);
      break;
    }

    default: {
      addPart(group, createExtrudedBox(W, H, D, 0.03, 0.008), oakMat, [0, 0, 0]);
      break;
    }
  }

  // Add invisible raycast hit-box so clicking thin parts (legs, lamp stems) works reliably
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const hitGeo = new THREE.BoxGeometry(Math.max(0.28, W), Math.max(0.18, H), Math.max(0.28, D));
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = Math.max(0.18, H) / 2;
  hitMesh.castShadow = false;
  hitMesh.receiveShadow = false;
  hitMesh.userData.isHitBox = true;
  group.add(hitMesh);

  // Tag all children with itemId for instant raycast resolution
  group.userData.itemId = item.id;
  group.traverse((child) => {
    child.userData.itemId = item.id;
  });

  return group;
}
