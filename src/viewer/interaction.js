import * as THREE from 'three';

export class InteractionManager {
  constructor(camera, domElement, buildingBuilder, clashManager) {
    this.camera = camera;
    this.domElement = domElement;
    this.building = buildingBuilder;
    this.clashManager = clashManager;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hoveredObject = null;
    this.selectedObject = null;

    // Selection highlight helper
    this.selectionBox = new THREE.BoxHelper(new THREE.Mesh(), 0xFBBF24);
    this.selectionBox.visible = false;
    this.selectionBox.material.depthTest = false;
    this.selectionBox.material.transparent = true;
    this.selectionBox.material.opacity = 0.9;
    this.building.root.add(this.selectionBox);

    this.onElementSelected = null;
    this.onClashSelected = null;
    this.onDeselected = null;

    this.isDragging = false;
    this.pointerDownPos = { x: 0, y: 0 };

    this.initEvents();
  }

  initEvents() {
    this.domElement.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.isDragging = false;
    });

    this.domElement.addEventListener('pointermove', (e) => {
      const dx = Math.abs(e.clientX - this.pointerDownPos.x);
      const dy = Math.abs(e.clientY - this.pointerDownPos.y);
      if (dx > 4 || dy > 4) {
        this.isDragging = true;
      }
      this.updateMouse(e);
      this.handleHover();
    });

    this.domElement.addEventListener('pointerup', (e) => {
      if (!this.isDragging) {
        this.handleClick();
      }
    });
  }

  updateMouse(e) {
    const rect = this.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  handleHover() {
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // 1. Check clash markers first
    const clashHits = this.raycaster.intersectObjects(this.clashManager.clashGroup.children, true);
    if (clashHits.length > 0) {
      this.domElement.style.cursor = 'pointer';
      return;
    }

    // 2. Check building elements
    const hits = this.raycaster.intersectObjects(this.building.root.children, true);
    const validHits = this.getValidHits(hits);

    if (validHits.length > 0) {
      this.domElement.style.cursor = 'pointer';
      this.hoveredObject = validHits[0].object;
    } else {
      this.domElement.style.cursor = 'grab';
      this.hoveredObject = null;
    }
  }

  getValidHits(hits) {
    const isStoreyIsolated = this.building.currentStorey !== 'all';
    const activeStorey = isStoreyIsolated ? parseInt(this.building.currentStorey, 10) : null;

    const elementHits = hits.filter((h) => (
      h.object !== this.selectionBox &&
      h.object.visible &&
      h.object.userData &&
      h.object.userData.name
    ));

    if (isStoreyIsolated) {
      // In isolated mode, only allow inspecting elements on the active storey
      return elementHits.filter((h) => h.object.userData.storey === activeStorey);
    }

    return elementHits;
  }

  handleClick() {
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // 1. Check Clash markers
    const clashHits = this.raycaster.intersectObjects(this.clashManager.clashGroup.children, true);
    if (clashHits.length > 0) {
      let rootClash = clashHits[0].object;
      while (rootClash.parent && !rootClash.userData.isClashMarker) {
        rootClash = rootClash.parent;
      }
      if (rootClash && rootClash.userData.data) {
        const data = rootClash.userData.data;
        this.selectClash(data);
        return;
      }
    }

    // 2. Check Building Elements
    const hits = this.raycaster.intersectObjects(this.building.root.children, true);
    const validHits = this.getValidHits(hits);

    if (validHits.length > 0) {
      const targetMesh = validHits[0].object;
      this.selectElement(targetMesh);
    } else {
      this.deselect();
    }
  }

  update() {
    if (this.selectedObject && this.selectionBox.visible) {
      this.selectionBox.update();
    }
  }

  selectElement(mesh) {
    this.selectedObject = mesh;
    this.selectionBox.setFromObject(mesh);
    this.selectionBox.visible = true;

    if (this.onElementSelected && mesh.userData) {
      this.onElementSelected(mesh.userData);
    }
  }

  selectClash(clashData) {
    this.selectionBox.visible = false;
    this.selectedObject = null;

    if (this.onClashSelected) {
      this.onClashSelected(clashData);
    }
  }

  deselect() {
    this.selectedObject = null;
    this.selectionBox.visible = false;

    if (this.onDeselected) {
      this.onDeselected();
    }
  }
}
