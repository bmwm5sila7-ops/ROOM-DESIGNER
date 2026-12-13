import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildItemGroup } from './furniture.js';
import {
  createFabricTexture,
  createPlasterTexture,
  createTileTexture,
  createWoodTexture,
  disposeAllCachedTextures,
  setTextureAnisotropy,
} from './textures.js';

const WALL_THICKNESS = 0.14;
const _vec3 = new THREE.Vector3();
const _hitPoint = new THREE.Vector3();
const _floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export function clampItemToRoom(item, room) {
  const rW = Math.max(2.0, Number(room.width) || 5);
  const rL = Math.max(2.0, Number(room.length) || 4);
  const rH = Math.max(2.2, Number(room.height) || 2.8);

  if (item.isOpening) {
    const validWalls = ['north', 'south', 'west', 'east'];
    if (!validWalls.includes(item.wall)) {
      item.wall = 'north';
    }
    const wallLen = item.wall === 'north' || item.wall === 'south' ? rW : rL;
    item.width = THREE.MathUtils.clamp(item.width, 0.5, Math.max(0.6, wallLen - 0.16));
    item.height = THREE.MathUtils.clamp(item.height, 0.5, Math.max(0.6, rH - 0.1));
    item.elevation =
      item.type === 'door'
        ? 0
        : THREE.MathUtils.clamp(item.elevation ?? 0.85, 0.15, Math.max(0.2, rH - item.height - 0.06));

    const maxOffset = Math.max(0, wallLen / 2 - item.width / 2 - 0.06);
    item.wallOffset = THREE.MathUtils.clamp(item.wallOffset ?? 0, -maxOffset, maxOffset);

    if (item.wall === 'north') {
      item.x = item.wallOffset;
      item.z = -rL / 2 + 0.02;
      item.rotation = 0;
    } else if (item.wall === 'south') {
      item.x = item.wallOffset;
      item.z = rL / 2 - 0.02;
      item.rotation = 180;
    } else if (item.wall === 'west') {
      item.x = -rW / 2 + 0.02;
      item.z = item.wallOffset;
      item.rotation = 90;
    } else {
      item.x = rW / 2 - 0.02;
      item.z = item.wallOffset;
      item.rotation = -90;
    }
    return item;
  }

  // Regular furniture: keep rotated footprint inside interior room bounds
  item.width = THREE.MathUtils.clamp(item.width, 0.2, rW - 0.1);
  item.depth = THREE.MathUtils.clamp(item.depth, 0.2, rL - 0.1);
  item.height = THREE.MathUtils.clamp(item.height, 0.015, rH);

  const rad = ((item.rotation || 0) * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const halfExtX = (item.width * cos + item.depth * sin) / 2;
  const halfExtZ = (item.width * sin + item.depth * cos) / 2;

  const maxX = Math.max(0, rW / 2 - halfExtX - 0.02);
  const maxZ = Math.max(0, rL / 2 - halfExtZ - 0.02);

  item.x = THREE.MathUtils.clamp(Number(item.x) || 0, -maxX, maxX);
  item.z = THREE.MathUtils.clamp(Number(item.z) || 0, -maxZ, maxZ);
  return item;
}

function disposeObject3D(root) {
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (m && typeof m.dispose === 'function') m.dispose();
      });
    }
  });
}

export class RoomScene3D {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.state = null;
    this.selectedId = null;
    this.viewMode = '3d'; // '3d' | 'top'

    this.itemMeshes = new Map();
    this.walls = {};
    this.ceilingMesh = null;
    this.gridHelper = null;
    this.selectionOutline = null;

    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
    this.draggingItemId = null;
    this.dragOffset = new THREE.Vector2();
    this.dragMoved = false;
    this.pointerDownClient = { x: 0, y: 0 };
    this.activePointerId = null;

    this.renderBusy = false;
    this.renderDirty = false;
    this.frameId = 0;
    this.disposed = false;

    this._initRenderer();
    this._initScene();
    this._initCamerasAndControls();
    this._initSelectionGizmo();
    this._bindEvents();
    this.handleResize();
    this.requestRender();
  }

  _detectSoftwareGl() {
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return false;
    }
  }

  _initRenderer() {
    this.isSoftwareGl = this._detectSoftwareGl();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });

    if (!this.renderer.getContext()) {
      this.callbacks.onContextError?.('WebGL kontekstini ishga tushirib bo‘lmadi.');
      return;
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    setTextureAnisotropy(this.renderer.capabilities.getMaxAnisotropy());

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#ECEAE4');
    this.scene.fog = new THREE.FogExp2('#ECEAE4', 0.016);

    // Procedural Studio Environment Map
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmrem.dispose();

    // 3-Point Studio & Architectural Daylight Rig (1 shadow caster)
    this.hemiLight = new THREE.HemisphereLight('#F2F6FA', '#C7B8A5', 0.85);
    this.hemiLight.position.set(0, 12, 0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#FFF6E8', 1.35);
    this.keyLight.position.set(6.5, 10.5, 7.5);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 30;
    const d = 8;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight('#E3EEF8', 0.45);
    this.rimLight.position.set(-7, 6, -6);
    this.scene.add(this.rimLight);

    // Subtle architectural drafting floor grid
    this.gridHelper = new THREE.GridHelper(24, 48, '#C8C4BA', '#DCD9D0');
    this.gridHelper.position.y = -0.082;
    this.scene.add(this.gridHelper);

    this.roomGroup = new THREE.Group();
    this.itemsGroup = new THREE.Group();
    this.scene.add(this.roomGroup);
    this.scene.add(this.itemsGroup);
  }

  _initCamerasAndControls() {
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 600;
    const aspect = w / h;

    this.perspCamera = new THREE.PerspectiveCamera(44, aspect, 0.1, 100);
    this.perspCamera.position.set(5.4, 4.6, 6.2);

    const frustum = 7.5;
    this.orthoCamera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.1,
      60
    );
    this.orthoCamera.position.set(0, 16, 0.001);
    this.orthoCamera.up.set(0, 0, -1);
    this.orthoCamera.lookAt(0, 0, 0);

    this.activeCamera = this.perspCamera;

    this.controls = new OrbitControls(this.perspCamera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(0, 0.8, 0);
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 24;
    this.controls.minPolarAngle = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.update();

    this.controls.addEventListener('change', () => {
      this._updateWallCutaway();
      this.requestRender();
    });
  }

  _initSelectionGizmo() {
    this.selectionGroup = new THREE.Group();
    this.selectionGroup.visible = false;

    const lineGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const lineMat = new THREE.LineBasicMaterial({
      color: '#9C6B3B',
      transparent: true,
      opacity: 0.92,
    });
    this.selectionBox = new THREE.LineSegments(lineGeo, lineMat);
    this.selectionGroup.add(this.selectionBox);

    // Ground perimeter highlight
    const ringGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(1, 1));
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.LineBasicMaterial({ color: '#B5895A' });
    this.selectionFootprint = new THREE.LineSegments(ringGeo, ringMat);
    this.selectionFootprint.position.y = 0.012;
    this.selectionGroup.add(this.selectionFootprint);

    this.scene.add(this.selectionGroup);
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    this._onResize = () => this.handleResize();
    window.addEventListener('resize', this._onResize);

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this.handleResize());
      this._resizeObserver.observe(this.container);
    }

    this._onContextLost = (e) => {
      e.preventDefault();
      this.callbacks.onContextError?.('3D grafik konteksti vaqtincha uzildi.');
    };
    this._onContextRestored = () => {
      this.requestRender();
    };
    dom.addEventListener('webglcontextlost', this._onContextLost);
    dom.addEventListener('webglcontextrestored', this._onContextRestored);

    this._onPointerDown = (e) => this._handlePointerDown(e);
    this._onPointerMove = (e) => this._handlePointerMove(e);
    this._onPointerUp = (e) => this._handlePointerUp(e);

    dom.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _updatePointerNdc(clientX, clientY) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  _raycastItems(clientX, clientY) {
    this._updatePointerNdc(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.activeCamera);
    const roots = Array.from(this.itemMeshes.values()).filter((g) => g.visible);
    const hits = this.raycaster.intersectObjects(roots, true);
    for (const hit of hits) {
      let obj = hit.object;
      while (obj && !obj.userData.itemId) {
        obj = obj.parent;
      }
      if (obj && obj.userData.itemId) {
        return { itemId: obj.userData.itemId, point: hit.point };
      }
    }
    return null;
  }

  _handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!this.state) return;

    this.pointerDownClient = { x: e.clientX, y: e.clientY };
    this.dragMoved = false;

    const hit = this._raycastItems(e.clientX, e.clientY);
    if (hit) {
      const item = this.state.items.find((i) => i.id === hit.itemId);
      if (!item) return;

      this.activePointerId = e.pointerId;
      this.draggingItemId = item.id;
      this.selectedId = item.id;
      this.controls.enabled = false;

      // Compute floor plane hit for smooth drag offset
      this._updatePointerNdc(e.clientX, e.clientY);
      this.raycaster.setFromCamera(this.pointerNdc, this.activeCamera);
      if (this.raycaster.ray.intersectPlane(_floorPlane, _hitPoint)) {
        this.dragOffset.set(item.x - _hitPoint.x, item.z - _hitPoint.z);
      } else {
        this.dragOffset.set(0, 0);
      }

      this._updateSelectionGizmo();
      this.callbacks.onSelect?.(item.id);
      this.callbacks.onDragStart?.(item.id);
      this.requestRender();
    } else {
      this.draggingItemId = null;
    }
  }

  _handlePointerMove(e) {
    if (!this.draggingItemId || e.pointerId !== this.activePointerId || !this.state) {
      // Optional hover cursor feedback
      if (!this.draggingItemId && e.target === this.renderer.domElement) {
        const hit = this._raycastItems(e.clientX, e.clientY);
        this.renderer.domElement.style.cursor = hit ? 'grab' : 'default';
      }
      return;
    }

    const dx = e.clientX - this.pointerDownClient.x;
    const dy = e.clientY - this.pointerDownClient.y;
    if (Math.hypot(dx, dy) > 3) {
      this.dragMoved = true;
    }

    const item = this.state.items.find((i) => i.id === this.draggingItemId);
    if (!item) return;

    this._updatePointerNdc(e.clientX, e.clientY);
    this.raycaster.setFromCamera(this.pointerNdc, this.activeCamera);

    if (this.raycaster.ray.intersectPlane(_floorPlane, _hitPoint)) {
      const targetX = _hitPoint.x + this.dragOffset.x;
      const targetZ = _hitPoint.z + this.dragOffset.y;

      if (item.isOpening) {
        // Snap doors & windows cleanly to nearest room wall
        const hw = this.state.room.width / 2;
        const hl = this.state.room.length / 2;
        const dists = [
          { wall: 'north', d: Math.abs(targetZ - -hl), offset: targetX },
          { wall: 'south', d: Math.abs(targetZ - hl), offset: targetX },
          { wall: 'west', d: Math.abs(targetX - -hw), offset: targetZ },
          { wall: 'east', d: Math.abs(targetX - hw), offset: targetZ },
        ];
        dists.sort((a, b) => a.d - b.d);
        item.wall = dists[0].wall;
        item.wallOffset = dists[0].offset;
      } else {
        item.x = targetX;
        item.z = targetZ;
      }

      clampItemToRoom(item, this.state.room);
      this._applyItemTransformToMesh(item);
      this._updateSelectionGizmo();
      this.callbacks.onItemMoveLive?.(item);
      this.requestRender();
    }
  }

  _handlePointerUp(e) {
    if (this.draggingItemId && e.pointerId === this.activePointerId) {
      const moved = this.dragMoved;
      const id = this.draggingItemId;
      this.draggingItemId = null;
      this.activePointerId = null;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = 'grab';
      if (moved) {
        this.callbacks.onDragEnd?.(id);
      }
      this.requestRender();
      return;
    }

    // Deselect on clean tap/click in empty space
    if (e.target === this.renderer.domElement && !this.draggingItemId) {
      const dist = Math.hypot(
        e.clientX - this.pointerDownClient.x,
        e.clientY - this.pointerDownClient.y
      );
      if (dist < 5) {
        const hit = this._raycastItems(e.clientX, e.clientY);
        if (!hit && this.selectedId !== null) {
          this.selectedId = null;
          this._updateSelectionGizmo();
          this.callbacks.onSelect?.(null);
          this.requestRender();
        }
      }
    }
  }

  handleResize() {
    if (this.disposed || !this.renderer) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;

    this.perspCamera.aspect = aspect;
    this.perspCamera.updateProjectionMatrix();

    const frustum = this._getOrthoFrustumSize();
    this.orthoCamera.left = (-frustum * aspect) / 2;
    this.orthoCamera.right = (frustum * aspect) / 2;
    this.orthoCamera.top = frustum / 2;
    this.orthoCamera.bottom = -frustum / 2;
    this.orthoCamera.updateProjectionMatrix();

    this.renderer.setSize(w, h);
    this.requestRender();
  }

  _getOrthoFrustumSize() {
    if (!this.state) return 7.5;
    return Math.max(this.state.room.width, this.state.room.length) * 1.45;
  }

  setViewMode(mode) {
    this.viewMode = mode === 'top' ? 'top' : '3d';
    if (this.viewMode === 'top') {
      const frustum = this._getOrthoFrustumSize();
      const aspect =
        (this.container.clientWidth || 800) / Math.max(1, this.container.clientHeight || 600);
      this.orthoCamera.left = (-frustum * aspect) / 2;
      this.orthoCamera.right = (frustum * aspect) / 2;
      this.orthoCamera.top = frustum / 2;
      this.orthoCamera.bottom = -frustum / 2;
      this.orthoCamera.zoom = 1;
      this.orthoCamera.position.set(0, 16, 0.001);
      this.orthoCamera.updateProjectionMatrix();

      this.activeCamera = this.orthoCamera;
      this.controls.object = this.orthoCamera;
      this.controls.target.set(0, 0, 0);
      this.controls.enableRotate = false;
      this.controls.screenSpacePanning = true;
      this.controls.minZoom = 0.45;
      this.controls.maxZoom = 4.5;
      this.controls.update();
    } else {
      this.activeCamera = this.perspCamera;
      this.controls.object = this.perspCamera;
      this.controls.enableRotate = true;
      this.controls.screenSpacePanning = false;
      this.controls.target.set(0, (this.state?.room?.height || 2.8) * 0.3, 0);
      this.controls.update();
    }
    this._updateWallCutaway();
    this.requestRender();
  }

  resetCamera() {
    const r = this.state?.room || { width: 5.5, length: 4.8, height: 2.85 };
    const dist = Math.max(r.width, r.length) * 1.18;
    if (this.viewMode === 'top') {
      this.orthoCamera.position.set(0, 16, 0.001);
      this.orthoCamera.zoom = 1;
      this.orthoCamera.updateProjectionMatrix();
      this.controls.target.set(0, 0, 0);
    } else {
      this.perspCamera.position.set(dist * 0.85, dist * 0.72, dist * 0.95);
      this.controls.target.set(0, r.height * 0.3, 0);
    }
    this.controls.update();
    this._updateWallCutaway();
    this.requestRender();
  }

  setSelectedId(id) {
    this.selectedId = id;
    this._updateSelectionGizmo();
    this.requestRender();
  }

  syncState(projectState, selectedId = null) {
    this.state = projectState;
    this.selectedId = selectedId;

    this._rebuildRoom(projectState.room);
    this._rebuildItems(projectState.items, projectState.room);
    this._updateSelectionGizmo();
    this._updateWallCutaway();
    this.requestRender();
  }

  _rebuildRoom(room) {
    disposeObject3D(this.roomGroup);
    this.roomGroup.clear();
    this.walls = {};
    this.ceilingMesh = null;

    const W = room.width;
    const L = room.length;
    const H = room.height;

    // 1. Floor Slab (top at y = 0)
    let floorMap = null;
    let floorRoughness = 0.55;
    const repX = Math.max(1, Math.round(W / 1.4));
    const repY = Math.max(1, Math.round(L / 1.4));

    if (room.floorType === 'wood') {
      floorMap = createWoodTexture(room.floorColor, true, repX, repY);
      floorRoughness = 0.45;
    } else if (room.floorType === 'tile') {
      floorMap = createTileTexture(room.floorColor, repX, repY);
      floorRoughness = 0.32;
    } else if (room.floorType === 'carpet') {
      floorMap = createFabricTexture(room.floorColor, repX * 2, repY * 2);
      floorRoughness = 0.92;
    }

    const floorMat = new THREE.MeshStandardMaterial({
      color: floorMap ? new THREE.Color('#ffffff') : new THREE.Color(room.floorColor),
      map: floorMap,
      roughness: floorRoughness,
      metalness: 0.02,
    });
    const floorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(W + WALL_THICKNESS * 2, 0.08, L + WALL_THICKNESS * 2),
      floorMat
    );
    floorMesh.position.y = -0.04;
    floorMesh.receiveShadow = true;
    this.roomGroup.add(floorMesh);

    // 2. Walls (placed outside interior W x L bounds)
    const wallMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: createPlasterTexture(room.wallColor),
      roughness: 0.88,
      metalness: 0.01,
    });
    const baseboardMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EAE8E2'),
      roughness: 0.55,
    });

    const createWall = (key, w, d, x, z) => {
      const wallGrp = new THREE.Group();
      const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), wallMat);
      wallMesh.position.set(x, H / 2, z);
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      wallGrp.add(wallMesh);

      // Subtle architectural interior baseboard
      const bbW = key === 'north' || key === 'south' ? W : 0.022;
      const bbD = key === 'north' || key === 'south' ? 0.022 : L;
      const bbX =
        key === 'west' ? -W / 2 + 0.011 : key === 'east' ? W / 2 - 0.011 : 0;
      const bbZ =
        key === 'north' ? -L / 2 + 0.011 : key === 'south' ? L / 2 - 0.011 : 0;
      const bb = new THREE.Mesh(new THREE.BoxGeometry(bbW, 0.085, bbD), baseboardMat);
      bb.position.set(bbX, 0.0425, bbZ);
      bb.receiveShadow = true;
      wallGrp.add(bb);

      this.roomGroup.add(wallGrp);
      this.walls[key] = wallGrp;
    };

    createWall('north', W + WALL_THICKNESS * 2, WALL_THICKNESS, 0, -L / 2 - WALL_THICKNESS / 2);
    createWall('south', W + WALL_THICKNESS * 2, WALL_THICKNESS, 0, L / 2 + WALL_THICKNESS / 2);
    createWall('west', WALL_THICKNESS, L, -W / 2 - WALL_THICKNESS / 2, 0);
    createWall('east', WALL_THICKNESS, L, W / 2 + WALL_THICKNESS / 2, 0);

    // 3. Optional Ceiling
    const ceilMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(room.ceilingColor || '#FFFFFF'),
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    this.ceilingMesh = new THREE.Mesh(
      new THREE.BoxGeometry(W + WALL_THICKNESS * 2, 0.08, L + WALL_THICKNESS * 2),
      ceilMat
    );
    this.ceilingMesh.position.y = H + 0.04;
    this.ceilingMesh.receiveShadow = true;
    this.ceilingMesh.visible = Boolean(room.showCeiling) && this.viewMode === '3d';
    this.roomGroup.add(this.ceilingMesh);

    // Adjust shadow camera bounds to fit room snugly
    const bound = Math.max(W, L) * 0.85 + 2;
    this.keyLight.shadow.camera.left = -bound;
    this.keyLight.shadow.camera.right = bound;
    this.keyLight.shadow.camera.top = bound;
    this.keyLight.shadow.camera.bottom = -bound;
    this.keyLight.shadow.camera.updateProjectionMatrix();
  }

  _rebuildItems(items, room) {
    disposeObject3D(this.itemsGroup);
    this.itemsGroup.clear();
    this.itemMeshes.clear();

    for (const item of items) {
      clampItemToRoom(item, room);
      const grp = buildItemGroup(item, this.isSoftwareGl);
      this.itemMeshes.set(item.id, grp);
      this._applyItemTransformToMesh(item, grp);
      this.itemsGroup.add(grp);
    }
  }

  updateSingleItem(item) {
    if (!this.state) return;
    clampItemToRoom(item, this.state.room);
    const oldGrp = this.itemMeshes.get(item.id);
    if (oldGrp) {
      this.itemsGroup.remove(oldGrp);
      disposeObject3D(oldGrp);
    }
    const newGrp = buildItemGroup(item, this.isSoftwareGl);
    this.itemMeshes.set(item.id, newGrp);
    this._applyItemTransformToMesh(item, newGrp);
    this.itemsGroup.add(newGrp);
    this._updateSelectionGizmo();
    this._updateWallCutaway();
    this.requestRender();
  }

  _applyItemTransformToMesh(item, mesh = null) {
    const grp = mesh || this.itemMeshes.get(item.id);
    if (!grp) return;
    const y = item.isOpening ? item.elevation || 0 : 0;
    grp.position.set(item.x, y, item.z);
    grp.rotation.set(0, ((item.rotation || 0) * Math.PI) / 180, 0);
  }

  _updateSelectionGizmo() {
    if (!this.selectedId || !this.state) {
      this.selectionGroup.visible = false;
      return;
    }
    const item = this.state.items.find((i) => i.id === this.selectedId);
    if (!item) {
      this.selectionGroup.visible = false;
      return;
    }

    this.selectionGroup.visible = true;
    const y = item.isOpening ? item.elevation || 0 : 0;
    this.selectionGroup.position.set(item.x, y, item.z);
    this.selectionGroup.rotation.set(0, ((item.rotation || 0) * Math.PI) / 180, 0);

    const pad = 0.04;
    const w = item.width + pad;
    const h = Math.max(0.06, item.height + pad);
    const d = item.depth + pad;

    this.selectionBox.scale.set(w, h, d);
    this.selectionBox.position.y = h / 2;

    this.selectionFootprint.scale.set(w + 0.06, 1, d + 0.06);
    this.selectionFootprint.position.y = item.isOpening ? 0.01 : 0.012;
  }

  _updateWallCutaway() {
    if (!this.state || !this.walls.north) return;

    const showAllWalls = this.viewMode === 'top' || !this.state.room.wallCutaway;

    if (this.ceilingMesh) {
      this.ceilingMesh.visible = Boolean(this.state.room.showCeiling) && this.viewMode === '3d';
    }

    if (showAllWalls) {
      Object.values(this.walls).forEach((w) => {
        w.visible = true;
      });
      this.itemMeshes.forEach((grp, id) => {
        grp.visible = true;
      });
      return;
    }

    // Check if camera is outside each wall and hide only front-blocking walls
    const W = this.state.room.width / 2;
    const L = this.state.room.length / 2;
    const camPos = _vec3.copy(this.perspCamera.position);

    const hiddenWalls = {
      north: camPos.z < -L - 0.15,
      south: camPos.z > L + 0.15,
      west: camPos.x < -W - 0.15,
      east: camPos.x > W + 0.15,
    };

    Object.entries(this.walls).forEach(([key, wallGrp]) => {
      wallGrp.visible = !hiddenWalls[key];
    });

    // Keep openings synced with their wall visibility unless currently selected
    for (const item of this.state.items) {
      if (item.isOpening) {
        const grp = this.itemMeshes.get(item.id);
        if (grp) {
          grp.visible = !hiddenWalls[item.wall] || item.id === this.selectedId;
        }
      }
    }
  }

  _afterDraw(cb) {
    const gl = this.renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  requestRender() {
    if (this.disposed || !this.renderer) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = window.requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;
      this.controls.update();
      this.renderer.render(this.scene, this.activeCamera);
      const done = () => {
        this.renderBusy = false;
        if (this.renderDirty) this.requestRender();
      };
      if (this.isSoftwareGl) this._afterDraw(done);
      else done();
    });
  }

  exportPngDataUrl() {
    if (!this.renderer) return null;
    const prevGizmoVis = this.selectionGroup.visible;
    this.selectionGroup.visible = false;
    this.renderer.render(this.scene, this.activeCamera);
    const url = this.renderer.domElement.toDataURL('image/png');
    this.selectionGroup.visible = prevGizmoVis;
    this.requestRender();
    return url;
  }

  dispose() {
    this.disposed = true;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this._resizeObserver?.disconnect();

    if (this.renderer) {
      const dom = this.renderer.domElement;
      dom.removeEventListener('pointerdown', this._onPointerDown);
      dom.removeEventListener('webglcontextlost', this._onContextLost);
      dom.removeEventListener('webglcontextrestored', this._onContextRestored);
    }

    this.controls?.dispose();
    disposeObject3D(this.roomGroup);
    disposeObject3D(this.itemsGroup);
    disposeObject3D(this.selectionGroup);
    this.envTexture?.dispose();
    disposeAllCachedTextures();
    this.renderer?.dispose();
  }
}
