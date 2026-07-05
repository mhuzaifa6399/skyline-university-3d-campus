// ===== BUILDING DATA =====
const buildingsData = [
  {
    id: "admin",
    name: "Main Administration Block",
    position: { x: 0, y: 1, z: -8 },
    size: { w: 6, h: 4, d: 4 },
    color: 0xB0BEC5,
    department: "Administration",
    programs: ["Admissions Office"],
    description: "The main administration block, home to admissions and student affairs."
  },
  {
    id: "cs",
    name: "Computer Science & IT",
    position: { x: -10, y: 1.5, z: 0 },
    size: { w: 5, h: 5, d: 5 },
    color: 0x4A90D9,
    department: "Computer Science",
    programs: ["BS Computer Science", "BS Software Engineering"],
    description: "Home to the Computer Science and IT departments, with modern labs."
  },
  {
    id: "engineering",
    name: "Engineering Building",
    position: { x: 10, y: 1.5, z: 0 },
    size: { w: 5, h: 5, d: 5 },
    color: 0xE07A5F,
    department: "Engineering",
    programs: ["BS Electrical Engineering", "BS Mechanical Engineering"],
    description: "State-of-the-art engineering labs and workshops."
  },
  {
    id: "business",
    name: "Business School",
    position: { x: -10, y: 1.5, z: 12 },
    size: { w: 5, h: 5, d: 5 },
    color: 0x81B29A,
    department: "Business",
    programs: ["BBA", "BS Economics"],
    description: "The Business School, offering programs in management and economics."
  },
  {
    id: "library",
    name: "Library",
    position: { x: 10, y: 1, z: 12 },
    size: { w: 5, h: 3, d: 5 },
    color: 0xF2CC8F,
    department: null,
    programs: [],
    description: "A quiet space with thousands of books and study rooms."
  },
  {
    id: "hub",
    name: "Student Hub",
    position: { x: 0, y: 0.75, z: 6 },
    size: { w: 4, h: 1.5, d: 4 },
    color: 0x9B5DE5,
    department: null,
    programs: [],
    description: "The social hub of campus — cafeteria, lounge, and event space."
  }
];

// ===== EVENT DATA =====
const eventsData = [
  {
    buildingId: "cs",
    title: "AI & Robotics Expo",
    date: "August 12, 2026",
    description: "Live demos of student AI and robotics projects, open to all visitors."
  },
  {
    buildingId: "business",
    title: "Career Fair 2026",
    date: "August 20, 2026",
    description: "Meet recruiters from top companies and explore internship opportunities."
  },
  {
    buildingId: "hub",
    title: "Freshman Orientation",
    date: "September 1, 2026",
    description: "Welcome event for new students — campus tour, club sign-ups, and free food."
  }
];

let eventMarkers = [];

// ===== THREE.JS SCENE SETUP =====
let scene, camera, renderer, controls;
let buildingMeshes = [];
let raycaster, mouse;

function initScene() {
  const canvas = document.getElementById('three-canvas');
  const container = document.getElementById('canvas-container');

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB);
  scene.fog = new THREE.Fog(0x87CEEB, 40, 90);

  camera = new THREE.PerspectiveCamera(
    50,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
  );
  camera.position.set(0, 20, 30);

  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfff4e0, 1);
  dirLight.position.set(25, 35, 15);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.left = -40;
  dirLight.shadow.camera.right = 40;
  dirLight.shadow.camera.top = 40;
  dirLight.shadow.camera.bottom = -40;
  scene.add(dirLight);

  const groundGeo = new THREE.PlaneGeometry(80, 80);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x7cb342, roughness: 1 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const plazaGeo = new THREE.CircleGeometry(9, 32);
  const plazaMat = new THREE.MeshStandardMaterial({ color: 0xd7ccc8, roughness: 0.9 });
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = 0.01;
  plaza.receiveShadow = true;
  scene.add(plaza);

  buildingsData.forEach(function (data) {
    const dist = Math.sqrt(data.position.x ** 2 + data.position.z ** 2);
    const pathGeo = new THREE.PlaneGeometry(2, dist);
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xbcaaa4, roughness: 0.9 });
    const path = new THREE.Mesh(pathGeo, pathMat);
    path.rotation.x = -Math.PI / 2;
    path.rotation.z = -Math.atan2(data.position.x, data.position.z);
    path.position.set(data.position.x / 2, 0.005, data.position.z / 2);
    path.receiveShadow = true;
    scene.add(path);
  });

  buildingsData.forEach(function (data) {
    const buildingGroup = createBuilding(data);
    buildingGroup.userData = data;
    scene.add(buildingGroup);
    buildingMeshes.push(buildingGroup);
  });

  eventsData.forEach(function (event) {
    const building = buildingsData.find(function (b) { return b.id === event.buildingId; });
    if (building) {
      const marker = createEventMarker(event, building);
      scene.add(marker);
      eventMarkers.push(marker);
    }
  });

  const treePositions = [
    [-20, 0, -15], [20, 0, -15], [-22, 0, 8], [22, 0, 8],
    [-15, 0, 20], [15, 0, 20], [-25, 0, -5], [25, 0, -5],
    [0, 0, -20], [-5, 0, 22], [5, 0, 22]
  ];
  treePositions.forEach(function (pos) {
    const tree = createTree();
    tree.position.set(pos[0], pos[1], pos[2]);
    scene.add(tree);
  });

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.minDistance = 10;
  controls.maxDistance = 60;

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  canvas.addEventListener('click', onCanvasClick);
  window.addEventListener('resize', onWindowResize);

  animate();
}

function createBuilding(data) {
  const group = new THREE.Group();

  const bodyGeo = new THREE.BoxGeometry(data.size.w, data.size.h, data.size.d);
  const bodyMat = new THREE.MeshStandardMaterial({ color: data.color, roughness: 0.7 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = data.position.y;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const roofGeo = new THREE.BoxGeometry(data.size.w + 0.4, 0.3, data.size.d + 0.4);
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x37474F, roughness: 0.6 });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = data.position.y + data.size.h / 2 + 0.15;
  roof.castShadow = true;
  group.add(roof);

  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xE1F5FE,
    emissive: 0x81D4FA,
    emissiveIntensity: 0.3
  });
  const winCols = Math.floor(data.size.w) - 1;
  const winRows = Math.floor(data.size.h / 1.2);
  const winSize = 0.5;

  for (let r = 0; r < winRows; r++) {
    for (let c = 0; c < winCols; c++) {
      const winGeo = new THREE.PlaneGeometry(winSize, winSize);
      const win = new THREE.Mesh(winGeo, windowMat);
      const xOffset = -data.size.w / 2 + 1 + c * 1.1;
      const yOffset = data.position.y - data.size.h / 2 + 1 + r * 1.2;
      win.position.set(xOffset, yOffset, data.size.d / 2 + 0.01);
      group.add(win);
    }
  }

  const label = createLabel(data.name);
  label.position.set(0, data.position.y + data.size.h / 2 + 1.2, 0);
  group.add(label);

  group.position.set(data.position.x, 0, data.position.z);
  return group;
}

function createTree() {
  const group = new THREE.Group();

  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.25, 1.2, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6D4C41 });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.6;
  trunk.castShadow = true;
  group.add(trunk);

  const leavesGeo = new THREE.ConeGeometry(1.1, 2.2, 8);
  const leavesMat = new THREE.MeshStandardMaterial({ color: 0x2E7D32 });
  const leaves = new THREE.Mesh(leavesGeo, leavesMat);
  leaves.position.y = 2;
  leaves.castShadow = true;
  group.add(leaves);

  return group;
}

function createLabel(text) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 256;
  canvas.height = 64;

  ctx.fillStyle = 'rgba(26, 42, 74, 0.85)';
  ctx.roundRect ? ctx.roundRect(0, 0, canvas.width, canvas.height, 12) : ctx.rect(0, 0, canvas.width, canvas.height);
  ctx.fill();

  ctx.font = 'bold 28px Arial';
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(4, 1, 1);
  return sprite;
}

function createEventMarker(eventData, buildingData) {
  const group = new THREE.Group();

  const sphereGeo = new THREE.SphereGeometry(0.35, 16, 16);
  const sphereMat = new THREE.MeshStandardMaterial({
    color: 0xFF5252,
    emissive: 0xFF5252,
    emissiveIntensity: 0.6
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  group.add(sphere);

  const label = createLabel('📅 ' + eventData.title);
  label.position.y = 1;
  label.scale.set(3.5, 0.9, 1);
  group.add(label);

  group.position.set(
    buildingData.position.x,
    buildingData.position.y + buildingData.size.h / 2 + 2.5,
    buildingData.position.z
  );
  group.userData = eventData;

  return group;
}

function onCanvasClick(event) {
  const container = document.getElementById('canvas-container');
  const rect = container.getBoundingClientRect();

  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(buildingMeshes.concat(eventMarkers), true);

  if (intersects.length > 0) {
    let obj = intersects[0].object;
    while (obj.parent && !obj.userData.id && !obj.userData.title) {
      obj = obj.parent;
    }
    if (obj.userData.title) {
      showEventInfo(obj.userData);
    } else if (obj.userData.id) {
      showBuildingInfo(obj.userData);
    }
  }
}

function onWindowResize() {
  const container = document.getElementById('canvas-container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

// ===== BUILDING INFO PANEL =====
let currentBuildingData = null;

function showBuildingInfo(data) {
  currentBuildingData = data;

  document.getElementById('info-name').textContent = data.name;
  document.getElementById('info-department').textContent = data.department || 'General Facility';
  document.getElementById('info-description').textContent = data.description;

  const programsList = document.getElementById('info-programs');
  programsList.innerHTML = '';
  data.programs.forEach(function (prog) {
    const li = document.createElement('li');
    li.textContent = prog;
    programsList.appendChild(li);
  });

  const viewDetailsBtn = document.getElementById('view-details-btn');
  viewDetailsBtn.style.display = data.department ? 'block' : 'none';

  document.getElementById('building-info-panel').classList.remove('hidden');
}

// Keep track of which building's "Apply Now" was clicked
let selectedDepartmentForApply = null;

document.getElementById('apply-btn').addEventListener('click', function () {
  const currentDept = document.getElementById('info-department').textContent;
  selectedDepartmentForApply = currentDept;

  showPage('admission');

  const deptSelect = document.getElementById('department-select');
  const optionExists = Array.from(deptSelect.options).some(function (opt) {
    return opt.value === selectedDepartmentForApply;
  });

  if (optionExists) {
    deptSelect.value = selectedDepartmentForApply;
  } else {
    deptSelect.value = '';
  }
});

// ===== VIEW FULL DETAILS -> DEPARTMENT PAGE =====
document.getElementById('view-details-btn').addEventListener('click', function () {
  if (!currentBuildingData) return;

  document.getElementById('dept-title').textContent = currentBuildingData.name;
  document.getElementById('dept-description').textContent = currentBuildingData.description;

  const deptProgramsList = document.getElementById('dept-programs');
  deptProgramsList.innerHTML = '';
  currentBuildingData.programs.forEach(function (prog) {
    const li = document.createElement('li');
    li.textContent = prog;
    deptProgramsList.appendChild(li);
  });

  const deptImage = document.getElementById('dept-image');
  deptImage.style.display = 'none';

  showPage('department');
});

// ===== DEPARTMENT PAGE "APPLY" BUTTON =====
document.getElementById('dept-apply-btn').addEventListener('click', function () {
  if (!currentBuildingData) return;

  showPage('admission');

  const deptSelect = document.getElementById('department-select');
  const optionExists = Array.from(deptSelect.options).some(function (opt) {
    return opt.value === currentBuildingData.department;
  });
  deptSelect.value = optionExists ? currentBuildingData.department : '';
});

// ===== EVENT INFO PANEL =====
function showEventInfo(eventData) {
  document.getElementById('info-name').textContent = eventData.title;
  document.getElementById('info-department').textContent = eventData.date;
  document.getElementById('info-description').textContent = eventData.description;

  const programsList = document.getElementById('info-programs');
  programsList.innerHTML = '';

  document.getElementById('building-info-panel').classList.remove('hidden');
}

document.getElementById('close-panel').addEventListener('click', function () {
  document.getElementById('building-info-panel').classList.add('hidden');
});

// ===== PAGE NAVIGATION =====
const navLinks = document.querySelectorAll('.nav-links a');
const pages = document.querySelectorAll('.page');

function showPage(pageId) {
  pages.forEach(function (page) {
    page.classList.remove('active');
  });

  const targetPage = document.getElementById(pageId + '-page');
  if (targetPage) {
    targetPage.classList.add('active');
  }

  if (pageId === 'campus' && typeof onWindowResize === 'function') {
    setTimeout(onWindowResize, 50);
  }
}

navLinks.forEach(function (link) {
  link.addEventListener('click', function (event) {
    event.preventDefault();
    const page = link.getAttribute('data-page');
    showPage(page);
  });
});

const exploreBtn = document.getElementById('explore-btn');
if (exploreBtn) {
  exploreBtn.addEventListener('click', function () {
    showPage('campus');
  });
}

// ===== PROGRAM FILTER =====
const programFilter = document.getElementById('program-filter');

programFilter.addEventListener('change', function () {
  const selectedProgram = programFilter.value;

  buildingMeshes.forEach(function (buildingGroup) {
    const data = buildingGroup.userData;
    const matches = selectedProgram === 'all' || data.department === selectedProgram;
    const targetOpacity = matches ? 1 : 0.25;

    buildingGroup.traverse(function (child) {
      if (child.isMesh) {
        child.material.transparent = true;
        child.material.opacity = targetOpacity;
        child.material.depthWrite = matches;
        child.material.needsUpdate = true;
      }
    });
  });
});

// ===== VIRTUAL TOUR =====
let tourRunning = false;

function startVirtualTour() {
  if (tourRunning) return;
  tourRunning = true;

  const tourBtn = document.getElementById('tour-btn');
  tourBtn.disabled = true;
  tourBtn.textContent = 'Tour in progress...';

  controls.enabled = false;

  const timeline = gsap.timeline({
    onComplete: function () {
      tourRunning = false;
      tourBtn.disabled = false;
      tourBtn.textContent = 'Start Virtual Tour';
      controls.enabled = true;
    }
  });

  buildingsData.forEach(function (data) {
    const camTarget = {
      x: data.position.x + 8,
      y: data.position.y + 6,
      z: data.position.z + 10
    };

    timeline.to(camera.position, {
      x: camTarget.x,
      y: camTarget.y,
      z: camTarget.z,
      duration: 2.5,
      ease: 'power2.inOut',
      onUpdate: function () {
        camera.lookAt(data.position.x, data.position.y, data.position.z);
      }
    });

    timeline.to({}, { duration: 2 });
  });

  timeline.to(camera.position, {
    x: 0,
    y: 20,
    z: 30,
    duration: 2.5,
    ease: 'power2.inOut',
    onUpdate: function () {
      camera.lookAt(0, 0, 0);
    }
  });
}

document.getElementById('tour-btn').addEventListener('click', startVirtualTour);

// ===== ADMISSION FORM SUBMISSION =====
const admissionForm = document.getElementById('admission-form');

admissionForm.addEventListener('submit', function (event) {
  event.preventDefault();

  const fullName = document.getElementById('full-name').value;
  const email = document.getElementById('email').value;
  const phone = document.getElementById('phone').value;
  const department = document.getElementById('department-select').value;
  const message = document.getElementById('message').value;

  console.log('Application submitted:', { fullName, email, phone, department, message });

  const successMsg = document.getElementById('form-success');
  successMsg.classList.remove('hidden');

  admissionForm.reset();

  setTimeout(function () {
    successMsg.classList.add('hidden');
  }, 4000);
});

// Initialize the 3D scene once the page loads
initScene();