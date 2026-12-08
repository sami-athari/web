import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Navigation
const menuButton = $("#mobileMenu");
const navigation = $("#mainNav");

menuButton?.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

$$(".topbar nav a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

// 2D technique demonstrations
const canvas2D = $("#twoDCanvas");
const ctx2D = canvas2D?.getContext("2d");
const techniques = {
  frame: {
    title: "Frame by Frame Animation",
    text: "Setiap frame memiliki gambar yang sedikit berbeda. Ketika ditampilkan secara berurutan, perubahan tersebut terlihat sebagai gerakan.",
    hint: "Amati bola yang naik dan turun pada setiap frame.",
    question: "Bagaimana gerakan frame by frame dibuat?",
    answers: ["Mengubah gambar di setiap frame", "Mengubah ukuran layar", "Menambahkan satu gambar diam"],
    correct: 0
  },
  motion: {
    title: "Motion Tweening",
    text: "Tentukan posisi awal dan akhir objek. Aplikasi animasi mengisi perubahan posisi di antara kedua keyframe secara otomatis.",
    hint: "Bola bergerak mulus di antara dua keyframe.",
    question: "Apa yang biasanya ditentukan animator dalam motion tween?",
    answers: ["Posisi awal dan akhir objek", "Setiap piksel pada layar", "Warna latar saja"],
    correct: 0
  },
  shape: {
    title: "Shape Tweening",
    text: "Shape tween mengubah bentuk satu objek menjadi bentuk lain secara bertahap, misalnya lingkaran menjadi persegi.",
    hint: "Perhatikan bentuk lingkaran yang berubah menjadi persegi.",
    question: "Apa yang berubah dalam shape tween?",
    answers: ["Bentuk objek", "Ukuran layar", "Jumlah layer aplikasi"],
    correct: 0
  },
  path: {
    title: "Path Animation",
    text: "Objek bergerak mengikuti lintasan yang ditentukan. Lintasan dapat berupa garis, kurva, atau jalur yang dibuat animator.",
    hint: "Bola mengikuti lintasan melengkung.",
    question: "Apa yang menentukan arah gerak pada path animation?",
    answers: ["Lintasan yang diikuti objek", "Resolusi kanvas", "Jumlah warna"],
    correct: 0
  },
  cell: {
    title: "Cell Animation",
    text: "Ilustrasi pada layer transparan yang terpisah memungkinkan karakter dan latar dikelola sendiri, sementara hanya bagian bergerak yang perlu digambar ulang.",
    hint: "Setiap posisi menunjukkan gambar pada layer yang berbeda.",
    question: "Apa manfaat memisahkan gambar ke layer?",
    answers: ["Mengelola bagian gambar secara terpisah", "Menghapus kebutuhan akan frame", "Membuat animasi menjadi 3D"],
    correct: 0
  }
};

let activeTechnique = "frame";
let animationTime = 0;

function drawBall(x, y, radius = 23) {
  if (!ctx2D) return;
  ctx2D.beginPath();
  ctx2D.ellipse(x, 270, radius * 1.1, 6, 0, 0, Math.PI * 2);
  ctx2D.fillStyle = "rgba(60,100,150,.15)";
  ctx2D.fill();
  ctx2D.beginPath();
  ctx2D.arc(x, y, radius, 0, Math.PI * 2);
  ctx2D.fillStyle = "#80a6d5";
  ctx2D.fill();
  ctx2D.beginPath();
  ctx2D.arc(x - radius * .32, y - radius * .32, radius * .25, 0, Math.PI * 2);
  ctx2D.fillStyle = "rgba(255,255,255,.65)";
  ctx2D.fill();
}

function draw2D() {
  if (!ctx2D || !canvas2D) return;
  const { width, height } = canvas2D;
  ctx2D.clearRect(0, 0, width, height);
  ctx2D.fillStyle = "#eaf2fb";
  ctx2D.fillRect(0, 0, width, height);
  ctx2D.strokeStyle = "#c5d9ec";
  ctx2D.lineWidth = 2;
  ctx2D.beginPath();
  ctx2D.moveTo(0, 270);
  ctx2D.lineTo(width, 270);
  ctx2D.stroke();

  const progress = (animationTime % 180) / 180;
  if (activeTechnique === "motion") {
    const eased = progress * progress * (3 - 2 * progress);
    const x = 70 + eased * (width - 140);
    ctx2D.setLineDash([6, 8]);
    ctx2D.strokeStyle = "#abc2de";
    ctx2D.beginPath();
    ctx2D.moveTo(70, 165);
    ctx2D.lineTo(width - 70, 165);
    ctx2D.stroke();
    ctx2D.setLineDash([]);
    drawBall(x, 165);
  } else if (activeTechnique === "shape") {
    const morph = (Math.sin(animationTime * .035) + 1) / 2;
    const size = 48;
    const radius = (size / 2) * (1 - morph);
    const x = width / 2 - size / 2;
    const y = 160 - size / 2;
    ctx2D.beginPath();
    ctx2D.roundRect(x, y, size, size, radius);
    ctx2D.fillStyle = "#80a6d5";
    ctx2D.fill();
    ctx2D.beginPath();
    ctx2D.arc(x + 15, y + 14, 6, 0, Math.PI * 2);
    ctx2D.fillStyle = "rgba(255,255,255,.65)";
    ctx2D.fill();
  } else if (activeTechnique === "path") {
    const x = 60 + progress * (width - 120);
    const y = 165 - Math.sin(progress * Math.PI * 2) * 70;
    ctx2D.strokeStyle = "#abc2de";
    ctx2D.lineWidth = 3;
    ctx2D.beginPath();
    for (let i = 0; i <= 80; i++) {
      const t = i / 80;
      const pathX = 60 + t * (width - 120);
      const pathY = 165 - Math.sin(t * Math.PI * 2) * 70;
      if (i === 0) ctx2D.moveTo(pathX, pathY);
      else ctx2D.lineTo(pathX, pathY);
    }
    ctx2D.stroke();
    drawBall(x, y);
  } else if (activeTechnique === "cell") {
    const frame = Math.floor(animationTime / 12) % 5;
    for (let i = 0; i < 5; i++) {
      const x = 130 + i * 125;
      ctx2D.fillStyle = "rgba(255,255,255,.65)";
      ctx2D.fillRect(x - 35, 115, 70, 100);
      drawBall(x, i === frame ? 150 : 185, 16);
    }
  } else {
    drawBall(width / 2, 115 + Math.abs(Math.sin(animationTime * .04)) * 95);
  }

  animationTime++;
  requestAnimationFrame(draw2D);
}

function setTechnique(name) {
  const technique = techniques[name];
  if (!technique) return;
  activeTechnique = name;
  animationTime = 0;
  $("#twoDTitle").textContent = technique.title;
  $("#twoDText").textContent = technique.text;
  $("#twoDHint").textContent = technique.hint;
  const techniqueTag = $("#twoDTag");
  if (techniqueTag) {
    techniqueTag.textContent = `TECHNIQUE ${String(Object.keys(techniques).indexOf(name) + 1).padStart(2, "0")}`;
  }
  $("#twoDQuestion").textContent = technique.question;
  const answers = $("#twoDAnswers");
  answers.replaceChildren(...technique.answers.map((answer, index) => {
    const button = document.createElement("button");
    button.textContent = answer;
    button.dataset.correct = String(index === technique.correct);
    return button;
  }));
  $("#twoDFeedback").textContent = "";
  $$("#twoDTopics [data-topic]").forEach(button => {
    const isActive = button.dataset.topic === name;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

$$("[data-topic]").forEach(button => {
  button.addEventListener("click", () => setTechnique(button.dataset.topic));
});

$("#twoDAnswers")?.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  $$("#twoDAnswers button").forEach(item => item.classList.remove("correct", "wrong"));
  const correct = button.dataset.correct === "true";
  button.classList.add(correct ? "correct" : "wrong");
  $("#twoDFeedback").textContent = correct
    ? "Benar! Jawaban kamu tepat."
    : "Belum tepat. Coba perhatikan demonstrasinya.";
  $("#twoDFeedback").style.color = correct ? "#57966b" : "#c56f6f";
});

draw2D();

// Shared Three.js scene helpers
function createScene(elementId, background = 0xe5effa, targetY = .8) {
  const element = document.getElementById(elementId);
  if (!element) return null;

  try {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(background);
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    camera.position.set(4, 3.2, 6);
    camera.lookAt(0, targetY, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    element.prepend(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, targetY, 0);
    controls.enableDamping = true;
    controls.dampingFactor = .06;
    controls.minDistance = 3;
    controls.maxDistance = 12;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8798ad, 2));
    const light = new THREE.DirectionalLight(0xffffff, 2.4);
    light.position.set(4, 7, 5);
    light.castShadow = true;
    scene.add(light);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({ color: 0xe0eaf5, roughness: .9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -.04;
    ground.receiveShadow = true;
    scene.add(ground);
    const grid = new THREE.GridHelper(20, 20, 0x9cb4d1, 0xc4d4e8);
    grid.position.y = -.025;
    scene.add(grid);

    const resize = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    return { element, scene, camera, renderer, controls, light, resize };
  } catch (error) {
    console.error(`Unable to create the 3D viewport "${elementId}".`, error);
    const message = document.createElement("p");
    message.className = "model-status";
    message.textContent = "3D tidak tersedia di browser ini. Coba aktifkan WebGL atau gunakan browser terbaru.";
    element.prepend(message);
    return null;
  }
}

function createObject(type, detail = 32, color = 0x83a9d5) {
  const segments = Math.max(8, Math.floor(detail));
  let geometry;
  switch (type) {
    case "sphere":
      geometry = new THREE.SphereGeometry(.8, segments, segments);
      break;
    case "cylinder":
      geometry = new THREE.CylinderGeometry(.65, .65, 1.4, segments);
      break;
    case "cone":
      geometry = new THREE.ConeGeometry(.8, 1.5, segments);
      break;
    case "torus":
      geometry = new THREE.TorusGeometry(.62, .23, Math.max(6, Math.floor(segments / 2)), segments);
      break;
    default:
      geometry = new THREE.BoxGeometry(1.3, 1.3, 1.3, 1, 1, 1);
  }
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: .38,
    metalness: .12
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.position.y = type === "torus" ? .9 : .8;
  return mesh;
}

function replaceObject(app, previous, type, detail, color) {
  if (previous) {
    app.scene.remove(previous);
    previous.geometry.dispose();
    previous.material.dispose();
  }
  const next = createObject(type, detail, color);
  app.scene.add(next);
  return next;
}

function animateScene(app, update = () => {}) {
  if (!app) return;
  const loop = time => {
    update(time);
    app.controls.update();
    app.renderer.render(app.scene, app.camera);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// 3D learning viewport
const learningApp = createScene("learningViewport");
let learningObject = null;
if (learningApp) {
  learningObject = createObject("box");
  learningApp.scene.add(learningObject);
  animateScene(learningApp);
  $$("[data-primitive]").forEach(button => {
    button.addEventListener("click", () => {
      learningObject = replaceObject(learningApp, learningObject, button.dataset.primitive);
      $$("[data-primitive]").forEach(item => item.classList.toggle("active", item === button));
    });
  });
  $("#learnScale")?.addEventListener("input", event => {
    learningObject.scale.setScalar(Number(event.target.value));
  });
  $("#learnRotate")?.addEventListener("input", event => {
    learningObject.rotation.y = THREE.MathUtils.degToRad(Number(event.target.value));
  });
}

// Character animation viewport
function createCharacter() {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xd5a17e, roughness: .75 });
  const shirt = new THREE.MeshStandardMaterial({ color: 0x779bc5, roughness: .85 });
  const pants = new THREE.MeshStandardMaterial({ color: 0x384b66, roughness: .9 });
  const hair = new THREE.MeshStandardMaterial({ color: 0x29252a, roughness: .9 });
  const addPart = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };

  addPart(new THREE.CapsuleGeometry(.31, .7, 8, 16), shirt, 0, 1.45, 0);
  addPart(new THREE.CylinderGeometry(.09, .11, .18, 24), skin, 0, 2.03, 0);
  addPart(new THREE.SphereGeometry(.25, 32, 32), skin, 0, 2.32, 0);
  addPart(new THREE.SphereGeometry(.26, 24, 24, 0, Math.PI * 2, 0, Math.PI * .55), hair, 0, 2.37, 0);
  const eye = new THREE.MeshStandardMaterial({ color: 0x29252a });
  addPart(new THREE.SphereGeometry(.025, 12, 12), eye, -.09, 2.34, .22);
  addPart(new THREE.SphereGeometry(.025, 12, 12), eye, .09, 2.34, .22);

  const leftArm = addPart(new THREE.CapsuleGeometry(.085, .45, 6, 12), shirt, -.4, 1.55, 0);
  const rightArm = addPart(new THREE.CapsuleGeometry(.085, .45, 6, 12), shirt, .4, 1.55, 0);
  leftArm.rotation.z = -.15;
  rightArm.rotation.z = .15;
  addPart(new THREE.SphereGeometry(.09, 16, 16), skin, -.43, 1.25, 0);
  addPart(new THREE.SphereGeometry(.09, 16, 16), skin, .43, 1.25, 0);
  const leftLeg = addPart(new THREE.CapsuleGeometry(.12, .65, 6, 12), pants, -.16, .55, 0);
  const rightLeg = addPart(new THREE.CapsuleGeometry(.12, .65, 6, 12), pants, .16, .55, 0);
  const shoes = new THREE.MeshStandardMaterial({ color: 0xf4f4f4 });
  addPart(new THREE.BoxGeometry(.22, .12, .38), shoes, -.16, .1, .08);
  addPart(new THREE.BoxGeometry(.22, .12, .38), shoes, .16, .1, .08);
  return { group, leftArm, rightArm, leftLeg, rightLeg };
}

const characterApp = createScene("characterViewport", 0xe3edf9, 1.2);
let character = null;
let characterMotion = "idle";
if (characterApp) {
  character = createCharacter();
  characterApp.scene.add(character.group);
  $("#characterStatus")?.remove();
  animateScene(characterApp, time => {
    const phase = time * .004;
    const { leftArm, rightArm, leftLeg, rightLeg, group } = character;
    if (characterMotion === "walk") {
      leftLeg.rotation.x = Math.sin(phase) * .55;
      rightLeg.rotation.x = -Math.sin(phase) * .55;
      leftArm.rotation.x = -Math.sin(phase) * .4;
      rightArm.rotation.x = Math.sin(phase) * .4;
      group.position.y = Math.abs(Math.sin(phase * 2)) * .045;
    } else {
      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;
      leftArm.rotation.set(0, 0, -.15);
      rightArm.rotation.set(0, 0, .15);
      group.position.y = 0;
    }
  });
}

$$("[data-human-motion]").forEach(button => {
  button.addEventListener("click", () => {
    characterMotion = button.dataset.humanMotion;
    $$("[data-human-motion]").forEach(item => item.classList.toggle("active", item === button));
  });
});

// Modelling lab controls
const modelApp = createScene("modelViewport");
let modelObject = null;
if (modelApp) {
  modelObject = createObject("box");
  modelApp.scene.add(modelObject);
  animateScene(modelApp);
  $$("[data-lab-object]").forEach(button => {
    button.addEventListener("click", () => {
      modelObject = replaceObject(modelApp, modelObject, button.dataset.labObject);
      $$("[data-lab-object]").forEach(item => item.classList.toggle("active", item === button));
      $("#labMove").value = "0";
      $("#labRotation").value = "25";
      $("#labScale").value = "1";
      modelObject.rotation.y = THREE.MathUtils.degToRad(25);
    });
  });
  $("#labMove")?.addEventListener("input", event => {
    modelObject.position.y = .8 + Number(event.target.value);
  });
  $("#labRotation")?.addEventListener("input", event => {
    modelObject.rotation.y = THREE.MathUtils.degToRad(Number(event.target.value));
  });
  $("#labScale")?.addEventListener("input", event => {
    modelObject.scale.setScalar(Number(event.target.value));
  });
  $("#resetLab")?.addEventListener("click", () => {
    modelObject.position.y = .8;
    modelObject.rotation.set(0, 0, 0);
    modelObject.scale.setScalar(1);
    $("#labMove").value = "0";
    $("#labRotation").value = "0";
    $("#labScale").value = "1";
  });
}

// Production and rendering workspace
const productionApp = createScene("productionViewport");
let productionObject = null;
let productionType = "box";
let productionDetail = 32;
let productionParticles = null;

if (productionApp) {
  productionObject = createObject(productionType, productionDetail, $("#materialColor").value);
  productionApp.scene.add(productionObject);
  animateScene(productionApp, time => {
    productionObject.rotation.y += .005;
    if (productionParticles) productionParticles.rotation.y = time * .00012;
  });

  $$("[data-prod-object]").forEach(button => {
    button.addEventListener("click", () => {
      productionType = button.dataset.prodObject;
      productionObject = replaceObject(productionApp, productionObject, productionType, productionDetail, $("#materialColor").value);
      $$("[data-prod-object]").forEach(item => item.classList.toggle("active", item === button));
      productionObject.scale.setScalar(Number($("#prodScale").value));
    });
  });

  const updateProductionGeometry = () => {
    productionDetail = Number($("#detailControl").value);
    $("#detailOut").value = String(productionDetail);
    $("#detailOut").textContent = String(productionDetail);
    productionObject = replaceObject(productionApp, productionObject, productionType, productionDetail, $("#materialColor").value);
    productionObject.scale.setScalar(Number($("#prodScale").value));
    applyProductionMaterial();
  };

  function applyProductionMaterial() {
    if (!productionObject) return;
    const material = productionObject.material;
    material.color.set($("#materialColor").value);
    material.metalness = Number($("#metalControl").value) / 100;
    material.roughness = .65 - material.metalness * .4;
    material.wireframe = $("#wireEffect").checked;
    material.emissive.set($("#glowEffect").checked ? $("#materialColor").value : 0x000000);
    material.emissiveIntensity = $("#glowEffect").checked ? .35 : 0;
    productionApp.scene.fog = $("#fogEffect").checked
      ? new THREE.Fog(productionApp.scene.background, 5, 14)
      : null;
    productionApp.light.intensity = Number($("#lightControl").value);
    $("#metalOut").value = `${$("#metalControl").value}%`;
    $("#metalOut").textContent = `${$("#metalControl").value}%`;
    $("#lightOut").value = Number($("#lightControl").value).toFixed(1);
    $("#lightOut").textContent = Number($("#lightControl").value).toFixed(1);
  }

  $("#detailControl")?.addEventListener("input", updateProductionGeometry);
  $("#prodScale")?.addEventListener("input", event => {
    productionObject.scale.setScalar(Number(event.target.value));
    $("#prodScaleOut").value = Number(event.target.value).toFixed(1);
    $("#prodScaleOut").textContent = Number(event.target.value).toFixed(1);
  });
  $("#materialColor")?.addEventListener("input", applyProductionMaterial);
  $("#metalControl")?.addEventListener("input", applyProductionMaterial);
  $("#lightControl")?.addEventListener("input", applyProductionMaterial);
  ["glowEffect", "wireEffect", "fogEffect"].forEach(id => {
    $(`#${id}`)?.addEventListener("change", applyProductionMaterial);
  });
  $("#particleEffect")?.addEventListener("change", event => {
    if (event.target.checked && !productionParticles) {
      const positions = new Float32Array(180 * 3);
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] = (Math.random() - .5) * 5;
        positions[i + 1] = Math.random() * 3;
        positions[i + 2] = (Math.random() - .5) * 5;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      productionParticles = new THREE.Points(
        geometry,
        new THREE.PointsMaterial({ color: 0x75bce7, size: .045 })
      );
      productionApp.scene.add(productionParticles);
    } else if (!event.target.checked && productionParticles) {
      productionApp.scene.remove(productionParticles);
      productionParticles.geometry.dispose();
      productionParticles.material.dispose();
      productionParticles = null;
    }
  });
  applyProductionMaterial();

  $("#captureRender")?.addEventListener("click", () => {
    try {
      productionApp.renderer.render(productionApp.scene, productionApp.camera);
      const link = document.createElement("a");
      link.download = "ANIMOTION_preview.png";
      link.href = productionApp.renderer.domElement.toDataURL("image/png");
      link.click();
      $("#captureStatus").textContent = "Preview berhasil disimpan sebagai PNG.";
    } catch (error) {
      console.error("Unable to capture the production preview.", error);
      $("#captureStatus").textContent = "Preview tidak dapat disimpan. Coba lagi di browser yang mendukung WebGL.";
    }
  });
}

const productionModes = {
  model: {
    eyebrow: "MODELLING WORKSPACE",
    title: "Build your object",
    heading: "Modelling",
    description: "Modelling adalah proses membentuk objek tiga dimensi menggunakan geometri. Pilih primitive, atur detail, dan ubah ukurannya."
  },
  render: {
    eyebrow: "RENDERING WORKSPACE",
    title: "Shape the final image",
    heading: "Rendering",
    description: "Rendering menghasilkan gambar akhir dari scene. Ubah material, metalness, dan intensitas cahaya untuk melihat perbedaan visual."
  },
  effects: {
    eyebrow: "SPECIAL EFFECTS WORKSPACE",
    title: "Add atmosphere and effects",
    heading: "Special Effects",
    description: "Tambahkan glow, wireframe, fog, atau partikel melalui kontrol efek untuk mengubah tampilan scene secara langsung."
  }
};

$$("[data-production]").forEach(button => {
  button.addEventListener("click", () => {
    const mode = productionModes[button.dataset.production];
    if (!mode) return;
    $$("[data-production]").forEach(item => item.classList.toggle("active", item === button));
    $("#prodEyebrow").textContent = mode.eyebrow;
    $("#prodTitle").textContent = mode.title;
    $("#productionExplain").querySelector("b").textContent = mode.heading;
    $("#productionExplain").querySelector("p").textContent = mode.description;
  });
});

// Water-cycle project
const waterSteps = [
  {
    stage: "evapotranspiration",
    title: "Evaporation & Transpiration",
    description: "Panas matahari mengubah air di laut, sungai, dan danau menjadi uap air (evaporasi). Tumbuhan juga melepaskan uap air melalui daun (transpirasi)."
  },
  {
    stage: "condensation",
    title: "Condensation",
    description: "Uap air naik ke atmosfer dan mendingin, lalu berubah menjadi titik-titik air kecil atau kristal es yang membentuk awan."
  },
  {
    stage: "precipitation",
    title: "Precipitation",
    description: "Titik-titik air atau kristal es di awan membesar dan menjadi berat, lalu jatuh kembali ke bumi sebagai hujan, salju, atau hujan es."
  },
  {
    stage: "runoff-infiltration",
    title: "Runoff & Infiltration",
    description: "Air mengalir di permukaan menuju sungai dan laut (aliran permukaan), atau meresap ke tanah (infiltrasi) lalu bergerak lebih dalam menjadi air tanah (perkolasi). Siklus air kembali berulang."
  }
];
let currentWaterStep = 0;
function updateWater() {
  const step = waterSteps[currentWaterStep];
  $("#waterScene").dataset.stage = step.stage;
  $("#waterTitle").textContent = step.title;
  $("#waterText").textContent = step.description;
  $("#waterStepCount").textContent = `${String(currentWaterStep + 1).padStart(2, "0")} / 04`;
  $("#waterProgress").style.width = `${((currentWaterStep + 1) / waterSteps.length) * 100}%`;
  $$(".water-label[data-water-stage]").forEach(label => {
    label.classList.toggle("is-active", label.dataset.waterStage === step.stage);
  });
}
$("#waterNext")?.addEventListener("click", () => {
  currentWaterStep = (currentWaterStep + 1) % waterSteps.length;
  updateWater();
});
$("#waterPrev")?.addEventListener("click", () => {
  currentWaterStep = (currentWaterStep - 1 + waterSteps.length) % waterSteps.length;
  updateWater();
});
updateWater();

// Recommended animation-tools carousel
const toolsCarousel = $("#toolsCarousel");
const toolsTrack = $("#toolsTrack");
const toolsCards = toolsTrack ? $$(".tool-card", toolsTrack) : [];
const toolsCounter = $("#toolsCounter");
const toolsPause = $("#toolsPause");
const toolsPrevious = $("#toolsPrevious");
const toolsNext = $("#toolsNext");

if (toolsCarousel && toolsTrack && toolsCounter && toolsPause && toolsPrevious && toolsNext && toolsCards.length) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let autoPaused = false;
  let pointerInside = false;
  let focusInside = false;
  let carouselVisible = !("IntersectionObserver" in window);
  let lastInteraction = Date.now();

  function getToolsStep() {
    const gap = Number.parseFloat(getComputedStyle(toolsTrack).gap) || 0;
    return toolsCards[0].getBoundingClientRect().width + gap;
  }

  function updateToolsCounter() {
    const step = getToolsStep();
    const index = step ? Math.round(toolsTrack.scrollLeft / step) : 0;
    const current = Math.min(toolsCards.length, Math.max(1, index + 1));
    toolsCounter.textContent = `${String(current).padStart(2, "0")} / ${String(toolsCards.length).padStart(2, "0")}`;
  }

  function moveTools(direction) {
    const step = getToolsStep();
    const maxScroll = Math.max(0, toolsTrack.scrollWidth - toolsTrack.clientWidth);
    let target = toolsTrack.scrollLeft + step * direction;

    if (direction > 0 && target > maxScroll + 1) target = 0;
    if (direction < 0 && target < -1) target = maxScroll;

    lastInteraction = Date.now();
    toolsTrack.scrollTo({ left: target, behavior: reducedMotion.matches ? "auto" : "smooth" });
    updateToolsCounter();
  }

  toolsPause.addEventListener("click", () => {
    autoPaused = !autoPaused;
    toolsPause.setAttribute("aria-pressed", String(autoPaused));
    toolsPause.setAttribute("aria-label", autoPaused ? "Putar carousel otomatis" : "Jeda carousel otomatis");
    toolsPause.textContent = autoPaused ? "▶" : "Ⅱ";
  });
  toolsPrevious.addEventListener("click", () => moveTools(-1));
  toolsNext.addEventListener("click", () => moveTools(1));
  toolsTrack.addEventListener("scroll", updateToolsCounter, { passive: true });
  toolsTrack.addEventListener("pointerdown", () => {
    lastInteraction = Date.now();
  }, { passive: true });
  toolsCarousel.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") pointerInside = true;
  });
  toolsCarousel.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") pointerInside = false;
  });
  toolsCarousel.addEventListener("focusin", () => {
    focusInside = true;
  });
  toolsCarousel.addEventListener("focusout", event => {
    if (!toolsCarousel.contains(event.relatedTarget)) focusInside = false;
  });

  if ("IntersectionObserver" in window) {
    const toolsObserver = new IntersectionObserver(entries => {
      carouselVisible = entries[0].isIntersecting;
    }, { threshold: .15 });
    toolsObserver.observe(toolsCarousel);
  }

  window.addEventListener("resize", updateToolsCounter);
  window.setInterval(() => {
    if (
      !autoPaused &&
      !pointerInside &&
      !focusInside &&
      carouselVisible &&
      !document.hidden &&
      !reducedMotion.matches &&
      Date.now() - lastInteraction >= 5000
    ) {
      moveTools(1);
    }
  }, 5000);
  updateToolsCounter();
}

// Quiz
const quizQuestions = [
  { question: "Apa yang dimaksud dengan animasi 2D?", answers: ["Animasi dengan dua dimensi", "Animasi dengan tiga dimensi", "Gambar yang tidak bergerak", "Model berbentuk ruang"], correct: 0 },
  { question: "Apa fungsi keyframe dalam animasi?", answers: ["Mengatur warna layar", "Menentukan posisi penting gerakan", "Menghapus objek", "Mengubah resolusi"], correct: 1 },
  { question: "Apa yang dimaksud dengan modeling?", answers: ["Mengedit audio", "Membuat objek tiga dimensi", "Mengatur frame rate", "Mengekspor video"], correct: 1 },
  { question: "Apa fungsi material pada objek 3D?", answers: ["Mengatur tampilan permukaan", "Mengatur suara", "Menghapus kamera", "Mengatur durasi"], correct: 0 },
  { question: "Apa yang dimaksud dengan rendering?", answers: ["Membuat sketsa", "Menghasilkan gambar akhir dari scene", "Menghapus animasi", "Memotong objek"], correct: 1 },
  { question: "Apa fungsi lighting?", answers: ["Mengatur pencahayaan", "Mengatur ukuran file", "Mengubah teks", "Menghapus tekstur"], correct: 0 },
  { question: "Apa yang dimaksud dengan special effects?", answers: ["Efek visual tambahan", "Pengaturan keyboard", "Pengaturan folder", "Pengaturan resolusi"], correct: 0 },
  { question: "Apa yang menyebabkan evaporasi?", answers: ["Angin", "Panas matahari", "Bulan", "Salju"], correct: 1 }
];
let quizIndex = 0;
let quizScore = 0;
let selectedAnswer = null;
let quizAnswered = false;
let quizFinished = false;

function showQuestion() {
  const question = quizQuestions[quizIndex];
  $("#quizNumber").textContent = `PERTANYAAN ${quizIndex + 1} / ${quizQuestions.length}`;
  $("#quizBar").style.width = `${((quizIndex + 1) / quizQuestions.length) * 100}%`;
  $("#quizScore").textContent = `SCORE ${quizScore}`;
  $("#quizQuestion").textContent = question.question;
  const options = $("#quizOptions");
  options.replaceChildren(...question.answers.map((answer, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${String.fromCharCode(65 + index)}. ${answer}`;
    button.addEventListener("click", () => {
      if (quizAnswered) return;
      selectedAnswer = index;
      $$("#quizOptions button").forEach(item => item.classList.toggle("selected", item === button));
      $("#quizFeedback").textContent = "Jawaban dipilih. Tekan periksa jawaban.";
      $("#quizNext").disabled = false;
      $("#quizNext").textContent = "Periksa jawaban";
    });
    return button;
  }));
  selectedAnswer = null;
  quizAnswered = false;
  $("#quizFeedback").textContent = "Pilih jawaban yang paling tepat.";
  $("#quizNext").disabled = true;
  $("#quizNext").textContent = "Next question →";
}

$("#quizNext")?.addEventListener("click", () => {
  if (quizFinished) {
    quizIndex = 0;
    quizScore = 0;
    quizFinished = false;
    showQuestion();
    return;
  }
  if (!quizAnswered) {
    if (selectedAnswer === null) return;
    quizAnswered = true;
    const question = quizQuestions[quizIndex];
    $$("#quizOptions button").forEach((button, index) => {
      if (index === question.correct) button.classList.add("correct");
      else if (index === selectedAnswer) button.classList.add("wrong");
    });
    if (selectedAnswer === question.correct) {
      quizScore++;
      $("#quizFeedback").textContent = "Benar! Jawaban kamu tepat.";
    } else {
      $("#quizFeedback").textContent = `Belum tepat. Jawaban benar: ${question.answers[question.correct]}`;
    }
    $("#quizScore").textContent = `SCORE ${quizScore}`;
    $("#quizNext").textContent = quizIndex === quizQuestions.length - 1 ? "Lihat hasil" : "Selanjutnya";
    return;
  }
  if (quizIndex < quizQuestions.length - 1) {
    quizIndex++;
    showQuestion();
    return;
  }
  quizFinished = true;
  $("#quizNumber").textContent = "KUIS SELESAI";
  $("#quizQuestion").textContent = `Skor kamu: ${quizScore} / ${quizQuestions.length}`;
  $("#quizOptions").replaceChildren();
  $("#quizFeedback").textContent = "Terima kasih sudah menggunakan ANIMOTION.";
  $("#quizNext").textContent = "Ulangi kuis";
});

showQuestion();

// Reveal content as it enters the viewport.
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  $$(".module-card, .concept-card, .info-card").forEach(item => revealObserver.observe(item));
}
