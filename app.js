(() => {
  "use strict";

  const canvas = document.getElementById("renderCanvas");
  const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
  const fpsLabel = document.getElementById("fps");
  const welcome = document.getElementById("welcome");
  const startButton = document.getElementById("startButton");
  const message = document.getElementById("message");

  let scene, player, camera, started = false;
  const keys = Object.create(null);

  function notify(text) {
    message.textContent = text;
    message.classList.add("show");
    window.setTimeout(() => message.classList.remove("show"), 2200);
  }

  function makeMaterial(scene, name, color) {
    const mat = new BABYLON.StandardMaterial(name, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(color);
    return mat;
  }

  function createBuilding(scene, name, x, z, width, depth, height, color, label) {
    const building = BABYLON.MeshBuilder.CreateBox(name, {
      width, depth, height
    }, scene);
    building.position.set(x, height / 2, z);
    building.material = makeMaterial(scene, `${name}-material`, color);

    const roof = BABYLON.MeshBuilder.CreateBox(`${name}-roof`, {
      width: width + 0.35, depth: depth + 0.35, height: 0.35
    }, scene);
    roof.position.set(x, height + 0.12, z);
    roof.material = makeMaterial(scene, `${name}-roof-material`, "#394b50");

    // Placa simples para identificar o edifício no mundo.
    const sign = BABYLON.MeshBuilder.CreateBox(`${name}-sign`, {
      width: Math.min(width * 0.8, 3.2), height: 0.55, depth: 0.12
    }, scene);
    sign.position.set(x, Math.min(height - 0.7, 3.2), z - depth / 2 - 0.08);
    sign.material = makeMaterial(scene, `${name}-sign-material`, "#f4f1df");
    sign.metadata = { label };
    return building;
  }

  function buildScene() {
    scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0.62, 0.82, 0.94, 1);
    scene.collisionsEnabled = true;

    const light = new BABYLON.HemisphericLight("ambientLight", new BABYLON.Vector3(0, 1, 0), scene);
    light.intensity = 0.85;
    const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.5, -1, 0.35), scene);
    sun.position = new BABYLON.Vector3(20, 35, -20);
    sun.intensity = 0.75;

    // Céu e terreno
    const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 100, height: 100 }, scene);
    ground.material = makeMaterial(scene, "grass", "#6da85b");
    ground.checkCollisions = true;

    // Praça central
    const plaza = BABYLON.MeshBuilder.CreateGround("plaza", { width: 22, height: 18 }, scene);
    plaza.position.y = 0.025;
    plaza.material = makeMaterial(scene, "plaza-material", "#c9c4a8");

    // Caminhos
    const pathMat = makeMaterial(scene, "path-material", "#b8ad91");
    const path1 = BABYLON.MeshBuilder.CreateBox("main-road", { width: 8, height: 0.08, depth: 75 }, scene);
    path1.position.set(0, 0.06, 0);
    path1.material = makeMaterial(scene, "road-material", "#555d61");
    const path2 = BABYLON.MeshBuilder.CreateBox("cross-road", { width: 75, height: 0.08, depth: 7 }, scene);
    path2.position.set(0, 0.07, 0);
    path2.material = makeMaterial(scene, "road2-material", "#555d61");
    const walkway = BABYLON.MeshBuilder.CreateBox("walkway", { width: 3, height: 0.09, depth: 18 }, scene);
    walkway.position.set(0, 0.12, 0);
    walkway.material = pathMat;

    // Edifícios iniciais
    createBuilding(scene, "school", -13, -12, 10, 8, 5, "#e4c36d", "ESCOLA");
    createBuilding(scene, "market", 13, -12, 10, 8, 4, "#d98264", "MERCADO");
    createBuilding(scene, "cityHall", -13, 13, 10, 8, 5, "#8aa9c4", "PREFEITURA");
    createBuilding(scene, "clinic", 13, 13, 10, 8, 4, "#e7e7df", "SAÚDE");

    // Árvores estilizadas
    const trunkMat = makeMaterial(scene, "trunk", "#765137");
    const leafMat = makeMaterial(scene, "leaves", "#2e7547");
    const treePositions = [
      [-25,-20],[-25,-10],[-25,5],[-25,20],[25,-20],[25,-5],[25,8],[25,22],
      [-8,-27],[8,-27],[-8,27],[8,27],[-18,0],[18,0]
    ];
    treePositions.forEach(([x,z], i) => {
      const trunk = BABYLON.MeshBuilder.CreateCylinder(`trunk${i}`, { height: 1.8, diameter: 0.45 }, scene);
      trunk.position.set(x, 0.9, z);
      trunk.material = trunkMat;
      const crown = BABYLON.MeshBuilder.CreateSphere(`crown${i}`, { diameter: 2.5, segments: 8 }, scene);
      crown.position.set(x, 2.5, z);
      crown.material = leafMat;
    });

    // Personagem provisório
    player = BABYLON.MeshBuilder.CreateCapsule("player", { height: 2, radius: 0.45 }, scene);
    player.position.set(0, 1, 8);
    player.material = makeMaterial(scene, "player-material", "#2878c7");

    // Câmera em terceira pessoa, seguindo o personagem.
    camera = new BABYLON.ArcRotateCamera(
      "camera", -Math.PI / 2, 1.15, 8,
      player.position.clone(), scene
    );
    camera.attachControl(canvas, true);
    camera.lowerRadiusLimit = 5;
    camera.upperRadiusLimit = 12;
    camera.lowerBetaLimit = 0.45;
    camera.upperBetaLimit = 1.45;
    camera.wheelPrecision = 45;
    camera.panningSensibility = 0;
    camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
    scene.activeCamera = camera;

    // Luz e ambiente
    scene.environmentTexture = null;
    return scene;
  }

  function updatePlayer(delta) {
    if (!started || !player || !camera) return;

    const forward = camera.getForwardRay().direction;
    forward.y = 0;
    forward.normalize();
    const right = BABYLON.Vector3.Cross(forward, BABYLON.Axis.Y).normalize();

    let direction = BABYLON.Vector3.Zero();
    if (keys["w"] || keys["arrowup"]) direction.addInPlace(forward);
    if (keys["s"] || keys["arrowdown"]) direction.subtractInPlace(forward);
    if (keys["d"] || keys["arrowright"]) direction.addInPlace(right);
    if (keys["a"] || keys["arrowleft"]) direction.subtractInPlace(right);

    if (direction.lengthSquared() > 0) {
      direction.normalize();
      const speed = keys["shift"] ? 9 : 5;
      player.position.addInPlace(direction.scale(speed * delta));
      player.rotation.y = Math.atan2(direction.x, direction.z);
    }

    // Limites da área inicial para o protótipo.
    player.position.x = BABYLON.Scalar.Clamp(player.position.x, -43, 43);
    player.position.z = BABYLON.Scalar.Clamp(player.position.z, -43, 43);
    camera.target.copyFrom(player.position);
  }

  buildScene();

  window.addEventListener("keydown", (event) => {
    keys[event.key.toLowerCase()] = true;
    if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(event.key.toLowerCase())) {
      event.preventDefault();
    }
  });
  window.addEventListener("keyup", (event) => { keys[event.key.toLowerCase()] = false; });
  window.addEventListener("blur", () => { Object.keys(keys).forEach(k => keys[k] = false); });

  startButton.addEventListener("click", () => {
    started = true;
    welcome.style.display = "none";
    canvas.focus();
    notify("Você entrou no mundo. Explore a cidade!");
  });

  engine.runRenderLoop(() => {
    const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
    updatePlayer(delta);
    scene.render();
    fpsLabel.textContent = `${Math.round(engine.getFps())} FPS`;
  });

  window.addEventListener("resize", () => engine.resize());
})();
