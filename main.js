import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { licenseService } from './licensing/license-service.js';
import { authService } from './firebase/auth-service.js';
import { clinicSyncService } from './firebase/clinic-sync-service.js';
import { LibraryAssetResolver } from './firebase/library-resolver.js';
import { getStoredFirebaseConfig, setStoredFirebaseConfig } from './firebase/firebase-config.js';
import { patientCryptoService } from './patient-crypto-service.js';
import { ADDITIONAL_CLINICAL_CATALOG, ADDITIONAL_DOCS_HTML, setupAdditionalModalListeners } from './clinical-concepts-data.js';
import { injectAssessmentWidget } from './assessment-widgets.js';
import { injectDigitalTest } from './digital-test-engine.js';
import { buildClinicalTestCatalogEntries } from './clinical-tests-data.js';
import { getDictionaryDefinition } from './clinical-dictionary.js';
import { CLINICAL_PROBLEM_OPTIONS, CLINICAL_PROBLEM_DISCLAIMER } from './clinical-problems-data.js';


/* ==========================================================================
   1. GREETINGS DATASET
   Sequential Multilingual Welcome Experience
   ========================================================================== */
const GREETINGS = [
  {
    text: "Hola",
    language: "Español",
    subtext: "Bienvenido",
    fontClass: ""
  },
  {
    text: "Hello",
    language: "Inglés",
    subtext: "Welcome",
    fontClass: ""
  },
  {
    text: "Bonjour",
    language: "Francés",
    subtext: "Salut (de forma informal)",
    fontClass: ""
  },
  {
    text: "您好",
    language: "Chino mandarín",
    subtext: "Nín hǎo (o 你好 - Nǐ hǎo de forma informal)",
    fontClass: "font-chinese"
  },
  {
    text: "Guten Tag",
    language: "Alemán",
    subtext: "Hallo (de forma informal)",
    fontClass: ""
  },
  {
    text: "Salve",
    language: "Italiano",
    subtext: "Ciao (de forma informal)",
    fontClass: ""
  },
  {
    text: "Olá",
    language: "Portugués",
    subtext: "Oi (de forma informal)",
    fontClass: ""
  },
  {
    text: "Здравствуйте",
    language: "Ruso",
    subtext: "Zdravstvuyte (o Привет - Privet de forma informal)",
    fontClass: ""
  },
  {
    text: "こんにちは",
    language: "Japonés",
    subtext: "Konnichiwa",
    fontClass: "font-japanese"
  },
  {
    text: "안녕하세요",
    language: "Coreano",
    subtext: "Annyeonghaseyo (o 안녕 - Annyeong de forma informal)",
    fontClass: "font-korean"
  },
  {
    text: "مرحبا",
    language: "Árabe",
    subtext: "Marhaban",
    fontClass: "font-arabic"
  },
  {
    text: "नमस्ते",
    language: "Hindi",
    subtext: "Namaste",
    fontClass: "font-devanagari"
  }
];

/* ==========================================================================
   2. KINETIC TYPOGRAPHY ENGINE (Blur & Disappearance)
   ========================================================================== */
class KineticTypographyController {
  constructor() {
    this.headlineEl = document.getElementById('greeting-headline');
    this.subtextEl = document.getElementById('greeting-subtext');
    this.langTagEl = document.getElementById('lang-tag');
    this.counterEl = document.getElementById('cycle-counter');
    this.trackEl = document.getElementById('pagination-track');

    this.currentIndex = 0;
    this.isTransitioning = false;
    this.timerId = null;
    this.exitTimeoutId = null;
    this.displayDuration = 2900; // Time greeting remains in sharp focus
    this.staggerInMs = 32;       // Stagger delay between characters entering
    this.staggerOutMs = 24;      // Stagger delay between characters exiting

    this.initPagination();
    this.renderCurrentGreeting(true);
    this.bindVisibility();
    this.startCycle();
  }

  bindVisibility() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseCycle();
      } else {
        const splashEl = document.getElementById('view-splash');
        if (splashEl && splashEl.classList.contains('active')) {
          this.resumeCycle();
        }
      }
    });
  }

  initPagination() {
    if (!this.trackEl) return;
    this.trackEl.innerHTML = '';
    const fragment = document.createDocumentFragment();
    GREETINGS.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.className = `dot-indicator ${idx === 0 ? 'active' : ''}`;
      dot.dataset.index = idx.toString();
      fragment.appendChild(dot);
    });
    this.trackEl.appendChild(fragment);
  }

  updatePagination(index) {
    if (!this.trackEl) return;
    const dots = this.trackEl.querySelectorAll('.dot-indicator');
    dots.forEach((dot, idx) => {
      if (idx === index) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    if (this.counterEl) {
      const formatted = (index + 1).toString().padStart(2, '0');
      const total = GREETINGS.length.toString().padStart(2, '0');
      this.counterEl.textContent = `${formatted} / ${total}`;
    }
  }

  renderCurrentGreeting(isInitial = false) {
    const item = GREETINGS[this.currentIndex];
    this.updatePagination(this.currentIndex);

    // Update typography classes (scripts for CJK, Arabic, etc.)
    this.headlineEl.className = `greeting-headline ${item.fontClass}`;

    // Split into characters and construct DOM using DocumentFragment to minimize reflows
    this.headlineEl.innerHTML = '';
    const chars = Array.from(item.text);
    const fragment = document.createDocumentFragment();

    chars.forEach((char) => {
      const span = document.createElement('span');
      span.className = 'letter enter';
      if (char === ' ') {
        span.classList.add('space');
        span.innerHTML = '&nbsp;';
      } else {
        span.textContent = char;
      }
      fragment.appendChild(span);
    });
    this.headlineEl.appendChild(fragment);

    // Subtext & Lang tag initial enter state
    this.subtextEl.className = 'greeting-subtext sub-enter';
    this.subtextEl.textContent = item.subtext;

    this.langTagEl.style.filter = 'blur(10px)';
    this.langTagEl.style.opacity = '0';
    this.langTagEl.style.transform = 'translateY(6px)';
    this.langTagEl.textContent = item.language;

    // Trigger enter animation on next repaint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const letterEls = this.headlineEl.querySelectorAll('.letter');
        letterEls.forEach((el, i) => {
          el.style.transitionDelay = `${i * this.staggerInMs}ms`;
          el.classList.remove('enter');
          el.classList.add('visible');
        });

        this.subtextEl.style.transitionDelay = `${chars.length * 15}ms`;
        this.subtextEl.classList.remove('sub-enter');
        this.subtextEl.classList.add('sub-visible');

        this.langTagEl.style.transitionDelay = '80ms';
        this.langTagEl.style.filter = 'blur(0px)';
        this.langTagEl.style.opacity = '1';
        this.langTagEl.style.transform = 'translateY(0px)';
      });
    });
  }

  transitionToNext() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    const letterEls = this.headlineEl.querySelectorAll('.letter');
    const totalLetters = letterEls.length;

    // Staggered exit animation: blur & disappearance
    letterEls.forEach((el, i) => {
      el.style.transitionDelay = `${i * this.staggerOutMs}ms`;
      el.classList.remove('visible');
      el.classList.add('exit');
    });

    // Exit subtext and language tag
    this.subtextEl.style.transitionDelay = '0ms';
    this.subtextEl.classList.remove('sub-visible');
    this.subtextEl.classList.add('sub-exit');

    this.langTagEl.style.transitionDelay = '0ms';
    this.langTagEl.style.filter = 'blur(10px)';
    this.langTagEl.style.opacity = '0';
    this.langTagEl.style.transform = 'translateY(-6px)';

    // Wait until exit transitions conclude
    const exitDuration = (totalLetters * this.staggerOutMs) + 480;

    if (this.exitTimeoutId) {
      clearTimeout(this.exitTimeoutId);
      this.exitTimeoutId = null;
    }

    this.exitTimeoutId = setTimeout(() => {
      this.exitTimeoutId = null;
      this.currentIndex = (this.currentIndex + 1) % GREETINGS.length;
      this.renderCurrentGreeting();
      this.isTransitioning = false;
    }, exitDuration);
  }

  startCycle() {
    this.pauseCycle();
    this.timerId = setInterval(() => {
      this.transitionToNext();
    }, this.displayDuration + 900);
  }

  pauseCycle() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.exitTimeoutId) {
      clearTimeout(this.exitTimeoutId);
      this.exitTimeoutId = null;
      this.isTransitioning = false;
    }
  }

  resumeCycle() {
    if (!this.timerId) {
      this.startCycle();
    }
  }
}

/* ==========================================================================
   3. THREE.JS 3D SCENE CONTROLLER (psychology_v3.glb)
   - Cinematic entrance animation
   - Subtle idle continuous rotation & floating
   - Responsive framing for Desktop, Tablet, and Mobile
   - Interactive reactive mouse & touch tilt parallax
   ========================================================================== */
class ThreeDViewer {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.canvas = document.getElementById('three-canvas');

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.modelGroup = new THREE.Group();
    this.clock = new THREE.Clock();

    // Mouse / Touch coordinates for subtle tilt parallax
    this.mouse = { x: 0, y: 0 };
    this.targetTilt = { x: 0, y: 0 };

    // Entrance animation state
    this.entranceState = {
      isAnimating: false,
      startTime: 0,
      duration: 2200, // 2.2 seconds entrance
      targetScale: 1.0,
      startScale: 0.001
    };

    // Performance & GPU optimization: Intelligent render pausing
    this.isRunning = true;
    this.animationFrameId = null;

    this.initScene();
    this.setupLighting();
    this.setupShadowPlane();
    this.loadPsychologyModel();
    this.bindEvents();
    this.handleResize(); // Initial responsive layout
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xffffff); // Pure White Environment

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.set(0, 0.2, 5.0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true, // Alpha true for seamless blending on tablets/mobile
      powerPreference: 'default'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = false;

    this.scene.add(this.modelGroup);
  }

  setupLighting() {
    // 1. Soft Ambient Illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    this.scene.add(ambientLight);

    // 2. Main Key Light: Casts crisp highlights on pure white
    const keyLight = new THREE.DirectionalLight(0xfffaf0, 2.8);
    keyLight.position.set(4, 5, 4);
    this.scene.add(keyLight);

    // 3. Cool Fill Light: Softly sculpts curves and crevices
    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 1.6);
    fillLight.position.set(-4, 2, 2);
    this.scene.add(fillLight);

    // 4. Rim / Silhouette Backlight: Separates the white sculpture from pure white background
    const rimLight = new THREE.DirectionalLight(0xffffff, 3.2);
    rimLight.position.set(0, 4, -4);
    this.scene.add(rimLight);

    // 5. Under-glow bounce
    const bounceLight = new THREE.PointLight(0xf1f5f9, 1.2, 8);
    bounceLight.position.set(0, -2, 1);
    this.scene.add(bounceLight);
  }

  setupShadowPlane() {
    // Radial soft contact shadow canvas
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const ctx = shadowCanvas.getContext('2d');

    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.22)');
    grad.addColorStop(0.35, 'rgba(15, 23, 42, 0.12)');
    grad.addColorStop(0.7, 'rgba(15, 23, 42, 0.03)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(3.6, 3.6);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false
    });

    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.y = -1.6;
    this.scene.add(this.shadowMesh);
  }

  loadPsychologyModel() {
    const loader = new GLTFLoader();

    // High-end sculptural material: pristine pearl ceramic finish
    const luxuryMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
      reflectivity: 0.9,
      sheen: 0.2,
      sheenColor: 0x94a3b8,
      side: THREE.DoubleSide
    });

    const onModelSuccess = (gltfScene) => {
      // Compute bounding box and center the mesh perfectly
      const box = new THREE.Box3().setFromObject(gltfScene);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      // Center geometry at origin
      gltfScene.position.sub(center);

      // Apply material properties
      gltfScene.traverse((child) => {
        if (child.isMesh) {
          child.material = luxuryMaterial;
        }
      });

      // Fit to camera view gracefully
      const maxDim = Math.max(size.x, size.y, size.z);
      const desiredDimension = 2.4;
      this.baseScale = desiredDimension / maxDim;

      // Add to animated model group
      this.modelGroup.add(gltfScene);

      // Configure entrance animation
      this.triggerEntranceAnimation();
    };

    // Load 3D model with support for custom base path (GitHub Pages / Desktop)
    const baseUrl = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) ? import.meta.env.BASE_URL : './';
    const primaryGlbPath = `${baseUrl.replace(/\/+$/, '')}/psychology_v3.glb`;

    loader.load(
      primaryGlbPath,
      (gltf) => onModelSuccess(gltf.scene),
      undefined,
      (err) => {
        console.warn(`Initial path ${primaryGlbPath} failed, trying fallback ./psychology_v3.glb`, err);
        loader.load(
          './psychology_v3.glb',
          (gltf) => onModelSuccess(gltf.scene),
          undefined,
          (err2) => {
            console.error('GLB model failed to load. Constructing procedural Greek Psi fallback.', err2);
            this.createProceduralPsi(luxuryMaterial);
          }
        );
      }
    );
  }

  createProceduralPsi(material) {
    const psiGroup = new THREE.Group();

    // Central vertical shaft
    const stemGeo = new THREE.CylinderGeometry(0.09, 0.09, 2.5, 32);
    const stem = new THREE.Mesh(stemGeo, material);
    psiGroup.add(stem);

    // Curved fork (Torus section)
    const forkGeo = new THREE.TorusGeometry(0.85, 0.08, 24, 64, Math.PI);
    const fork = new THREE.Mesh(forkGeo, material);
    fork.rotation.z = Math.PI;
    fork.position.y = 0.2;
    psiGroup.add(fork);

    // Horizontal cross bar
    const barGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.4, 24);
    const bar = new THREE.Mesh(barGeo, material);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = -0.3;
    psiGroup.add(bar);

    this.baseScale = 1.0;
    this.modelGroup.add(psiGroup);
    this.triggerEntranceAnimation();
  }

  triggerEntranceAnimation() {
    this.entranceState.isAnimating = true;
    this.entranceState.startTime = performance.now();
    this.entranceState.targetScale = this.baseScale || 1.0;

    // Initial entrance state (scaled small, rotated, positioned downwards)
    this.modelGroup.scale.setScalar(this.entranceState.startScale);
    this.modelGroup.position.set(0, -1.0, -1.5);
    this.modelGroup.rotation.set(0.3, -Math.PI * 1.8, 0);
  }

  bindEvents() {
    // Resize Observer on container
    const resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    resizeObserver.observe(this.container);
    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this.handleResize(), 150);
    });

    // Mouse parallax tilt
    window.addEventListener('mousemove', (e) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.mouse.x = x;
      this.mouse.y = y;
    });

    // Touch parallax tilt for tablets and mobile devices
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches.length > 0) {
        const touch = e.touches[0];
        const x = (touch.clientX / window.innerWidth) * 2 - 1;
        const y = -(touch.clientY / window.innerHeight) * 2 + 1;
        this.mouse.x = x;
        this.mouse.y = y;
      }
    }, { passive: true });

    // Gyroscope tilt support on mobile if supported
    if (window.DeviceOrientationEvent && typeof window.DeviceOrientationEvent.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma !== null && e.beta !== null) {
          // gamma: left-to-right (-90 to 90), beta: front-to-back (-180 to 180)
          this.mouse.x = Math.max(Math.min(e.gamma / 35, 1), -1);
          this.mouse.y = Math.max(Math.min((e.beta - 45) / 35, 1), -1);
        }
      }, { passive: true });
    }

    // Auto-pause GPU rendering when browser tab or window is in background
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else {
        const appEl = document.getElementById('app');
        if (!appEl || !appEl.classList.contains('workspace-mode-active')) {
          this.resume();
        }
      }
    });
  }

  pause() {
    this.isRunning = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  resume() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.clock.getDelta(); // Reset clock delta to prevent jump
    this.animate();
  }

  handleResize() {
    if (this._resizePending) return;
    this._resizePending = true;
    requestAnimationFrame(() => {
      this._resizePending = false;
      this._performResize();
    });
  }

  _performResize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    if (width === 0 || height === 0) return;

    this.camera.aspect = width / height;

    // Check if Welcome mode is active to center the 3D model
    const appEl = document.getElementById('app');
    const isWelcomeMode = appEl && appEl.classList.contains('welcome-mode-active');

    if (isWelcomeMode) {
      // In Welcome View: center 3D model right in the middle behind the text
      const zDistance = this.camera.aspect < 1.0 ? 6.2 : 5.1;
      this.camera.position.set(0, 0.15, zDistance);
    } else if (width <= 1024) {
      if (this.camera.aspect < 1.0) {
        // Portrait mobile/tablet: adjust distance based on aspect ratio
        const zDistance = 5.2 / Math.max(this.camera.aspect, 0.48);
        this.camera.position.set(0, 0.25, Math.min(zDistance, 8.2));
      } else {
        // Landscape tablet
        this.camera.position.set(0, 0.15, 5.4);
      }
    } else {
      // Desktop: normal right-side framing
      this.camera.position.set(0, 0.2, 5.0);
    }

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    if (!this.isRunning) return;
    this.animationFrameId = requestAnimationFrame(() => this.animate());

    const elapsedTime = this.clock.getElapsedTime();

    // 1. Entrance Animation Interpolation (cubic ease-out)
    if (this.entranceState.isAnimating) {
      const now = performance.now();
      const progress = Math.min((now - this.entranceState.startTime) / this.entranceState.duration, 1.0);
      
      // Cubic Ease-Out: 1 - (1 - t)^3
      const ease = 1 - Math.pow(1 - progress, 3);

      const currentScale = THREE.MathUtils.lerp(this.entranceState.startScale, this.entranceState.targetScale, ease);
      this.modelGroup.scale.setScalar(currentScale);

      const currentY = THREE.MathUtils.lerp(-1.0, 0, ease);
      const currentZ = THREE.MathUtils.lerp(-1.5, 0, ease);
      this.modelGroup.position.set(0, currentY, currentZ);

      const currentRotY = THREE.MathUtils.lerp(-Math.PI * 1.8, 0, ease);
      const currentRotX = THREE.MathUtils.lerp(0.3, 0, ease);
      this.modelGroup.rotation.y = currentRotY;
      this.modelGroup.rotation.x = currentRotX;

      if (progress >= 1.0) {
        this.entranceState.isAnimating = false;
      }
    } else {
      // 2. Idle Animation: "levemente girando" & subtle floating
      this.modelGroup.rotation.y += 0.005; // Gentle steady continuous rotation

      // Subtle vertical bobbing (sinusoidal float)
      const floatY = Math.sin(elapsedTime * 1.3) * 0.08;
      this.modelGroup.position.y = floatY;

      // Dynamic reactive mouse/touch parallax
      this.targetTilt.x = this.mouse.y * 0.15;
      this.targetTilt.y = this.mouse.x * 0.18;

      this.modelGroup.rotation.x = THREE.MathUtils.lerp(this.modelGroup.rotation.x, this.targetTilt.x, 0.05);
      this.modelGroup.rotation.z = THREE.MathUtils.lerp(this.modelGroup.rotation.z, -this.targetTilt.y * 0.5, 0.05);

      // Contact shadow subtle scaling with floating height
      if (this.shadowMesh) {
        const shadowScale = 1.0 - (floatY * 0.6);
        this.shadowMesh.scale.set(shadowScale, shadowScale, shadowScale);
      }
    }

    this.renderer.render(this.scene, this.camera);
  }
}

/* ==========================================================================
   4. LIQUID GLASS MODAL & TAB CONTROLLER
   - Interactive morphing from rounded glass square into expanded tab
   - Top-right 'x' close button to return to home/start screen
   - Keyboard (Escape) & backdrop click dismissal
   ========================================================================== */
class LiquidGlassModalController {
  constructor() {
    this.dock = document.getElementById('liquid-glass-dock');
    this.trigger = document.getElementById('liquid-glass-trigger');
    this.closeBtn = document.getElementById('liquid-glass-close');
    this.backdrop = document.getElementById('glass-backdrop');
    this.scrollArea = document.querySelector('.glass-tab-scroll');

    this.isOpen = false;
    this.bindEvents();
  }

  bindEvents() {
    if (this.trigger) {
      this.trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        this.open();
      });
    }

    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.close();
      });
    }

    if (this.backdrop) {
      this.backdrop.addEventListener('click', () => {
        this.close();
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;

    this.dock.classList.add('is-expanded');
    this.dock.setAttribute('aria-expanded', 'true');

    if (this.backdrop) {
      this.backdrop.classList.add('active');
    }

    // Scroll to top of content when opened
    if (this.scrollArea) {
      this.scrollArea.scrollTop = 0;
    }
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;

    this.dock.classList.remove('is-expanded');
    this.dock.setAttribute('aria-expanded', 'false');

    if (this.backdrop) {
      this.backdrop.classList.remove('active');
    }

    // Return focus gracefully
    if (this.trigger) {
      this.trigger.focus();
    }
  }
}

/* ==========================================================================
   5. KINETIC TITLE ANIMATION UTILITY
   ========================================================================== */
function triggerKineticTitleAnimation(titleEl) {
  if (!titleEl) return;
  const originalText = titleEl.getAttribute('data-original-title') || titleEl.textContent.trim();
  titleEl.setAttribute('data-original-title', originalText);
  titleEl.innerHTML = '';

  const chars = Array.from(originalText);
  chars.forEach((char, index) => {
    const span = document.createElement('span');
    span.className = 'letter enter';
    span.style.display = 'inline-block';
    if (char === ' ') {
      span.innerHTML = '&nbsp;';
    } else {
      span.textContent = char;
    }
    titleEl.appendChild(span);
  });

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const letters = titleEl.querySelectorAll('.letter');
      letters.forEach((letter, i) => {
        letter.style.transitionDelay = `${i * 35}ms`;
        letter.classList.remove('enter');
        letter.classList.add('visible');
      });
    });
  });
}

/* ==========================================================================
   6. LIBRARY CONTROLLER (Catálogo Clínico, Búsqueda y Fichas Diagnósticas)
   ========================================================================== */
const LIBRARY_CATALOG = [
  {
    id: 'capponi-psicopatologia',
    title: 'Psicopatología y Semiología Psiquiátrica',
    category: 'books',
    categoryLabel: 'Libro Fundamental',
    isBook: true,
    code: 'LIB-CAPPONI-01',
    icon: '📚',
    author: 'Ricardo Capponi M.',
    badge: 'Obra Fundamental • 231 Páginas',
    coverImage: '/libros/PORTADA_PSICOPATOLOGIA Y SEMIOLOGIA PSIQUIATRICA.png',
    pdfUrl: '/libros/PSICOPATOLOGIA Y SEMIOLOGIA PSIQUIATRICA.pdf',
    areas: ['PSICOPATOLOGÍA', 'SEMIOLOGÍA'],
    academicAffiliation: 'Profesor instructor Depto. Psiquiatría Facultad de Medicina División Ciencias, Medicina Sur, Universidad de Chile • Profesor Auxiliar Cátedra Psicopatología, Escuela de Psicología Universidad Católica de Chile.',
    summary: 'Texto clásico y de referencia fundamental para la formación psiquiátrica y psicológica en evaluación clínica, fenomenología descriptiva (categorial y dimensional), semiología del vivenciar y psicopatología del Yo.',
    topics: [
      'Normalidad - Anormalidad, Salud – Enfermedad',
      'Fenomenología Descriptiva Categorial y Dimensional',
      'Clasificación del Vivenciar Psicológico y Psicopatológico',
      'Elementos del Vivenciar: Sensación, Percepción y Representación',
      'Psicopatología del Pensamiento',
      'Psicopatología de la Afectividad',
      'Psicopatología de la Psicomotricidad (Conación)',
      'Instrumentos del Vivenciar: Conciencia',
      'Instrumentos del Vivenciar: Inteligencia',
      'Instrumentos del Vivenciar: Atención y Memoria',
      'Instrumentos del Vivenciar: Orientación',
      'Psicología del Yo & Psicopatologías del Yo',
      'Dimensión Realidad - Irrealidad',
      'Dimensión Actividad - Pasividad',
      'Dimensión Adhesión - Evitación',
      'Dimensión Dependencia - Independencia',
      'Funcionalidad Yoica en los Trastornos de la Personalidad',
      'Diagnóstico Psicopatológico, Sindromático y Nosológico',
      'Síndromes Categoriales y Disfunciones Yoicas',
      'Aportes del Diagnóstico Fenomenológico para la Práctica Terapéutica'
    ],
    categories: [
      'Psicopatología Clínica',
      'Semiología Psiquiátrica',
      'Fenomenología Descriptiva Categorial y Dimensional',
      'Psicología del Vivenciar y del Yo',
      'Trastornos de la Personalidad',
      'Diagnóstico Sindromático y Nosológico',
      'Aportes Terapéuticos'
    ],
    prologue: {
      author: 'Dra. Ivette Claudet T.',
      date: 'Santiago, Septiembre, 1987',
      paragraphs: [
        'Los textos que contribuyen a la información psiquiátrica constituyen hoy un caudal inabarcable. Es tarea difícil para el estudiante de la especialidad extraer aquellas lecturas que tengan realmente un carácter iniciador fundamental. Aquel que, escoge, y acepta como desafío al paciente perturbado mental, necesita no sólo informarse acerca del reconocimiento de los hechos psíquicos anormales y del lenguaje convencional con que se les denomina, sino además, entrenarse en desarrollar una mentalidad psiquiátrica abierta, exploradora, audaz y creativa, que le permita integrar a la información recibida una profunda y permanente elaboración personal, tanto de la realidad clínica que aborda como de sí mismo.',
        'El cauce que contenga la amenaza de desborde, sea intelectual, afectivo, omnipotente o personalista, por mencionar sólo algunos será siempre la viva conciencia de que todo acto médico es fundamentalmente un acto de ética, y muy en especial en la disciplina psiquiátrica.',
        'Fruto de largas horas de tranquila discusión, suscitada por pacientes y compartida en la docencia común, las páginas que siguen recopilan los conceptos, descripciones y denominaciones que hemos considerado esenciales para la iniciación psiquiátrica. Nuestra primera intención fue configurar con ellas un cuadernillo auxiliar para la docencia psiquiátrica, que facilitara la adquisición de habilidades de destrezas en el reconocimiento, descripción y denominación de los hechos psíquicos insólitos que ofrece tanto el paciente que se propone a la acción médica especializada como el que se niega a ella, pero de algún modo es denunciado. La seriedad investigadora y el enorme esfuerzo de integración informativa del Dr. Ricardo Capponi hicieron posible que impensadamente tomara la forma de un texto.',
        'La realidad clínica, en psiquiatría, adopta fisonomías versátiles según la dirección de los interrogantes con los que se la cuestiona. Esta peculiaridad de lo psíquico, que probablemente sea extensiva a otros modos de realidad, es agente de confusión para aquél que se inicia en la especialidad, y que proviene de un largo entrenamiento en el modelo médico tradicional, bajo una epistemología que en lo fundamental es de causalidad lineal. Trasladarse al modelo psiquiátrico del enfermar y padecer, con su multicausalidad circular, de determinancia bio-psico-social es un salto epistemológico mal tolerado, y muchas veces se hace abismal.',
        'Tal vez la mejor manera de realizar este cambio epistemológico ineludible, es iniciarse en la intención ricamente sostenida del esfuerzo del observador y descriptivo, esencialmente fenomenológico, evitando cautelosamente en tal primer tiempo formativo todo cuestionamiento explicativo de la realidad clínica psiquiátrica. No siempre es fácil resistir el encantamiento de lo explicativo, que significa tanto reducir la angustia ante lo conocido, como liberar la fantasía encadenada. Sin embargo, este trabajo deja muy en claro que evitar lo explicativo, no inferir nada a través de lo evidente, es una etapa rigurosa en la formación psiquiátrica, y que una vez adquirida la habilidad y destreza en la observación y descripción rigurosa, sería mutilador para el pensar psiquiátrico detenerse en tal trama. Así lo plantea el capítulo que se refiere a la perspectiva categorial y a la perspectiva dimensional donde se dejan abiertos los límites de transición hacia la integración con el pensar hipotético e interpretativo.',
        'Estamos ciertos de la solvencia con que los aspectos anteriormente destacados, entre otros muchos, han sido tratados en este trabajo de síntesis y creación realizado por el Dr. Capponi. El estudio está, además, enriquecido por la formación filosófica del autor, adquirida en la disciplina académica. Es pues, producto no sólo de la visión clínica que hemos compartido, sino también de las formas de pensar.'
      ]
    },
    indexTree: [
      {
        part: 'I- INTRODUCCIÓN',
        page: 4,
        items: [
          { title: '1. Definición de objetivos del texto', page: 4 },
          { title: '2. Fundamentos de los conceptos normalidad - anormalidad, salud – enfermedad', page: 7 },
          { title: '3. La fenomenología descriptiva categorial y la fenomenología descriptiva dimensional', page: 27 },
          { title: '4. Clasificación del vivenciar psicológico y psicopatológico', page: 40 }
        ]
      },
      {
        part: 'II- PSICOLOGÍA, PSICOPATOLOGÍA Y SEMIOLOGÍA PSIQUIÁTRICA',
        page: 42,
        items: [
          {
            title: '1. Psicopatología de los elementos del vivenciar',
            page: 43,
            subs: [
              { title: '1.1. Sensación, percepción y representación', page: 48 },
              { title: '1.2. Psicopatología del pensamiento', page: 64 },
              { title: '1.3. Psicopatología de la afectividad', page: 90 },
              { title: '1.4. Psicopatología de la psicomotricidad o conación', page: 100 }
            ]
          },
          {
            title: '2. Psicopatología de los instrumentos del vivenciar',
            subs: [
              { title: '2.1. Psicopatología de la conciencia', page: 116 },
              { title: '2.2. Psicopatología de la inteligencia', page: 137 },
              { title: '2.3. Psicopatología de la atención', page: 145 },
              { title: '2.4. Psicopatología de la memoria', page: 148 },
              { title: '2.5. Psicopatología de la orientación', page: 153 }
            ]
          },
          {
            title: '3. Psicopatología de las cualidades fundamentales de las vivencias o psicopatologías del Yo',
            subs: [
              { title: '3.a. El Yo: Psicología del Yo', page: 154 },
              { title: '3.1. Dimensión realidad-irrealidad', page: 167 },
              { title: '3.2. Dimensión actividad-pasividad', page: 175 },
              { title: '3.3. Dimensión adhesión-evitación', page: 176 },
              { title: '3.4. Dimensión dependencia-independencia', page: 177 }
            ]
          }
        ]
      },
      {
        part: 'III- ANÁLISIS DE LA FUNCIONALIDAD YOICA EN LOS TRASTORNOS DE LA PERSONALIDAD',
        page: 181,
        items: [
          { title: 'Análisis de la funcionalidad yoica en los trastornos de la personalidad', page: 181 }
        ]
      },
      {
        part: 'IV- DIAGNÓSTICO PSICOPATOLÓGICO, SINDROMÁTICO Y NOSOLÓGICO',
        page: 198,
        items: [
          { title: '1. Conceptos', page: 198 },
          { title: '2. Síndromes categoriales', page: 201 },
          { title: '3. Disfunciones yoicas', page: 216 }
        ]
      },
      {
        part: 'V- APORTES DEL DIAGNÓSTICO FENOMENOLÓGICO PARA LA PRÁCTICA TERAPÉUTICA',
        page: 218,
        items: [
          { title: 'A. Planteamiento del Problema', page: 218 },
          { title: 'B. El diagnóstico categorial y sus implicancias terapéuticas', page: 220 },
          { title: 'C. El diagnóstico dimensional y sus implicancias terapéuticas', page: 221 }
        ]
      }
    ],
    chapters: [
      { title: 'Portada (Pág. 1)', page: 1 },
      { title: 'Prólogo - Dra. Ivette Claudet T. (Pág. 2)', page: 2 },
      { title: 'Índice General (Pág. 3)', page: 3 },
      { title: 'I. Introducción: Definición de Objetivos (Pág. 4)', page: 4 },
      { title: 'Fundamentos Normalidad - Anormalidad (Pág. 7)', page: 7 },
      { title: 'Fenomenología Categorial y Dimensional (Pág. 27)', page: 27 },
      { title: 'Clasificación del Vivenciar Psicológico (Pág. 40)', page: 40 },
      { title: 'II. Psicología, Psicopatología y Semiología (Pág. 42)', page: 42 },
      { title: 'Sensación, Percepción y Representación (Pág. 48)', page: 48 },
      { title: 'Psicopatología del Pensamiento (Pág. 64)', page: 64 },
      { title: 'Psicopatología de la Afectividad (Pág. 90)', page: 90 },
      { title: 'Psicopatología de la Psicomotricidad (Pág. 100)', page: 100 },
      { title: 'Instrumentos: Conciencia (Pág. 116)', page: 116 },
      { title: 'Inteligencia (Pág. 137)', page: 137 },
      { title: 'Atención y Memoria (Pág. 145)', page: 145 },
      { title: 'Orientación (Pág. 153)', page: 153 },
      { title: 'Cualidades Fundamentales del Yo (Pág. 154)', page: 154 },
      { title: 'Dimensión Realidad-Irrealidad (Pág. 167)', page: 167 },
      { title: 'Dimensión Actividad-Pasividad (Pág. 175)', page: 175 },
      { title: 'Dimensión Adhesión-Evitación (Pág. 176)', page: 176 },
      { title: 'Dimensión Dependencia-Independencia (Pág. 177)', page: 177 },
      { title: 'III. Trastornos de la Personalidad (Pág. 181)', page: 181 },
      { title: 'IV. Diagnóstico Psicopatológico y Nosológico (Pág. 198)', page: 198 },
      { title: 'Síndromes Categoriales (Pág. 201)', page: 201 },
      { title: 'Disfunciones Yoicas (Pág. 216)', page: 216 },
      { title: 'V. Aportes para la Práctica Terapéutica (Pág. 218)', page: 218 }
    ],
    details: {
      edition: 'Edición Académica Universitaria (Santiago, Chile)',
      pages: '231 páginas completas',
      scope: 'Texto formativo e iniciador esencial para la especialidad psiquiátrica y evaluación clínica.',
      clinicalGuidance: 'Permite asentar las bases del método fenomenológico riguroso, suspendiendo explicaciones hipotéticas tempranas para entrenar el ojo clínico descriptivo.'
    }
  },
  {
    id: 'belloch-psicopatologia-vol1',
    title: 'Manual de Psicopatología (Volumen I)',
    category: 'books',
    categoryLabel: 'Manual de Referencia',
    isBook: true,
    code: 'LIB-BELLOCH-01',
    icon: '📚',
    author: 'Amparo Belloch, Bonifacio Sandín y Francisco Ramos',
    badge: 'Manual de Referencia • 476 Páginas',
    coverImage: '/libros/PORTADA_MANUAL DE PSICOPATOLOGÍA BELLOCH VOL 1.png',
    pdfUrl: '/libros/MANUAL DE PSICOPATOLOGÍA BELLOCH VOL 1.pdf',
    areas: ['PSICOPATOLOGÍA', 'SEMIOLOGÍA', 'PSICOLOGÍA CLÍNICA', 'PROCESOS PSICOLÓGICOS', 'ADICCIONES'],
    academicAffiliation: 'Amparo Belloch (Universidad de Valencia) • Bonifacio Sandín (UNED) • Francisco Ramos (Universidad de Salamanca) • McGraw-Hill / Interamericana de España',
    summary: 'Obra cumbre y manual de referencia esencial en lengua española para el estudio riguroso de la psicopatología. Aúna descripciones clínicas y semiológicas con la investigación experimental, modelos cognitivos y aportes neurobiológicos y sociales.',
    topics: [
      'Historia de la psicopatología y evolución conceptual',
      'Conceptos y modelos en psicopatología',
      'Métodos de investigación en psicopatología',
      'Clasificación y diagnóstico en psicopatología (sistemas nosológicos)',
      'Psicopatología de la atención',
      'Psicopatología de la percepción y la imaginación',
      'Psicopatología de la memoria',
      'Trastornos formales del pensamiento',
      'Psicopatología de los delirios',
      'Psicopatología del lenguaje y afasias',
      'Los trastornos del sueño',
      'Trastornos sexuales',
      'Alcoholismo (farmacología y dependencia)',
      'Drogodependencias y adicciones',
      'Trastornos alimentarios (Anorexia y Bulimia)',
      'Trastornos de control de impulsos: el juego patológico',
      'Trastornos psicomotores'
    ],
    categories: [
      'Psicopatología General y Modelos Teóricos',
      'Procesos Psicológicos y Cognitivos',
      'Trastornos Biológicos, Sueño y Sexualidad',
      'Adicciones, Dependencias y Control de Impulsos',
      'Trastornos de la Conducta Alimentaria y Psicomotricidad',
      'Evaluación y Diagnóstico Clínico'
    ],
    prologue: {
      author: 'Amparo Belloch, Bonifacio Sandín y Francisco Ramos',
      date: 'Prefacio a la edición original • Valencia, Madrid, Salamanca',
      paragraphs: [
        'Durante la última década, estamos asistiendo a un enorme desarrollo en lo que podríamos englobar bajo el término genérico de «ciencias de la salud». Se están realizando importantes avances en áreas como las neurociencias, la psicopatología experimental, la medicina conductual y la psicofisiología, que involucran tanto a los aspectos estrictamente teóricos o conceptuales como a los metodológicos. Asimismo, se está produciendo un importante y necesario acercamiento, cada vez más visible, entre las ciencias biológicas, las psicológicas y las sociales en todo lo que concierne a la salud y la enfermedad humanas. La psicopatología es, probablemente, una de las áreas de conocimiento científico donde más se han hecho notar estos cambios y avances.',
        'Nuestros métodos de investigación son más potentes y eficaces, lo que nos permite disponer de más y mejores datos para comprender la naturaleza de las diversas alteraciones psicopatológicas; se están formulando nuevas teorías, capaces de proporcionar mejores respuestas a los viejos problemas que tiene planteados nuestra disciplina, a la vez que se han reformulado y adaptado muchas de las que ya existían; y como consecuencia de todo ello, los psicólogos clínicos poseen hoy más y mejores herramientas para tratar con las alteraciones mentales y comportamentales, que constituyen su campo de trabajo cotidiano.',
        'Conscientes de todos estos aspectos, nos planteamos hace ya dos años elaborar un manual que reflejara de un modo comprensivo los avances a que antes aludíamos. Un manual que pudiera aunar las descripciones clínicas con los datos más relevantes que nos proporcionan las investigaciones actuales y con las teorías, hipótesis y modelos explicativos que los sustentan. En definitiva, un manual que pudiera ser de utilidad tanto para los estudiantes universitarios que inician su formación en psicopatología y psicología clínica, como para los investigadores y profesionales de la salud en general, y de la salud mental en particular.',
        'El manual cuenta con un amplio número de destacados colaboradores, todos ellos expertos investigadores o profesionales del campo de la psicopatología y psicología clínica. Todos los capítulos mantienen una estructura básica común, incluyendo un resumen sobre aspectos fundamentales tratados en el capítulo, una relación de términos clave definidos, y un conjunto de lecturas recomendadas para ampliar o profundizar en los tópicos abordados por el capítulo en cuestión. Agradecemos profundamente a los colaboradores el esfuerzo que han tenido que realizar y su cooperación para mantener esta estructura general.',
        'Con objeto de ofrecer al lector un cierto orden en la presentación de los diversos capítulos, hemos dividido la obra en seis partes (tres partes en cada volumen). La Parte I (Marco general) incluye los aspectos básicos y conceptuales de la psicopatología, necesarios para tratar cualquier problema psicopatológico particular. De este modo, se abordan los capítulos sobre evolución histórica de la psicopatología, conceptualización y modelos sobre la misma, estrategias generales de investigación, y problemática de la clasificación y diagnóstico de los trastornos psicopatológicos.',
        'La Parte II (Psicopatología y procesos psicológicos) trata de las anomalías que se producen en los procesos de conocimiento (las antiguamente denominadas «funciones»). En todos los capítulos se ha intentado ir más allá de la mera descripción semiológica tradicional, en la medida en que se ofrecen explicaciones de tales anomalías, sustentadas en los datos proporcionados por las investigaciones actuales que, a su vez, se basan en los modos, estrategias y modelos característicos de la psicología experimental «normal».',
        'La Parte III (Trastornos asociados a necesidades biológicas y adicciones) aborda el estudio de un grupo heterogéneo de alteraciones comportamentales relacionadas, primariamente, con necesidades o impulsos de naturaleza biológica. Ahora bien, es evidente que, aunque necesaria, la perspectiva biológica dista mucho de ser suficiente para comprender la génesis y el mantenimiento de tales trastornos. El componente social de los mismos es imprescindible para abordarlos de un modo cabal, especialmente en el caso de algunos de esta sección, que tienen en común además el carácter adictivo y de control del propio comportamiento por parte del individuo que los presenta.'
      ]
    },
    indexTree: [
      {
        part: 'PARTE I. MARCO GENERAL',
        page: 16,
        items: [
          {
            title: '1. Historia de la psicopatología (Esteban Coto, Yolanda Gómez-Fontanil y Amparo Belloch)',
            page: 16
          },
          {
            title: '2. Conceptos y modelos en psicopatología (Amparo Belloch, Bonifacio Sandín y Francisco Ramos)',
            page: 46
          },
          {
            title: '3. Métodos de investigación en psicopatología (Paloma Chorot, Carmen Pérez-Llantada y Bonifacio Sandín)',
            page: 82
          },
          {
            title: '4. Clasificación y diagnóstico en psicopatología (Serafín Lemos)',
            page: 106
          }
        ]
      },
      {
        part: 'PARTE II. PSICOPATOLOGÍA Y PROCESOS PSICOLÓGICOS',
        page: 134,
        items: [
          {
            title: '5. Psicopatología de la atención (Rosa M.ª Baños y Amparo Belloch)',
            page: 134
          },
          {
            title: '6. Psicopatología de la percepción y la imaginación (Amparo Belloch, Rosa M.ª Baños y Conxa Perpiñá)',
            page: 150
          },
          {
            title: '7. Psicopatología de la memoria (Margarita Diges y Conxa Perpiñá)',
            page: 182
          },
          {
            title: '8. Psicopatología del pensamiento (I): los trastornos formales del pensamiento (Yolanda Gómez-Fontanil y Esteban Coto)',
            page: 218
          },
          {
            title: '9. Psicopatología del pensamiento (II): los delirios (Rosa M.ª Baños y Amparo Belloch)',
            page: 238
          },
          {
            title: '10. Psicopatología del lenguaje (Francisco Ramos y Dionisio Manga)',
            page: 264
          }
        ]
      },
      {
        part: 'PARTE III. TRASTORNOS ASOCIADOS A NECESIDADES BIOLÓGICAS Y ADICCIONES',
        page: 306,
        items: [
          {
            title: '11. Los trastornos del sueño (Gualberto Buela-Casal y Juan Carlos Sierra)',
            page: 306
          },
          {
            title: '12. Trastornos sexuales (María Crespo, Francisco J. Labrador y M.ª Luisa de la Puente)',
            page: 322
          },
          {
            title: '13. Alcoholismo (Carlos M. G. Aragón y Marta Miquel)',
            page: 368
          },
          {
            title: '14. Drogodependencias (Elisardo Becoña)',
            page: 388
          },
          {
            title: '15. Trastornos alimentarios (Conxa Perpiñá)',
            page: 416
          },
          {
            title: '16. Trastornos de control de impulsos: el juego patológico (Cristina Robert y Cristina Botella)',
            page: 436
          },
          {
            title: '17. Trastornos psicomotores (Alfonso Blanco y Mercedes Borda)',
            page: 462
          }
        ]
      }
    ],
    chapters: [
      { title: 'Portada (Pág. 1)', page: 1 },
      { title: 'Contenido General (Pág. 6)', page: 6 },
      { title: 'Relación de Colaboradores (Pág. 8)', page: 8 },
      { title: 'Prefacio a la Edición Original (Pág. 10)', page: 10 },
      { title: 'Prefacio a la Edición Revisada (Pág. 12)', page: 12 },
      { title: 'Parte I - Cap. 1: Historia de la Psicopatología (Pág. 16)', page: 16 },
      { title: 'Parte I - Cap. 2: Conceptos y Modelos en Psicopatología (Pág. 46)', page: 46 },
      { title: 'Parte I - Cap. 3: Métodos de Investigación en Psicopatología (Pág. 82)', page: 82 },
      { title: 'Parte I - Cap. 4: Clasificación y Diagnóstico en Psicopatología (Pág. 106)', page: 106 },
      { title: 'Parte II - Cap. 5: Psicopatología de la Atención (Pág. 134)', page: 134 },
      { title: 'Parte II - Cap. 6: Percepción y la Imaginación (Pág. 150)', page: 150 },
      { title: 'Parte II - Cap. 7: Psicopatología de la Memoria (Pág. 182)', page: 182 },
      { title: 'Parte II - Cap. 8: Pensamiento (I): Trastornos Formales (Pág. 218)', page: 218 },
      { title: 'Parte II - Cap. 9: Pensamiento (II): Los Delirios (Pág. 238)', page: 238 },
      { title: 'Parte II - Cap. 10: Psicopatología del Lenguaje (Pág. 264)', page: 264 },
      { title: 'Parte III - Cap. 11: Los Trastornos del Sueño (Pág. 306)', page: 306 },
      { title: 'Parte III - Cap. 12: Trastornos Sexuales (Pág. 322)', page: 322 },
      { title: 'Parte III - Cap. 13: Alcoholismo (Pág. 368)', page: 368 },
      { title: 'Parte III - Cap. 14: Drogodependencias (Pág. 388)', page: 388 },
      { title: 'Parte III - Cap. 15: Trastornos Alimentarios (Pág. 416)', page: 416 },
      { title: 'Parte III - Cap. 16: Control de Impulsos: Juego Patológico (Pág. 436)', page: 436 },
      { title: 'Parte III - Cap. 17: Trastornos Psicomotores (Pág. 462)', page: 462 }
    ],
    details: {
      edition: 'Edición Revisada • McGraw-Hill / Interamericana de España',
      pages: '476 páginas completas (Volumen I)',
      scope: 'Obra de referencia internacional indispensable para psicólogos clínicos, psiquiatras e investigadores.',
      clinicalGuidance: 'Proporciona una fundamentación científica rigurosa y explicativa para la semiología clínica, uniendo el síntoma descriptivo con los procesos cognitivos y experimentales subyacentes.'
    }
  },
  {
    id: 'apir-psicopatologia',
    title: 'Manual de Psicopatología APIR',
    category: 'books',
    categoryLabel: 'Manual Especializado PIR',
    isBook: true,
    code: 'LIB-APIR-01',
    icon: '📚',
    author: 'Beatriz Torres Pardo, María Ángeles Barrantes Ortega y Kazuhiro Tajima Pozo',
    badge: 'Manual Especializado • 73 Páginas',
    coverImage: '/libros/PORTADA_MANUAL DE PSICOPATOLOGÍA APIR.png',
    pdfUrl: '/libros/MANUAL DE PSICOPATOLOGÍA APIR.pdf',
    areas: ['PSICOPATOLOGÍA', 'SEMIOLOGÍA', 'PROCESOS PSICOLÓGICOS', 'EVALUACIÓN CLÍNICA', 'PSICOLOGÍA CLÍNICA'],
    academicAffiliation: 'Academia APIR (Preparación PIR) • Dirección Pedagógica y Docente • Editorial Médica Marbán',
    summary: 'Manual de síntesis clínica y pedagógica de alto rendimiento para el estudio exhaustivo de la psicopatología. Abarca criterios de normalidad, modelos teóricos, sistemas clasificatorios (DSM/CIE) y la semiología detallada de la conciencia, atención, percepción, memoria, pensamiento, lenguaje, afectividad y psicomotricidad.',
    topics: [
      'Modelos en Psicopatología (Biológico, Conductual, Cognitivo)',
      'Criterios de Normalidad y Anormalidad Psicológica',
      'Sistemas Clasificatorios: Modelos Categoriales, Dimensionales e Híbridos',
      'Clasificaciones Psicopatológicas Internacionales (DSM-5 y CIE-10/CIE-11)',
      'Psicopatología de la Conciencia: Trastornos Cuantitativos y Cualitativos',
      'Psicopatología de la Atención y la Orientación (Espacial, Temporal, Autopsíquica)',
      'Psicopatología de la Sensopercepción: Distorsiones y Engaños (Alucinaciones y Pseudopercepciones)',
      'Psicopatología de la Memoria: Amnesias, Síndrome Amnésico, Demencias, Paramnesias y Parapraxias',
      'Psicopatología del Pensamiento: Trastornos del Curso (Formales) y del Contenido (Delirios)',
      'Psicopatología del Lenguaje: Afasias, Disfasias, Dislalias, Disfemia y Alteraciones en Trastornos Mentales',
      'Psicopatología de la Afectividad: Eutimia, Disforia, Tristeza Patológica, Aplanamiento y Labilidad',
      'Trastornos Psicomotores y de la Mímica: Estupor, Agitación, Catatonía, Tics, Temblores y Apraxias',
      'Bibliografía y Referencias Especializadas'
    ],
    categories: [
      'Modelos y Criterios en Psicopatología',
      'Sistemas Clasificatorios (DSM / CIE)',
      'Semiología de la Conciencia y la Atención',
      'Sensopercepción y Pensamiento',
      'Lenguaje y Afectividad',
      'Psicomotricidad Clínica'
    ],
    indexTree: [
      {
        part: 'TEMA 1. MODELOS EN PSICOPATOLOGÍA',
        page: 12,
        items: [
          { title: '1.1. Introducción', page: 12 },
          { title: '1.2. Criterios de normalidad psicológica', page: 12 },
          { title: '1.3. Principales modelos en psicopatología', page: 12 }
        ]
      },
      {
        part: 'TEMA 2. SISTEMAS CLASIFICATORIOS EN PSICOPATOLOGÍA',
        page: 14,
        items: [
          { title: '2.1. Introducción', page: 14 },
          { title: '2.2. Tipos de clasificación', page: 14 },
          { title: '2.3. Modelos de clasificación en psicopatología', page: 14 },
          { title: '2.4. Clasificaciones psicopatológicas internacionales (DSM y CIE)', page: 15 }
        ]
      },
      {
        part: 'TEMA 3. PSICOPATOLOGÍA DE LA CONCIENCIA',
        page: 22,
        items: [
          { title: '3.1. Introducción a la conciencia', page: 22 },
          { title: '3.2. Psicopatología de la conciencia (trastornos cuantitativos y cualitativos)', page: 22 }
        ]
      },
      {
        part: 'TEMA 4. PSICOPATOLOGÍA DE LA ATENCIÓN Y LA ORIENTACIÓN',
        page: 26,
        items: [
          { title: '4.1. Introducción', page: 26 },
          { title: '4.2. La atención como proceso cognitivo', page: 26 },
          { title: '4.3. Psicopatología clásica de la atención', page: 27 },
          { title: '4.4. Psicopatología clásica de la orientación', page: 28 },
          { title: '4.5. Alteraciones atencionales en trastornos mentales', page: 29 }
        ]
      },
      {
        part: 'TEMA 5. PSICOPATOLOGÍA DE LA SENSOPERCEPCIÓN',
        page: 30,
        items: [
          { title: '5.1. Introducción a la sensopercepción', page: 30 },
          { title: '5.2. Distorsiones perceptivas o sensoriales', page: 30 },
          { title: '5.3. Engaños perceptivos: Alucinaciones, pseudopercepciones y alucinosis', page: 31 }
        ]
      },
      {
        part: 'TEMA 6. PSICOPATOLOGÍA DE LA MEMORIA',
        page: 39,
        items: [
          { title: '6.1. Introducción a los procesos mnésicos', page: 39 },
          { title: '6.2. Amnesia retrógrada y anterógrada', page: 39 },
          { title: '6.3. Síndrome amnésico (Korsakoff y lesiones diencefálicas)', page: 40 },
          { title: '6.4. Amnesia y demencias', page: 41 },
          { title: '6.5. Amnesias funcionales o psicógenas', page: 41 },
          { title: '6.6. Hipermnesias', page: 42 },
          { title: '6.7. Paramnesias y parapraxias (déjà vu, confabulación, falsos reconocimientos)', page: 42 },
          { title: '6.8. Alteraciones mnésicas en trastornos mentales', page: 42 }
        ]
      },
      {
        part: 'TEMA 7. PSICOPATOLOGÍA DEL PENSAMIENTO',
        page: 45,
        items: [
          { title: '7.1. Introducción al pensamiento', page: 45 },
          { title: '7.2. Trastornos formales o del curso del pensamiento (fuga de ideas, disgregación, bloqueo)', page: 45 },
          { title: '7.3. Trastornos del contenido del pensamiento: Delirios e ideas sobrevaloradas', page: 46 }
        ]
      },
      {
        part: 'TEMA 8. PSICOPATOLOGÍA DEL LENGUAJE',
        page: 52,
        items: [
          { title: '8.1. Introducción al lenguaje', page: 52 },
          { title: '8.2. Afasias (Broca, Wernicke, Conducción, Global, Transcorticales)', page: 52 },
          { title: '8.3. Disfasias infantiles', page: 55 },
          { title: '8.4. Dislalias infantiles y retraso simple del lenguaje', page: 56 },
          { title: '8.5. Disfemia o tartamudez', page: 56 },
          { title: '8.6. Alteraciones del lenguaje en trastornos mentales', page: 57 }
        ]
      },
      {
        part: 'TEMA 9. PSICOPATOLOGÍA DE LA AFECTIVIDAD',
        page: 60,
        items: [
          { title: '9.1. Introducción a la afectividad', page: 60 },
          { title: '9.2. Alteraciones de la afectividad (tristeza, euforia, anhedonia, aplanamiento, labilidad)', page: 60 }
        ]
      },
      {
        part: 'TEMA 10. TRASTORNOS PSICOMOTORES',
        page: 62,
        items: [
          { title: '10.1. Introducción a la psicomotricidad', page: 62 },
          { title: '10.2. Trastornos psicomotores (agitación, estupor, catatonía, temblores, tics, apraxias)', page: 62 },
          { title: '10.3. Trastornos de la mímica (hipermimias, hipomimias, dismimias)', page: 67 }
        ]
      },
      {
        part: 'BIBLIOGRAFÍA',
        page: 68,
        items: [
          { title: 'Referencias bibliográficas especializadas', page: 68 }
        ]
      }
    ],
    chapters: [
      { title: 'Portada (Pág. 1)', page: 1 },
      { title: 'Créditos y Autores (Pág. 5)', page: 6 },
      { title: 'Recomendaciones de Estudio (Pág. 7)', page: 8 },
      { title: 'Índice General (Pág. 9)', page: 10 },
      { title: 'Tema 1: Modelos en Psicopatología (Pág. 11)', page: 12 },
      { title: 'Tema 2: Sistemas Clasificatorios (Pág. 13)', page: 14 },
      { title: 'Tema 3: Psicopatología de la Conciencia (Pág. 21)', page: 22 },
      { title: 'Tema 4: Psicopatología de la Atención y Orientación (Pág. 25)', page: 26 },
      { title: 'Tema 5: Psicopatología de la Sensopercepción (Pág. 29)', page: 30 },
      { title: 'Tema 6: Psicopatología de la Memoria (Pág. 38)', page: 39 },
      { title: 'Tema 7: Psicopatología del Pensamiento y Delirios (Pág. 44)', page: 45 },
      { title: 'Tema 8: Psicopatología del Lenguaje (Pág. 51)', page: 52 },
      { title: 'Tema 9: Psicopatología de la Afectividad (Pág. 59)', page: 60 },
      { title: 'Tema 10: Trastornos Psicomotores y Mímica (Pág. 61)', page: 62 },
      { title: 'Bibliografía (Pág. 67)', page: 68 }
    ],
    details: {
      edition: '1.ª Edición - Editorial Médica Marbán / Academia APIR',
      pages: '73 páginas completas',
      scope: 'Manual de referencia formativa PIR y psicopatología clínica básica y avanzada.',
      clinicalGuidance: 'Esquema conceptual y semiológico de alta precisión para diagnóstico diferencial rápido, exploración psicopatológica por áreas del vivenciar y preparación técnica rigurosa.'
    }
  },
  {
    id: 'eedp-desarrollo-psicomotor',
    title: 'Escala de Evaluación del Desarrollo Psicomotor de 0-24 Meses (E.E.D.P.)',
    category: 'books',
    categoryLabel: 'Manual e Instrumento Estandarizado',
    isBook: true,
    code: 'LIB-EEDP-01',
    icon: '👶',
    author: 'Soledad Rodríguez, Violeta Arancibia y Consuelo Undurraga',
    badge: 'Instrumento Estandarizado • 92 Páginas',
    coverImage: '/libros/PORTADA_ESCALA DE EVALUACION DEL DESARROLLO PSICOMOTOR DE 0-24 MESES.png',
    pdfUrl: '/libros/ESCALA DE EVALUACION DEL DESARROLLO PSICOMOTOR DE 0-24 MESES.pdf',
    areas: ['EVALUACIÓN CLÍNICA', 'PSICOMETRÍA', 'DESARROLLO INFANTIL', 'NEUROPSICOLOGÍA', 'SEMIOLOGÍA', 'ATENCIÓN TEMPRANA'],
    academicAffiliation: 'Psicólogas e Investigadoras de la Pontificia Universidad Católica de Chile • Servicio Nacional de Salud (SNS) • Editorial Galdoc',
    summary: 'Primer instrumento psicométrico estandarizado para la medición del desarrollo psicomotor en lactantes de 0 a 24 meses. Consta de 75 ítems (5 por cada uno de los 15 grupos etarios) que evalúan cuatro áreas fundamentales: Motora (M), Coordinación (C), Lenguaje (L) y Social (S). Incluye la batería completa de prueba, manual detallado de administración, hojas de registro y perfil, tablas de conversión a Coeficiente de Desarrollo (Puntaje Estándar) y criterios de corrección.',
    topics: [
      'Antecedentes teóricos y justificación del desarrollo psicomotor en los primeros 2 años',
      'Las 4 áreas del desarrollo: Motora (M), Coordinación (C), Lenguaje (L) y Social (S)',
      'Estructura de la prueba: 75 ítems distribuidos en 15 grupos de edad (1 a 24 meses)',
      'Batería de prueba y materiales estandarizados (campanilla, argolla, cuchara, cubos, etc.)',
      'Manual de administración detallado ítem por ítem con criterio de crédito',
      'Hojas de registro: protocolo de prueba, perfil psicomotor y gráfico evolutivo',
      'Cálculo de la Edad Cronológica (E.C.) en días y meses',
      'Determinación del Mes Base y cálculo de la Edad Mental (E.M.) ponderada',
      'Tablas de conversión de la razón EM/EC a Coeficiente de Desarrollo (Puntaje Estándar)',
      'Interpretación clínica: normalidad, rezago, riesgo y retraso del desarrollo',
      'Instrucciones específicas y ejemplos prácticos de corrección y casos clínicos',
      'Propiedades psicométricas: estandarización, objetividad, validez y confiabilidad test-retest'
    ],
    categories: [
      'Evaluación del Desarrollo Infantil',
      'Psicometría y Escalas Estandarizadas',
      'Neurodesarrollo y Atención Temprana',
      'Pediatría y Salud Infantil',
      'Semiología y Examen Clínico del Lactante'
    ],
    prologue: {
      author: 'Dr. Hernán Montenegro A. (SNS) & Sergio Maltés G. (PUC)',
      date: 'Santiago de Chile • 1974 - 1978',
      paragraphs: [
        'PRÓLOGO I (Dr. Hernán Montenegro A. - Jefe Sección Salud Mental, Servicio Nacional de Salud, Santiago de Chile, 1974):',
        'La Escala de Evaluación del Desarrollo Psicomotor, elaborada por las psicólogas S. Rodríguez, V. Arancibia y C. Undurraga, representa un trabajo de extraordinaria significación por varios conceptos.',
        'En primer término constituye el primer instrumento de medición de desarrollo psicomotor estandarizado en lactantes chilenos. La metodología usada para este propósito se ajusta a las más estrictas normas científicas, garantizando de esta manera su validez. Sumado a este mérito de por sí relevante, está su simplicidad y factibilidad de ser administrado por personas o profesionales no especialistas.',
        'Esta ventaja, en un país como el nuestro donde los recursos especializados en Salud Mental son tan escasos, permite su aplicación a vastos sectores de niños, por personal paramédico del Sector Salud, el que con muy escaso adiestramiento previo se ha probado ya que la puede utilizar eficientemente. Esta Escala de Desarrollo viene a llenar un vacío largamente sentido por los diversos profesionales que en su quehacer diario deben atender ese período de la vida del niño que es tan crítico y decisivo en el futuro del individuo, como es el período de 0 a 2 años.',
        'PRÓLOGO II (Sergio Maltés G. - Sub-Director de Investigaciones, Escuela de Psicología, Pontificia U. Católica de Chile, 1978):',
        'La Escala de Evaluación del Desarrollo Psicomotor, elaborada por Rodríguez, Arancibia y Undurraga en 1974, se ha constituido, con el correr del tiempo, en uno de los instrumentos más representativos de la evaluación del nivel de desarrollo de funciones psicológicas en Chile.',
        'En estos cuatro años, una serie de estudios realizados por psicólogos y educadores han corroborado la utilidad de un instrumento que permite evaluar las condiciones de entrada de los niños a programas de intervención, los que, al modificar las condiciones deficitarias, ayudan al sujeto a alcanzar un nivel de desarrollo normal para su edad cronológica. Por estas mismas razones, la Escala es capaz de evaluar, en forma objetiva, válida y confiable el éxito del programa de intervención.',
        'La Escala de Evaluación del Desarrollo Psicomotor llena una necesidad imperiosa en la Psicología chilena, cual es la de desarrollar instrumentos adecuados a nuestra idiosincrasia. Estos deben constituirse en pilares fundamentales para la investigación psicométrica y educacional.'
      ]
    },
    indexTree: [
      {
        part: 'PRÓLOGOS Y PREFACIO',
        page: 2,
        items: [
          { title: 'Prólogo a la primera edición (Dr. Hernán Montenegro A., SNS 1974)', page: 2 },
          { title: 'Prólogo a la tercera edición (Sergio Maltés G., PUC 1978)', page: 3 },
          { title: 'Prefacio a la tercera edición (Soledad Rodríguez S.)', page: 4 }
        ]
      },
      {
        part: 'PRIMERA PARTE: Antecedentes Teóricos y Descripción de la Escala',
        page: 5,
        items: [
          { title: 'I. Antecedentes teóricos del desarrollo psicomotor', page: 6 },
          {
            title: 'II. Descripción de la Escala de Evaluación del Desarrollo Psicomotor (E.E.D.P.)',
            page: 10,
            subs: [
              { title: '1. Áreas del desarrollo evaluadas: Motora (M), Lenguaje (L), Social (S), Coordinación (C)', page: 10 }
            ]
          }
        ]
      },
      {
        part: 'SEGUNDA PARTE: La Escala de Evaluación del Desarrollo Psicomotor 0 a 24 Meses',
        page: 13,
        items: [
          { title: 'I. Batería de prueba: materiales requeridos y distribución por rango de edad', page: 14 },
          {
            title: 'II. Manual de administración (75 ítems ordenados por edad cronológica)',
            page: 17,
            subs: [
              { title: 'Mes 1 a Mes 5 (Ítems 1 al 25)', page: 17 },
              { title: 'Mes 6 a Mes 10 (Ítems 26 al 50)', page: 22 },
              { title: 'Mes 12 a Mes 24 (Ítems 51 al 75)', page: 28 }
            ]
          },
          { title: 'III. Hojas de registro: protocolo, perfil y gráfico del desarrollo psicomotor', page: 35 },
          { title: 'IV. Tablas de puntajes: conversión de razón EM/EC a Coeficiente de Desarrollo (Puntaje Estándar)', page: 42 }
        ]
      },
      {
        part: 'TERCERA PARTE: Instrucciones para la Administración y Ejemplos de Corrección',
        page: 70,
        items: [
          {
            title: 'I. Instrucciones específicas y criterios de corrección',
            page: 71,
            subs: [
              { title: '1) Edad cronológica (E.C.) en días y meses', page: 71 },
              { title: '2) Edad Mental (E.M.): mes base y ponderaciones adicionales', page: 71 },
              { title: '3) Razón entre Edad Mental y Edad Cronológica (EM/EC)', page: 73 },
              { title: '4) Coeficiente de Desarrollo (C.D.) y 5) Perfil de Desarrollo', page: 73 }
            ]
          },
          { title: 'II. Ejemplos de corrección y sistemas de evaluación (Casos clínicos)', page: 75 }
        ]
      },
      {
        part: 'CUARTA PARTE: Características Estadísticas de la Escala',
        page: 80,
        items: [
          { title: 'I. Criterio de selección de la muestra de estandarización', page: 81 },
          { title: 'II. Características de objetividad, confiabilidad, validez y obtención de normas', page: 82 },
          { title: 'III. Confiabilidad y error de medición de la Escala', page: 86 },
          { title: 'IV. Conversión de la razón EM/EC a Coeficiente de Desarrollo (Puntaje Estándar)', page: 87 }
        ]
      },
      {
        part: 'BIBLIOGRAFÍA BÁSICA E ÍNDICE DE MATERIAS',
        page: 89,
        items: [
          { title: 'Bibliografía básica', page: 89 },
          { title: 'Índice de materias', page: 91 }
        ]
      }
    ],
    chapters: [
      { title: 'Portada (Pág. 1)', page: 1 },
      { title: 'Prólogo Primera Edición (Pág. 2)', page: 2 },
      { title: 'Prólogo Tercera Edición (Pág. 3)', page: 3 },
      { title: 'Prefacio (Pág. 4)', page: 4 },
      { title: 'Antecedentes Teóricos (Pág. 6)', page: 6 },
      { title: 'Descripción de la Escala y Áreas (Pág. 10)', page: 10 },
      { title: 'Batería de Prueba y Materiales (Pág. 14)', page: 14 },
      { title: 'Manual de Administración: Ítems 1-25 (Pág. 17)', page: 17 },
      { title: 'Manual de Administración: Ítems 26-50 (Pág. 22)', page: 22 },
      { title: 'Manual de Administración: Ítems 51-75 (Pág. 28)', page: 28 },
      { title: 'Hojas de Registro y Perfil (Pág. 35)', page: 35 },
      { title: 'Tablas EM/EC a Coeficiente de Desarrollo (Pág. 42)', page: 42 },
      { title: 'Cálculo de Edad Cronológica y Edad Mental (Pág. 71)', page: 71 },
      { title: 'Razón EM/EC y Coeficiente de Desarrollo (Pág. 73)', page: 73 },
      { title: 'Ejemplos de Corrección y Casos Clínicos (Pág. 75)', page: 75 },
      { title: 'Características Estadísticas (Pág. 80)', page: 80 },
      { title: 'Confiabilidad y Error de Medición (Pág. 86)', page: 86 },
      { title: 'Conversión EM/EC a CD (Pág. 87)', page: 87 },
      { title: 'Bibliografía Básica (Pág. 89)', page: 89 },
      { title: 'Índice de Materias (Pág. 91)', page: 91 }
    ],
    details: {
      edition: '3.ª Edición - Editorial Galdoc / Santiago de Chile',
      pages: '92 páginas completas',
      scope: 'Manual de referencia psicométrica y clínica pediátrica para evaluación del lactante de 0 a 24 meses.',
      clinicalGuidance: 'Instrumento clave para el control de salud infantil, pesquisa precoz de rezago o retraso en neurodesarrollo y diseño de programas de estimulación temprana.'
    }
  },
  {
    id: 'introduccion-psicometria-tornimbeni',
    title: 'Introducción a la Psicometría',
    category: 'books',
    categoryLabel: 'Manual de Psicometría',
    isBook: true,
    code: 'LIB-PSI-TOR-01',
    icon: '📐',
    author: 'Silvia Tornimbeni, Edgardo Pérez y Fabián Olaz (compiladores)',
    badge: 'Paidós • 288 Páginas • 1.ª Edición 2008',
    coverImage: '/libros/PORTADA_INTRODUCCIÓN A LA PSICOMETRÍA SILVIA TORNIMBENI EDGARDO PÉREZ FABIÁN OLAZ.webp',
    pdfUrl: '/libros/INTRODUCCIÓN A LA PSICOMETRÍA SILVIA TORNIMBENI EDGARDO PÉREZ FABIÁN OLAZ.pdf',
    areas: ['PSICOMETRÍA', 'EVALUACIÓN CLÍNICA', 'TESTS PSICOMÉTRICOS', 'INVESTIGACIÓN'],
    academicAffiliation: 'Universidad Nacional de Córdoba • Paidós, Colección Evaluación Psicológica',
    summary: 'Manual de referencia para la medición psicológica: clasificación de tests, confiabilidad, validez, interpretación de puntuaciones, construcción y adaptación transcultural de instrumentos, teoría clásica de los tests, teoría de respuesta al ítem y análisis psicométricos con SPSS.',
    topics: [
      'Problemática de la medición psicológica y reseña histórica',
      'Clasificación de los tests: ejecución máxima y comportamiento típico',
      'Confiabilidad, validez e interpretación referida a normas',
      'Construcción de tests, adaptación transcultural y análisis de ítems',
      'Teoría clásica de los tests, TRI y análisis con SPSS'
    ],
    indexTree: [
      { part: 'PRIMERA PARTE: Fundamentos de la medición en psicología', page: 19, items: [
        { title: '1. Problemática de la medición psicológica', page: 19 },
        { title: '1.2. Psicometría y tests psicológicos', page: 21 },
        { title: '1.3. Reseña histórica', page: 28 },
        { title: '2. Clasificación de los tests', page: 39 },
        { title: '2.1. Tests de ejecución máxima', page: 40 },
        { title: '2.2. Tests de comportamiento típico', page: 49 }
      ]},
      { part: 'SEGUNDA PARTE: Normas técnicas', page: 69, items: [
        { title: '3. Confiabilidad', page: 71 },
        { title: '3.4. Dimensiones de la confiabilidad', page: 80 },
        { title: '3.5. Métodos para verificar la confiabilidad', page: 81 },
        { title: '4. Validez', page: 101 },
        { title: '4.3. Utilidad en contextos de clasificación', page: 125 },
        { title: '5. Interpretación de puntuaciones', page: 137 },
        { title: '6. Construcción de tests', page: 161 },
        { title: '6.4. Análisis factorial y de ítems', page: 169 },
        { title: '7. Adaptación de tests a otras culturas', page: 191 },
        { title: '7.4. Métodos de adaptación', page: 197 }
      ]},
      { part: 'TERCERA PARTE: Teoría de los tests y apéndice', page: 209, items: [
        { title: '8. Teoría clásica de los tests', page: 209 },
        { title: '9. Teoría de respuesta al ítem', page: 217 },
        { title: 'Apéndice: análisis psicométricos con SPSS', page: 245 },
        { title: '1. Correlación bivariada', page: 246 },
        { title: '2. Coeficiente alfa de Cronbach', page: 253 },
        { title: '3. Análisis de regresión múltiple', page: 258 },
        { title: 'Referencias bibliográficas', page: 269 }
      ]}
    ],
    chapters: [
      { title: 'Los autores (Pág. 9)', page: 9 },
      { title: 'Cap. 1: Problemática de la medición (Pág. 19)', page: 19 },
      { title: 'Cap. 2: Clasificación de los tests (Pág. 39)', page: 39 },
      { title: 'Cap. 3: Confiabilidad (Pág. 71)', page: 71 },
      { title: 'Cap. 4: Validez (Pág. 101)', page: 101 },
      { title: 'Cap. 5: Interpretación de puntuaciones (Pág. 137)', page: 137 },
      { title: 'Cap. 6: Construcción de tests (Pág. 161)', page: 161 },
      { title: 'Cap. 7: Adaptación a otras culturas (Pág. 191)', page: 191 },
      { title: 'Cap. 8: Teoría clásica de los tests (Pág. 209)', page: 209 },
      { title: 'Cap. 9: Teoría de respuesta al ítem (Pág. 217)', page: 217 },
      { title: 'Apéndice: análisis con SPSS (Pág. 245)', page: 245 },
      { title: 'Referencias bibliográficas (Pág. 269)', page: 269 }
    ],
    details: {
      edition: '1.ª Edición, Paidós, Buenos Aires, 2008. ISBN 978-950-12-6085-4',
      pages: '288 páginas',
      scope: 'Fundamentos y normas técnicas de la evaluación psicológica y los tests.',
      clinicalGuidance: 'Obra de consulta obligada al construir, adaptar o interpretar instrumentos psicométricos.'
    }
  },
  {
    id: 'domjan-aprendizaje-conducta',
    title: 'Principios de aprendizaje y conducta',
    category: 'books',
    categoryLabel: 'Manual de Aprendizaje y Conducta',
    isBook: true,
    code: 'LIB-APR-DOM-01',
    icon: '🧠',
    author: 'Michael Domjan • Con contribuciones de James W. Grau • Cuaderno de trabajo de Mark A. Krause',
    badge: 'Cengage Learning • 6.ª Edición • 12 Capítulos',
    coverImage: '/libros/PORTADA_Principios de aprendizaje y conducta - Domjan 9th.png',
    pdfUrl: '/libros/Principios de aprendizaje y conducta - Domjan 9th.pdf',
    areas: ['APRENDIZAJE', 'PSICOTERAPIA CONDUCTUAL', 'PSICOPATOLOGÍA', 'EVALUACIÓN CLÍNICA', 'INVESTIGACIÓN'],
    academicAffiliation: 'University of Texas at Austin • Traducción: Dra. María Elena Ortiz Salinas (UNAM)',
    summary: 'Tratado de aprendizaje y conducta que cubre habituación y sensibilización, condicionamiento clásico e instrumental, programas de reforzamiento, control por estímulos, extinción, control aversivo, cognición comparada y modelos animales aplicados a la conducta humana.',
    topics: [
      'Conducta provocada, habituación y sensibilización',
      'Condicionamiento clásico y instrumental: fundamentos y mecanismos',
      'Programas de reforzamiento y conducta de elección',
      'Control de la conducta por el estímulo, extinción y control aversivo',
      'Cognición comparada, memoria y temas especiales'
    ],
    indexTree: [
      { part: 'FUNDAMENTOS', page: 1, items: [
        { title: '1. Introducción', page: 1 },
        { title: '2. Conducta provocada, habituación y sensibilización', page: 31 },
        { title: '3. Condicionamiento clásico: fundamentos', page: 67 },
        { title: '4. Condicionamiento clásico: mecanismos', page: 103 }
      ]},
      { part: 'APRENDIZAJE INSTRUMENTAL Y CONTROL', page: 143, items: [
        { title: '5. Condicionamiento instrumental: fundamentos', page: 143 },
        { title: '6. Programas de reforzamiento y conducta de elección', page: 185 },
        { title: '7. Condicionamiento instrumental: mecanismos motivacionales', page: 219 },
        { title: '8. Control de la conducta por el estímulo', page: 257 },
        { title: '9. Extinción de la conducta condicionada', page: 299 },
        { title: '10. Control aversivo: evitación y castigo', page: 333 }
      ]},
      { part: 'COGNICIÓN COMPARADA', page: 375, items: [
        { title: '11. Cognición comparada I: mecanismos de la memoria', page: 375 },
        { title: '12. Cognición comparada II: temas especiales', page: 419 }
      ]}
    ],
    chapters: [
      { title: 'Cap. 1: Introducción (Pág. 1)', page: 1 },
      { title: 'Cap. 2: Habituación y sensibilización (Pág. 31)', page: 31 },
      { title: 'Cap. 3: Condicionamiento clásico: fundamentos (Pág. 67)', page: 67 },
      { title: 'Cap. 4: Condicionamiento clásico: mecanismos (Pág. 103)', page: 103 },
      { title: 'Cap. 5: Condicionamiento instrumental (Pág. 143)', page: 143 },
      { title: 'Cap. 6: Programas de reforzamiento (Pág. 185)', page: 185 },
      { title: 'Cap. 7: Mecanismos motivacionales (Pág. 219)', page: 219 },
      { title: 'Cap. 8: Control por el estímulo (Pág. 257)', page: 257 },
      { title: 'Cap. 9: Extinción (Pág. 299)', page: 299 },
      { title: 'Cap. 10: Control aversivo (Pág. 333)', page: 333 },
      { title: 'Cap. 11: Cognición comparada I (Pág. 375)', page: 375 },
      { title: 'Cap. 12: Cognición comparada II (Pág. 419)', page: 419 }
    ],
    details: {
      edition: 'Sexta edición en español, Cengage Learning, ISBN 978-607-481-327-2',
      pages: '12 capítulos',
      scope: 'Principios experimentales del aprendizaje y su traslación a la psicoterapia conductual.',
      clinicalGuidance: 'Base teórica para diseñar intervenciones de exposición, reforzamiento y cambio de conducta.'
    }
  },
  {
    id: 'kaplan-sinopsis-psiquiatria',
    title: 'Sinopsis de Psiquiatría',
    category: 'books',
    categoryLabel: 'Manual de Psiquiatría Clínica',
    isBook: true,
    code: 'LIB-PSI-KAP-01',
    icon: '🩺',
    author: 'Benjamin J. Sadock y Virginia A. Sadock',
    badge: '10.ª Edición • Wolters Kluwer / Lippincott Williams & Wilkins',
    coverImage: '/libros/PORTADA_Sinopsis de psiquiatría KAPLAN & SADOCK.jpg',
    pdfUrl: '/libros/Sinopsis de psiquiatría KAPLAN & SADOCK.pdf',
    areas: ['PSICOPATOLOGÍA', 'SEMIOLOGÍA', 'EVALUACIÓN CLÍNICA', 'PSIQUIATRÍA', 'URGENCIAS'],
    academicAffiliation: 'Kaplan & Sadock • Sinopsis de Psiquiatría, 10.ª edición',
    summary: 'Manual psiquiátrico de referencia con clasificación y escalas, exploración clínica, pruebas neuropsicológicas, delirium y demencia, trastornos por sustancias, psicosis, ánimo, ansiedad, somatomorfos, conducta alimentaria, sueño, personalidad, urgencias y psiquiatría infantil y geriátrica.',
    topics: [
      'Clasificación en psiquiatría y escalas de evaluación',
      'Delirium, demencia y trastornos cognitivos',
      'Trastornos por sustancias, psicosis, ánimo y ansiedad',
      'Trastornos de la personalidad, del sueño, urgencias y psicoterapias',
      'Psiquiatría infantil, del adolescente y geriátrica'
    ],
    indexTree: [
      { part: 'FUNDAMENTOS Y EXPLORACIÓN', page: 178, items: [
        { title: '5. Pruebas de neuropsicología clínica', page: 178 },
        { title: '8. Signos y síntomas en psiquiatría', page: 272 },
        { title: '9. Clasificación y escalas de evaluación', page: 284 },
        { title: '9.2. Escalas de evaluación psiquiátrica', page: 309 },
        { title: '10. Delirium, demencia y trastornos cognitivos', page: 319 }
      ]},
      { part: 'TRASTORNOS DEL ADULTO', page: 381, items: [
        { title: '12. Trastornos relacionados con sustancias', page: 381 },
        { title: '13. Esquizofrenia', page: 467 },
        { title: '14. Otros trastornos psicóticos', page: 498 },
        { title: '15. Trastornos del estado de ánimo', page: 527 },
        { title: '16. Trastornos de ansiedad', page: 579 },
        { title: '17. Trastornos somatomorfos', page: 634 },
        { title: '20. Trastornos disociativos', page: 665 },
        { title: '23. Trastornos de la conducta alimentaria', page: 727 },
        { title: '24. Sueño normal y trastornos del sueño', page: 749 },
        { title: '27. Trastornos de la personalidad', page: 791 }
      ]},
      { part: 'URGENCIAS, TRATAMIENTOS Y PSIQUIATRÍA INFANTIL', page: 897, items: [
        { title: '34. Medicina psiquiátrica de urgencia', page: 897 },
        { title: '34.1. Suicidio', page: 897 },
        { title: '35. Psicoterapias', page: 924 },
        { title: '36. Terapias biológicas', page: 976 },
        { title: '37. Psiquiatría infantil: evaluación y exploración', page: 1127 },
        { title: '43. Trastornos por déficit de atención', page: 1206 },
        { title: '49. Depresión y suicidio en la niñez y adolescencia', page: 1258 },
        { title: '56. Psiquiatría geriátrica', page: 1348 }
      ]}
    ],
    chapters: [
      { title: 'Cap. 9: Clasificación y escalas (Pág. 284)', page: 284 },
      { title: 'Cap. 10: Delirium, demencia y cognitivos (Pág. 319)', page: 319 },
      { title: 'Cap. 12: Trastornos por sustancias (Pág. 381)', page: 381 },
      { title: 'Cap. 13: Esquizofrenia (Pág. 467)', page: 467 },
      { title: 'Cap. 15: Trastornos del estado de ánimo (Pág. 527)', page: 527 },
      { title: 'Cap. 16: Trastornos de ansiedad (Pág. 579)', page: 579 },
      { title: 'Cap. 17: Trastornos somatomorfos (Pág. 634)', page: 634 },
      { title: 'Cap. 20: Trastornos disociativos (Pág. 665)', page: 665 },
      { title: 'Cap. 23: Conducta alimentaria (Pág. 727)', page: 727 },
      { title: 'Cap. 24: Trastornos del sueño (Pág. 749)', page: 749 },
      { title: 'Cap. 27: Trastornos de la personalidad (Pág. 791)', page: 791 },
      { title: 'Cap. 34: Urgencia psiquiátrica (Pág. 897)', page: 897 },
      { title: 'Cap. 43: Trastornos por déficit de atención (Pág. 1206)', page: 1206 },
      { title: 'Cap. 49: Suicidio infantil y adolescente (Pág. 1258)', page: 1258 },
      { title: 'Cap. 56: Psiquiatría geriátrica (Pág. 1348)', page: 1348 }
    ],
    details: {
      edition: '10.ª Edición, ISBN 978-1-60547-573-1',
      pages: 'Capítulos 1-57',
      scope: 'Referencia clínica psiquiátrica, diagnóstica y terapéutica.',
      clinicalGuidance: 'Contrastar siempre los criterios aquí resumidos con la edición vigente del manual diagnóstico aplicable.'
    }
  },
  {
    "id": "nelson-ortiz-escala-abreviada",
    "title": "Escala Abreviada de Desarrollo (EAD-1)",
    "category": "books",
    "categoryLabel": "Manual e Instrumento Estandarizado",
    "isBook": true,
    "code": "LIB-ORTIZ-EAD-01",
    "icon": "👶",
    "author": "Dr. Nelson Ortiz Pinilla",
    "badge": "Instrumento Estandarizado • 63 Páginas • 0 a 60 Meses",
    "coverImage": "/libros/PORTADA_NELSON ORTIZ escala-abreviada-de-desarrollo.png",
    "pdfUrl": "/libros/NELSON ORTIZ escala-abreviada-de-desarrollo.pdf",
    "areas": [
      "DESARROLLO INFANTIL",
      "NEURODESARROLLO",
      "EVALUACIÓN CLÍNICA",
      "PSICOMETRÍA",
      "PEDIATRÍA",
      "ATENCIÓN TEMPRANA"
    ],
    "academicAffiliation": "Consultor UNICEF • Ministerio de Salud de Colombia • División de Salud Materno-Infantil",
    "summary": "La Escala Abreviada de Desarrollo (EAD-1), elaborada por el Dr. Nelson Ortiz Pinilla bajo los auspicios del Ministerio de Salud de Colombia y UNICEF, es uno de los instrumentos de cribado y tamizaje del desarrollo infantil temprano más ampliamente difundidos y validados en América Latina. Diseñada para evaluar de forma ágil y confiable a niños desde el nacimiento hasta los 60 meses (5 años) de edad, la escala explora 4 áreas fundamentales del neurodesarrollo: Motricidad Gruesa (Área A), Motricidad Fino-Adaptativa (Área B), Audición y Lenguaje (Área C) y Personal-Social (Área D). Consta de 120 ítems rigurosamente estandarizados organizados en 8 rangos etarios cronológicos, incluyendo criterios de observación unificados, hoja de registro clínico y tablas de baremos normativos (Puntajes Percentil, T y T normalizado) para clasificar el nivel de desarrollo en cuatro categorías: Alerta (Riesgo), Medio, Medio-Alto y Alto.",
    "topics": [
      "Fundamentación conceptual del desarrollo como proceso y sistema biopsicosocial",
      "Área Motricidad Gruesa (A): control postural, locomoción, tono y equilibrio",
      "Área Motricidad Fino-Adaptativa (B): coordinación óculo-manual, prensión y grafomotricidad",
      "Área Audición y Lenguaje (C): comunicación verbal, vocalizaciones y comprensión lingüística",
      "Área Personal-Social (D): interacción afectiva, apego, autonomía, alimentación y normas",
      "Condiciones físicas del examen, materiales estandarizados e instrucciones a la madre",
      "Criterios de administración: punto de inicio por edad cronológica y regla de corte",
      "Hoja de registro clínico y formulario estandarizado de aplicación de la EAD-1",
      "Parámetros normativos y tablas de puntuación por grupos etarios (1 a 60 meses)",
      "Interpretación diagnóstica: Alerta (Sospecha de Rezago/Retraso), Medio, Medio-Alto y Alto",
      "Detección temprana de alteraciones del neurodesarrollo y pautas de derivación oportuna",
      "Propiedades psicométricas: confiabilidad test-retest, validez y normas poblacionales"
    ],
    "categories": [
      "Evaluación del Desarrollo Infantil",
      "Psicometría y Escalas de Tamizaje",
      "Neurodesarrollo y Atención Temprana",
      "Pediatría y Salud Infantil",
      "Semiología del Lactante y Preescolar"
    ],
    "prologue": {
      "author": "Dr. Nelson Ortiz Pinilla (Consultor - UNICEF)",
      "date": "Santafé de Bogotá, Colombia • Noviembre de 1999",
      "paragraphs": [
        "Sin lugar a dudas, el disponer de instrumentos confiables, adaptados y normalizados a la cultura regional, ha sido una de las necesidades más sentidas por los diversos profesionales involucrados en la evaluación y diagnóstico del desarrollo infantil. Esta necesidad inicialmente percibida en la consulta individual, se ha convertido con el surgimiento de numerosos programas de gran cobertura, en una urgencia inaplazable.",
        "La evaluación del desarrollo del niño es un proceso continuo que no se limita a un examen puntual, sino que busca acompañar la trayectoria evolutiva del menor en su entorno familiar y comunitario. Para poder lograr una conceptualización integral del desarrollo infantil es indispensable concebirlo como proceso y como sistema. La noción de proceso resalta su carácter de cambio, desenvolvimiento y transformación gradual hacia mayores y más complejos niveles de organización; la noción de sistema plantea la existencia de interacciones recíprocas entre las áreas biológicas, cognitivas, lingüísticas y afectivo-sociales.",
        "Esta Escala por su carácter abreviado es un instrumento diseñado para realizar una valoración global y general de determinadas áreas o procesos de desarrollo. Aunque se han incluido algunos indicadores clave para detectar casos de alto riesgo de detención o retardo, los criterios utilizados para la ubicación de los reactivos en cada rango de edad maximizan la posibilidad de que los niños normales aprueben las pautas correspondientes, permitiendo identificar de forma temprana a aquellos menores que ameritan una evaluación diagnóstica en profundidad.",
        "El manual incluye instrucciones detalladas para cada ítem, con las condiciones de observación requeridas y los criterios objetivos de respuesta aprobada, facilitando el entrenamiento y garantizando la homogeneidad metodológica en su aplicación por parte de psicólogos, pediatras, enfermeras y profesionales de atención primaria en salud."
      ]
    },
    "indexTree": [
      {
        "part": "I. INTRODUCCIÓN Y FUNDAMENTACIÓN TEÓRICA",
        "page": 3,
        "items": [
          {
            "title": "Presentación Institucional (UNICEF / Ministerio de Salud)",
            "page": 3
          },
          {
            "title": "1. Consideraciones iniciales sobre el tamizaje del desarrollo",
            "page": 5
          },
          {
            "title": "2. Fundamentación conceptual de la Escala Abreviada",
            "page": 5,
            "subs": [
              {
                "title": "2.1. Selección de las cuatro áreas de desarrollo",
                "page": 9
              },
              {
                "title": "2.2. Criterios para la selección de los indicadores clave",
                "page": 9
              }
            ]
          }
        ]
      },
      {
        "part": "II. INSTRUCCIONES GENERALES DE ADMINISTRACIÓN",
        "page": 11,
        "items": [
          {
            "title": "3.1. Instrucciones y orientación a la madre o acompañante",
            "page": 11
          },
          {
            "title": "3.2. Condiciones físicas del examen y del entorno clínico",
            "page": 11
          },
          {
            "title": "3.3. Condiciones del niño (estado de alerta y comodidad)",
            "page": 11
          },
          {
            "title": "3.4. Tiempo estimado de evaluación y clima afectivo",
            "page": 12
          },
          {
            "title": "3.5. Criterios de inicio, avance y suspensión de la prueba",
            "page": 12
          },
          {
            "title": "3.6. Batería de prueba y materiales estandarizados (sonajero, cubos, figuras)",
            "page": 16
          }
        ]
      },
      {
        "part": "III. MANUAL DE ADMINISTRACIÓN DETALLADO POR ÁREAS",
        "page": 18,
        "items": [
          {
            "title": "4.1. Área: Motricidad Gruesa (Ítems 0 a 30: postura, marcha, salto)",
            "page": 18,
            "subs": [
              {
                "title": "Rango 1 a 4 (Meses 1 a 12): Sostén cefálico, volteo, gateo y marcha asistida",
                "page": 18
              },
              {
                "title": "Rango 5 a 8 (Meses 13 a 60): Marcha independiente, carrera, equilibrio y salto",
                "page": 22
              }
            ]
          },
          {
            "title": "4.2. Área: Motricidad Fino-Adaptativa (Ítems 0 a 30: prensión, encaje, trazo)",
            "page": 26,
            "subs": [
              {
                "title": "Rango 1 a 4 (Meses 1 a 12): Reflejo de prensión, alcance de objetos y pinza",
                "page": 26
              },
              {
                "title": "Rango 5 a 8 (Meses 13 a 60): Torre de cubos, rasgado, copia de figuras y dibujo",
                "page": 29
              }
            ]
          },
          {
            "title": "4.3. Área: Audición y Lenguaje (Ítems 0 a 30: vocalización, frases, vocabulario)",
            "page": 32,
            "subs": [
              {
                "title": "Rango 1 a 4 (Meses 1 a 12): Reacción sonora, balbuceo y primeras palabras",
                "page": 32
              },
              {
                "title": "Rango 5 a 8 (Meses 13 a 60): Nombramiento de objetos, oraciones y definiciones",
                "page": 35
              }
            ]
          },
          {
            "title": "4.4. Área: Personal-Social (Ítems 0 a 30: interacción, autonomía, juego)",
            "page": 38,
            "subs": [
              {
                "title": "Rango 1 a 4 (Meses 1 a 12): Sonrisa social, apego y respuesta al espejo",
                "page": 38
              },
              {
                "title": "Rango 5 a 8 (Meses 13 a 60): Autocuidado, control diurno de orina y cooperación",
                "page": 40
              }
            ]
          }
        ]
      },
      {
        "part": "IV. FORMULARIO DE APLICACIÓN Y REGISTRO CLÍNICO",
        "page": 43,
        "items": [
          {
            "title": "Hoja de Registro Clínico y Datos de Identificación de la EAD-1",
            "page": 43
          },
          {
            "title": "Formulario de Puntuación Acumulativa por Áreas (Ítems 0 a 30)",
            "page": 44
          }
        ]
      },
      {
        "part": "V. PARÁMETROS NORMATIVOS Y BAREMOS DE PUNTUACIÓN",
        "page": 48,
        "items": [
          {
            "title": "Tabla 1: Resumen de parámetros normativos por grupo de edad (0 a 60 meses)",
            "page": 50
          },
          {
            "title": "Tablas 2 a 10: Baremos normativos de Percentil, T y T normalizado por edad",
            "page": 51
          },
          {
            "title": "Tablas 11 a 13: Normas para el Puntaje Total Acumulativo de la Escala",
            "page": 58
          },
          {
            "title": "Criterios de Clasificación Diagnóstica: Alerta, Medio, Medio-Alto y Alto",
            "page": 60
          }
        ]
      },
      {
        "part": "VI. BIBLIOGRAFÍA ESPECIALIZADA",
        "page": 63,
        "items": [
          {
            "title": "Referencias bibliográficas sobre neurodesarrollo y psicometría infantil",
            "page": 63
          }
        ]
      }
    ],
    "chapters": [
      {
        "title": "Portada Oficial EAD-1 (Pág. 1)",
        "page": 1
      },
      {
        "title": "Índice de Contenido (Pág. 2)",
        "page": 2
      },
      {
        "title": "Presentación Institucional UNICEF (Pág. 3)",
        "page": 3
      },
      {
        "title": "Fundamentación Conceptual del Desarrollo (Pág. 5)",
        "page": 5
      },
      {
        "title": "Selección de las 4 Áreas de Desarrollo (Pág. 9)",
        "page": 9
      },
      {
        "title": "Instrucciones Generales de Administración (Pág. 11)",
        "page": 11
      },
      {
        "title": "Batería de Materiales Requeridos (Pág. 16)",
        "page": 16
      },
      {
        "title": "Manual de Administración: Motricidad Gruesa (Pág. 18)",
        "page": 18
      },
      {
        "title": "Manual de Administración: Motricidad Fina (Pág. 26)",
        "page": 26
      },
      {
        "title": "Manual de Administración: Audición y Lenguaje (Pág. 32)",
        "page": 32
      },
      {
        "title": "Manual de Administración: Personal-Social (Pág. 38)",
        "page": 38
      },
      {
        "title": "Formulario de Aplicación EAD-1 (Pág. 43)",
        "page": 43
      },
      {
        "title": "Parámetros Normativos y Puntos de Corte (Pág. 48)",
        "page": 48
      },
      {
        "title": "Tablas de Baremos: Percentil y Puntuación T (Pág. 51)",
        "page": 51
      },
      {
        "title": "Normas del Puntaje Total Acumulativo (Pág. 58)",
        "page": 58
      },
      {
        "title": "Bibliografía de Referencia (Pág. 63)",
        "page": 63
      }
    ],
    "details": {
      "edition": "1.ª Edición Revisada - Ministerio de Salud de Colombia / UNICEF",
      "pages": "63 páginas completas",
      "scope": "Manual técnico, protocolo de aplicación y tablas de baremos normativos para la evaluación del desarrollo infantil de 0 a 5 años.",
      "clinicalGuidance": "Herramienta de cribado mandatoria en el control de salud infantil. Si el menor puntúa en la zona de «Alerta» en cualquiera de las cuatro áreas o en el puntaje total, se debe descartar compromiso sensorial, motor o ambiental e iniciar de inmediato estimulación temprana estructurada con reevaluación a los 30 días."
    }
  },
  {
    "id": "tests-psicologicos-anastasi-urbina",
    "title": "Tests Psicológicos (7.ª Edición)",
    "category": "books",
    "categoryLabel": "Tratado Clásico de Psicometría",
    "isBook": true,
    "code": "LIB-ANASTASI-01",
    "icon": "📊",
    "author": "Anne Anastasi y Susana Urbina",
    "badge": "Obra Cumbre en Psicometría • 581 Páginas",
    "cloudHosted": true,
    "coverImage": "https://pub-f80b9608d3c840b094f0f3ba5b2599b0.r2.dev/PORTADA_Tests-Psicologicos-Anne-Anastasi-Susana-Urbina.png",
    "pdfUrl": "https://pub-f80b9608d3c840b094f0f3ba5b2599b0.r2.dev/Tests-Psicologicos-Anne-Anastasi-Susana-Urbina.pdf",
    "areas": [
      "PSICOMETRÍA",
      "EVALUACIÓN PSICOLÓGICA",
      "TESTS DE INTELIGENCIA",
      "TESTS DE PERSONALIDAD",
      "VALIDEZ Y CONFIABILIDAD",
      "EVALUACIÓN CLÍNICA",
      "NEUROPSICOLOGÍA"
    ],
    "academicAffiliation": "Anne Anastasi (Fordham University) • Susana Urbina (University of North Florida) • Prentice Hall / Pearson Educación",
    "summary": "Considerada universalmente como la obra cumbre y la «biblia» de la psicometría y la evaluación psicológica contemporánea, la 7.ª edición de Tests Psicológicos de Anne Anastasi y Susana Urbina ofrece una cobertura exhaustiva, rigurosa y crítica de los fundamentos teóricos, metodológicos y éticos de las pruebas psicológicas. El texto desglosa minuciosamente las propiedades psicométricas esenciales (baremos, normas, confiabilidad, error estándar de medición, validez de contenido, criterio y constructo, y análisis de reactivos mediante la Teoría Clásica y la Teoría de Respuesta al Ítem - TRI). Asimismo, analiza a fondo los principales instrumentos estandarizados utilizados en la práctica clínica, educativa y neuropsicológica: escalas de inteligencia individual (Stanford-Binet, WAIS, WISC, WPPSI), pruebas colectivas de aptitud, baterías de aptitudes múltiples (DAT, GATB), inventarios autodescriptivos de personalidad (MMPI-2, 16PF, NEO-PI-R / Cinco Grandes Factores, CPI), técnicas proyectivas (Rorschach, TAT, pruebas gráficas) y directrices éticas y legales internacionales sobre el uso equitativo de los tests.",
    "topics": [
      "Naturaleza y uso de los tests psicológicos: supuestos psicométricos y controles de aplicación",
      "Antecedentes históricos de las pruebas: desde Binet, Galton y Spearman hasta la psicometría moderna",
      "Normas y significado de las puntuaciones: percentiles, puntuaciones estándar z, T, estaninas y CI de desviación",
      "Confiabilidad: consistencia interna, test-retest, formas paralelas, Alfa de Cronbach y error estándar de medida (EEM)",
      "Validez de contenido, criterio (predictiva y concurrente) y coeficientes de validez",
      "Validez de constructo: análisis factorial, matrices multirrasgo-multimétodo y validez ecológica",
      "Análisis de reactivos: dificultad, índice de discriminación y curvas características del ítem (TRI)",
      "Evaluación de la inteligencia individual: Escalas Wechsler (WAIS-III, WISC-III, WPPSI) y Stanford-Binet",
      "Tests colectivos de habilidad mental y pruebas de rendimiento académico",
      "Baterías de aptitudes múltiples: DAT (Differential Aptitude Tests) y GATB",
      "Evaluación psicológica en la infancia temprana y en poblaciones con necesidades especiales",
      "Inventarios autodescriptivos de personalidad: MMPI-2, 16PF de Cattell, NEO-PI-R y CPI",
      "Técnicas proyectivas: Test de Rorschach (Sistema Comprehensivo de Exner), TAT y técnicas expresivas gráficas",
      "Evaluación en contextos clínicos, neuropsicológicos, educativos y organizacionales",
      "Ética profesional, confidencialidad, sesgo cultural y consecuencias sociales y legales de los tests"
    ],
    "categories": [
      "Psicometría y Teoría de los Tests",
      "Evaluación de la Inteligencia y Aptitudes",
      "Evaluación de la Personalidad y Proyectivas",
      "Evaluación Clínica y Neuropsicológica",
      "Ética y Deontología Profesional"
    ],
    "prologue": {
      "author": "Anne Anastasi & Susana Urbina",
      "date": "Nueva York • Editorial Prentice Hall",
      "paragraphs": [
        "El propósito de este texto es proporcionar una introducción comprensiva a los principios de la evaluación psicológica, así como un análisis crítico de los principales instrumentos utilizados en la actualidad. Durante las décadas transcurridas desde la primera edición, el campo de la psicometría ha experimentado una continua evolución, enriquecida por los avances de la psicología cognitiva, el modelamiento estadístico computarizado y una creciente sensibilidad hacia la diversidad cultural.",
        "La séptima edición incorpora desarrollos decisivos en la teoría de la medición, dedicando especial atención a la Teoría de Respuesta al Ítem (TRI), la generalizabilidad, el funcionamiento diferencial de los reactivos (DIF) y las revisiones mayores de pruebas fundamentales como las escalas Wechsler y los inventarios de personalidad contemporáneos.",
        "Más allá de la técnica cuantitativa, enfatizamos el papel del examinador como un profesional reflexivo que debe interpretar los resultados psicométricos dentro del contexto biopsicosocial del individuo. Ningún puntaje tiene significado aislado; su validez depende de la comprensión del error de medición, la estandarización de las condiciones de aplicación y la consideración de factores biográficos, emocionales y culturales.",
        "Confiamos en que esta obra continúe sirviendo a generaciones de psicólogos como un cimiento sólido para ejercer una práctica evaluativa rigurosa, humana y éticamente responsable."
      ]
    },
    "indexTree": [
      {
        "part": "PARTE 1. FUNCIONES Y ORÍGENES DE LOS TESTS PSICOLÓGICOS",
        "page": 1,
        "items": [
          {
            "title": "Capítulo 1: Naturaleza y uso de los tests psicológicos (usos, abusos y controles)",
            "page": 2
          },
          {
            "title": "Capítulo 2: Antecedentes históricos de las pruebas actuales (de la antigüedad a Binet)",
            "page": 26
          }
        ]
      },
      {
        "part": "PARTE 2. PRINCIPIOS TÉCNICOS Y METODOLÓGICOS",
        "page": 47,
        "items": [
          {
            "title": "Capítulo 3: Normas y significado de las puntuaciones de los tests",
            "page": 48,
            "subs": [
              {
                "title": "Conceptos estadísticos básicos: distribución normal y medidas de dispersión",
                "page": 50
              },
              {
                "title": "Normas de desarrollo: edad mental y grados escolares",
                "page": 56
              },
              {
                "title": "Puntuaciones dentro del grupo: percentiles, puntuaciones estándar z y T",
                "page": 62
              },
              {
                "title": "El CI de desviación en las escalas modernas",
                "page": 70
              }
            ]
          },
          {
            "title": "Capítulo 4: Confiabilidad",
            "page": 84,
            "subs": [
              {
                "title": "El concepto de confiabilidad y la teoría del error de medición",
                "page": 86
              },
              {
                "title": "Tipos de confiabilidad: test-retest, formas alternas y consistencia interna",
                "page": 91
              },
              {
                "title": "Coeficiente Alfa de Cronbach y fórmulas de Kuder-Richardson",
                "page": 97
              },
              {
                "title": "El Error Estándar de Medición (EEM) y los intervalos de confianza",
                "page": 105
              }
            ]
          },
          {
            "title": "Capítulo 5: Validez: Concepto básico y validez de contenido",
            "page": 113,
            "subs": [
              {
                "title": "Evolución del concepto de validez en psicometría",
                "page": 114
              },
              {
                "title": "Validez de contenido: representatividad del dominio y diseño de tablas",
                "page": 118
              },
              {
                "title": "Validez aparente (Face Validity)",
                "page": 124
              }
            ]
          },
          {
            "title": "Capítulo 6: Validez: Validez de criterio",
            "page": 126,
            "subs": [
              {
                "title": "Validación concurrente vs. predictiva",
                "page": 128
              },
              {
                "title": "Contaminación de criterios y coeficientes de validez",
                "page": 133
              },
              {
                "title": "Validez generalizada y metaanálisis",
                "page": 138
              }
            ]
          },
          {
            "title": "Capítulo 7: Validez: Validez de constructo",
            "page": 140,
            "subs": [
              {
                "title": "Diferenciación por edades y correlaciones con otros tests",
                "page": 142
              },
              {
                "title": "Análisis factorial: factores generales y específicos",
                "page": 148
              },
              {
                "title": "Matrices multirrasgo-multimétodo de Campbell y Fiske",
                "page": 155
              },
              {
                "title": "Validez convergente y discriminante",
                "page": 160
              }
            ]
          },
          {
            "title": "Capítulo 8: Análisis de reactivos",
            "page": 172,
            "subs": [
              {
                "title": "Dificultad del reactivo y discriminación del ítem",
                "page": 174
              },
              {
                "title": "Teoría Clásica de los Tests vs. Teoría de Respuesta al Ítem (TRI)",
                "page": 182
              },
              {
                "title": "Curvas características del reactivo (CCR) y parámetros a, b, c",
                "page": 190
              }
            ]
          }
        ]
      },
      {
        "part": "PARTE 3. TESTS DE CAPACIDAD: INTELIGENCIA Y APTITUDES",
        "page": 205,
        "items": [
          {
            "title": "Capítulo 9: Pruebas individuales de inteligencia",
            "page": 206,
            "subs": [
              {
                "title": "Las Escalas de Inteligencia de Stanford-Binet (Cuarta edición)",
                "page": 208
              },
              {
                "title": "La Escala Wechsler de Inteligencia para Adultos (WAIS)",
                "page": 216
              },
              {
                "title": "La Escala Wechsler de Inteligencia para Niños (WISC) y WPPSI",
                "page": 228
              },
              {
                "title": "Baterías de Kaufman (K-ABC)",
                "page": 238
              }
            ]
          },
          {
            "title": "Capítulo 10: Pruebas grupales de habilidad mental",
            "page": 247,
            "subs": [
              {
                "title": "Tests colectivos vs. individuales: ventajas y limitaciones",
                "page": 248
              },
              {
                "title": "Tests de Matrices Progresivas de Raven y Dominós",
                "page": 256
              },
              {
                "title": "Pruebas libres de influencia cultural de Cattell",
                "page": 264
              }
            ]
          },
          {
            "title": "Capítulo 11: Medición de habilidades especiales y aptitudes múltiples",
            "page": 275,
            "subs": [
              {
                "title": "El Test de Aptitudes Diferenciales (DAT)",
                "page": 278
              },
              {
                "title": "La Batería de Pruebas de Aptitudes Generales (GATB)",
                "page": 288
              },
              {
                "title": "Aptitudes mecánicas, espaciales, psicomotrices y artísticas",
                "page": 298
              }
            ]
          },
          {
            "title": "Capítulo 12: Evaluación psicológica infantil y en poblaciones especiales",
            "page": 312,
            "subs": [
              {
                "title": "Evaluación del desarrollo en infantes y preescolares",
                "page": 314
              },
              {
                "title": "Evaluación de personas con discapacidades auditivas y visuales",
                "page": 326
              },
              {
                "title": "Evaluación de personas con parálisis cerebral y daño motor",
                "page": 334
              }
            ]
          }
        ]
      },
      {
        "part": "PARTE 4. EVALUACIÓN DE LA PERSONALIDAD",
        "page": 345,
        "items": [
          {
            "title": "Capítulo 13: Inventarios autodescriptivos de personalidad",
            "page": 346,
            "subs": [
              {
                "title": "El Inventario Multifásico de Personalidad de Minnesota (MMPI / MMPI-2)",
                "page": 348
              },
              {
                "title": "Escalas de validez del MMPI-2: L, F, K y escalas clínicas",
                "page": 356
              },
              {
                "title": "El Cuestionario de 16 Factores de la Personalidad (16PF de Cattell)",
                "page": 368
              },
              {
                "title": "El Inventario NEO-PI-R y el Modelo de los Cinco Grandes Factores (Big Five)",
                "page": 376
              },
              {
                "title": "El Inventario Psicológico de California (CPI)",
                "page": 384
              }
            ]
          },
          {
            "title": "Capítulo 14: Medición de intereses, valores y actitudes",
            "page": 395,
            "subs": [
              {
                "title": "El Inventario de Intereses de Strong-Campbell (SCII)",
                "page": 398
              },
              {
                "title": "Registro de Preferencias Vocacionales de Kuder",
                "page": 408
              },
              {
                "title": "Escalas de valores y medición de actitudes sociales",
                "page": 416
              }
            ]
          },
          {
            "title": "Capítulo 15: Técnicas proyectivas",
            "page": 427,
            "subs": [
              {
                "title": "Fundamentos de la hipótesis proyectiva",
                "page": 428
              },
              {
                "title": "El Test de Manchas de Tinta de Rorschach (Sistema Comprehensivo de Exner)",
                "page": 432
              },
              {
                "title": "El Test de Apercepción Temática (TAT de Murray) y CAT infantil",
                "page": 444
              },
              {
                "title": "Técnicas proyectivas gráficas: HTP, Dibujo de la Figura Humana y Bender",
                "page": 452
              }
            ]
          },
          {
            "title": "Capítulo 16: Otras técnicas de evaluación del comportamiento",
            "page": 462,
            "subs": [
              {
                "title": "Observación conductual directa y muestreo de tiempo",
                "page": 464
              },
              {
                "title": "Técnicas de autoregistro y evaluación situacional",
                "page": 472
              }
            ]
          }
        ]
      },
      {
        "part": "PARTE 5. APLICACIONES Y CONTEXTOS DE LAS PRUEBAS",
        "page": 485,
        "items": [
          {
            "title": "Capítulo 17: Principales contextos del uso actual de las pruebas",
            "page": 486,
            "subs": [
              {
                "title": "Evaluación en el ámbito clínico y psicodiagnóstico",
                "page": 488
              },
              {
                "title": "Evaluación neuropsicológica: Luria-Nebraska y Halstead-Reitan",
                "page": 496
              },
              {
                "title": "Evaluación educativa y diagnóstico de problemas de aprendizaje",
                "page": 506
              },
              {
                "title": "Evaluación laboral, selección de personal y psicología organizacional",
                "page": 516
              }
            ]
          },
          {
            "title": "Capítulo 18: Consideraciones éticas y sociales en la evaluación psicológica",
            "page": 528,
            "subs": [
              {
                "title": "Confidencialidad, consentimiento informado y custodia de materiales",
                "page": 530
              },
              {
                "title": "Invasión de la privacidad y derecho a conocer los resultados",
                "page": 536
              },
              {
                "title": "Sesgo de las pruebas, equidad cultural y minorías",
                "page": 542
              },
              {
                "title": "Directrices internacionales de la APA y uso responsable de tests",
                "page": 550
              }
            ]
          },
          {
            "title": "Apéndices Estadísticos y Tablas de Áreas Bajo la Curva Normal",
            "page": 560,
            "subs": [
              {
                "title": "Tabla de ordenadas y áreas de la curva normal estandarizada",
                "page": 562
              },
              {
                "title": "Directorio de editoriales psicométricas y fuentes de información",
                "page": 568
              }
            ]
          }
        ]
      }
    ],
    "chapters": [
      {
        "title": "Portada (Pág. 1)",
        "page": 1
      },
      {
        "title": "Prefacio a la 7.ª Edición (Pág. 11)",
        "page": 11
      },
      {
        "title": "Capítulo 1: Funciones y Orígenes de los Tests (Pág. 18)",
        "page": 18
      },
      {
        "title": "Capítulo 2: Antecedentes Históricos (Pág. 42)",
        "page": 42
      },
      {
        "title": "Capítulo 3: Normas y Puntuaciones (Pág. 64)",
        "page": 64
      },
      {
        "title": "Capítulo 4: Confiabilidad y Error Estándar (Pág. 100)",
        "page": 100
      },
      {
        "title": "Capítulo 5: Validez de Contenido (Pág. 130)",
        "page": 130
      },
      {
        "title": "Capítulo 6: Validez de Criterio (Pág. 142)",
        "page": 142
      },
      {
        "title": "Capítulo 7: Validez de Constructo (Pág. 156)",
        "page": 156
      },
      {
        "title": "Capítulo 8: Análisis de Reactivos y TRI (Pág. 188)",
        "page": 188
      },
      {
        "title": "Capítulo 9: Pruebas Individuales: Wechsler y Binet (Pág. 222)",
        "page": 222
      },
      {
        "title": "Capítulo 10: Pruebas Colectivas de Habilidad (Pág. 264)",
        "page": 264
      },
      {
        "title": "Capítulo 11: Aptitudes Múltiples y Batería DAT (Pág. 292)",
        "page": 292
      },
      {
        "title": "Capítulo 12: Poblaciones Especiales e Infancia (Pág. 328)",
        "page": 328
      },
      {
        "title": "Capítulo 13: Inventarios de Personalidad: MMPI y 16PF (Pág. 362)",
        "page": 362
      },
      {
        "title": "Capítulo 14: Medición de Intereses y Valores (Pág. 412)",
        "page": 412
      },
      {
        "title": "Capítulo 15: Técnicas Proyectivas y Rorschach (Pág. 444)",
        "page": 444
      },
      {
        "title": "Capítulo 16: Otras Técnicas Conductuales (Pág. 478)",
        "page": 478
      },
      {
        "title": "Capítulo 17: Contextos Clínicos y Neuropsicológicos (Pág. 502)",
        "page": 502
      },
      {
        "title": "Capítulo 18: Ética y Consecuencias Sociales (Pág. 544)",
        "page": 544
      },
      {
        "title": "Apéndice: Tablas Estadísticas (Pág. 562)",
        "page": 562
      }
    ],
    "details": {
      "edition": "7.ª Edición Oficial en Español - Prentice Hall / Pearson Educación",
      "pages": "581 páginas completas",
      "scope": "Tratado integral de referencia obligatoria en psicometría, teoría de la medida y construcción/validación de tests psicológicos.",
      "clinicalGuidance": "Obra de consulta metodológica indispensable para fundamentar la selección de instrumentos diagnósticos, calcular intervalos de confianza mediante el error estándar de medida e interpretar perfiles psicométricos complejos en informes clínicos, forenses y periciales."
    }
  },
  {
    id: 'la-orientacion',
    title: 'La orientación',
    category: 'psicopatologia',
    categoryLabel: 'Definición Semiológica',
    isClinicalEntity: true,
    code: 'SEM-ORI-01',
    icon: '🧭',
    author: 'Semiología Psiquiátrica • Capponi & APIR',
    badge: 'Examen Mental • 4 Dimensiones',
    areas: ['PSICOPATOLOGÍA', 'SEMIOLOGÍA', 'EXAMEN MENTAL', 'FUNCIONES COGNITIVAS'],
    academicAffiliation: 'Semiología Psiquiátrica (Ricardo Capponi) & Manual de Psicopatología APIR',
    summary: 'Definición: capacidad de ubicarse respecto de sí mismo, el tiempo, el espacio y la situación.\nDimensiones: temporal, espacial, autopsíquica y situacional.\nAlteraciones destacadas: desorientación orgánica, amnésica, parcial, doble orientación y falsa orientación; también pueden describirse alteraciones temporales, espaciales y autopsíquicas.\nEvaluación: preguntas directas, observación de la consistencia, examen del estado mental y valoración de conciencia, atención y memoria.\nCriterio clínico: describir qué dimensión está afectada, el grado de alteración y el contexto en que aparece; no establecer un diagnóstico a partir de una sola respuesta.',
    topics: [
      'Orientación Temporal',
      'Orientación Espacial',
      'Orientación Autopsíquica',
      'Orientación Situacional',
      'Desorientación Orgánica',
      'Desorientación Amnésica',
      'Doble Orientación',
      'Falsa Orientación',
      'Desorientación Parcial',
      'Poriomanía',
      'Evaluación Clínica Directa'
    ]
  },
  {
    id: 'evaluacion-trastorno-orientacion',
    title: 'Evaluación para trastorno de orientación',
    category: 'evaluacion',
    categoryLabel: 'Protocolo de Examen Clínico',
    isClinicalEntity: true,
    isEvaluationProtocol: true,
    code: 'EVA-ORI-02',
    icon: '📋',
    author: 'Protocolo Semiográfico • Entrevista Directa',
    badge: 'Entrevista Clínica • 4 Dimensiones',
    areas: ['EVALUACIÓN CLÍNICA', 'EXAMEN MENTAL', 'SEMIOLOGÍA', 'PSICOPATOLOGÍA'],
    academicAffiliation: 'Exploración Psicopatológica Directa del Estado Mental',
    summary: 'Protocolo de exploración clínica estructurada del estado mental para evaluar las cuatro dimensiones de la orientación: personal (autopsíquica), temporal, espacial y situacional mediante entrevista directa y observación de consistencia.',
    topics: [
      'Paso 1: Evaluar 4 Dimensiones',
      'A. Orientación Personal (Autopsíquica)',
      'B. Orientación Temporal (Alopsíquica)',
      'C. Orientación Espacial (Alopsíquica)',
      'D. Orientación Situacional (Contextual)'
    ]  },
  {
    id: 'la-memoria',
    title: 'La memoria',
    category: 'psicopatologia',
    categoryLabel: 'Definición Semiológica',
    isClinicalEntity: true,
    code: 'SEM-MEM-01',
    icon: '🧠',
    author: 'Semiología Psiquiátrica • Capponi, Belloch & APIR',
    badge: 'Proceso Mnésico • Fases & Alteraciones',
    areas: ['PSICOPATOLOGÍA', 'SEMIOLOGÍA', 'PROCESOS PSICOLÓGICOS', 'EVALUACIÓN CLÍNICA', 'FUNCIONES COGNITIVAS'],
    academicAffiliation: 'Semiología Psiquiátrica (Ricardo Capponi) • Manual Belloch (Vol. 1) • APIR',
    summary: 'Definición: la memoria permite registrar, conservar y recuperar información.\nFases: fijación, conservación, evocación, reconocimiento y ubicación temporal.\nTipos principales: sensorial, corto plazo, trabajo, largo plazo; explícita e implícita.\nAlteraciones cuantitativas: amnesia, hipomnesia e hipermnesia.\nAlteraciones cualitativas: paramnesias, como déjà vu, jamais vu, confabulación y criptomnesia.\nEvaluación: explorar memoria inmediata, reciente, remota, reconocimiento y memoria autobiográfica, diferenciando los posibles problemas de atención, registro, conservación y recuperación.',
    topics: [
      'Fases Mnésicas: Fijación, Conservación, Evocación, Reconocimiento',
      'Memoria Sensorial, Corto y Largo Plazo',
      'Memoria de Trabajo / Operativa',
      'Memoria Explícita: Episódica y Semántica',
      'Memoria Implícita: Procedimental y Priming',
      'Alteraciones Cuantitativas: Amnesia, Hipomnesia, Hipermnesia',
      'Tipos de Amnesia: Anterógrada, Retrógrada, Lacunar, Global',
      'Alteraciones Cualitativas: Paramnesias y Confabulación',
      'Síndromes: Alzheimer, Delirium, Korsakoff'
    ]
  },
  {
    id: 'evaluacion-trastorno-memoria',
    title: 'Evaluación para trastorno de memoria',
    category: 'evaluacion',
    categoryLabel: 'Protocolo de Examen Clínico',
    isClinicalEntity: true,
    isEvaluationProtocol: true,
    code: 'EVA-MEM-02',
    icon: '📝',
    author: 'Protocolo Semiográfico • Entrevista & Exploración Práctica',
    badge: 'Exploración Clínica • 6 Pruebas',
    areas: ['EVALUACIÓN CLÍNICA', 'EXAMEN MENTAL', 'SEMIOLOGÍA', 'PROCESOS PSICOLÓGICOS'],
    academicAffiliation: 'Exploración Psicopatológica de la Memoria (Capponi & APIR)',
    summary: 'Protocolo de exploración clínica de la memoria mediante entrevista estructurada y 6 pruebas prácticas breves: memoria inmediata, reciente, remota, reconocimiento, autobiográfica y procedimental, con pauta de registro de resultados.',
    topics: [
      '1. Memoria Inmediata (Dígitos y palabras)',
      '2. Memoria Reciente (Recuerdo diferido 3 min)',
      '3. Memoria Remota (Datos biográficos verificables)',
      '4. Memoria de Reconocimiento',
      '5. Memoria Episódica y Autobiográfica',
      '6. Memoria Procedimental',
      'Preguntas para la Entrevista Clínica',
      'Pauta de Registro de Resultados'
    ]
  },
  {
    id: 'la-conciencia',
    title: 'La conciencia',
    category: 'psicopatologia',
    categoryLabel: 'Definición Semiológica',
    isClinicalEntity: true,
    code: 'SEM-CON-01',
    icon: '👁️',
    author: 'Semiología Psiquiátrica • Capponi & APIR',
    badge: 'Nivel & Claridad de Vigilia',
    areas: ['PSICOPATOLOGÍA', 'SEMIOLOGÍA', 'EXAMEN MENTAL', 'FUNCIONES COGNITIVAS', 'PROCESOS PSICOLÓGICOS'],
    academicAffiliation: 'Manual de Psicopatología APIR & Semiología Psiquiátrica (Ricardo Capponi)',
    summary: 'Conciencia: capacidad de darse cuenta de uno mismo y del entorno y responder a los estímulos.\n\nCausas principales: traumatismos, intoxicaciones, alteraciones metabólicas y enfermedades neurológicas.\n\nAlteraciones del nivel: somnolencia, obnubilación, sopor, estupor y coma.\n\nAlteración positiva: hipervigilancia.\n\nAlteraciones productivas: estados deliriosos y confusionales.\n\nEstrechamiento de conciencia: estados crepusculares y disociación hipnótica.\n\nAlteraciones circunscritas: despersonalización —extrañeza respecto de uno mismo— y desrealización —extrañeza respecto del entorno—.\n\nEvaluación: observación clínica, respuesta a estímulos, escala de Glasgow y orientación temporal, espacial y autopsíquica.\n\nUrgencias: pérdida de conciencia persistente, sospecha de ACV, convulsiones prolongadas y golpe de calor requieren atención inmediata.',
    topics: [
      'Definición de Conciencia y Nivel de Vigilia',
      'Conceptos Relacionados: Vigilia, Alerta, Atención, Orientación',
      'Causas: Traumatismos, Intoxicaciones, Metabólicas y Neurológicas',
      'Alteraciones del Nivel: Somnolencia, Obnubilación, Sopor, Estupor y Coma',
      'Hipervigilancia o Hiperlucidez',
      'Alteraciones Productivas: Delirium y Confusión',
      'Estrechamiento del Campo de Conciencia',
      'Alteraciones Circunscritas: Despersonalización y Desrealización',
      'Síndrome Confusional Agudo (SCA)',
      'Cuadros Clínicos Relacionados: Síncope, Shock, Coma, ACV, Convulsión, Golpe de Calor',
      'Signos de Alarma y Protocolo FAST'
    ]
  },
  {
    id: 'evaluacion-trastorno-conciencia',
    title: 'Evaluación para trastorno de conciencia',
    category: 'evaluacion',
    categoryLabel: 'Protocolo de Examen Clínico',
    isClinicalEntity: true,
    isEvaluationProtocol: true,
    code: 'EVA-CON-02',
    icon: '📋',
    author: 'Protocolo de Examen Clínico • Escala de Glasgow & Examen Directo',
    badge: 'Escala de Glasgow • 3 Parámetros',
    areas: ['EVALUACIÓN CLÍNICA', 'EXAMEN MENTAL', 'SEMIOLOGÍA', 'PSICOPATOLOGÍA'],
    academicAffiliation: 'Exploración Psicopatológica del Estado Mental & Escala de Glasgow',
    summary: 'Protocolo estructurado de valoración clínica de la conciencia: observación del estado mental (5 elementos), exploración progresiva de respuesta a estímulos (sensoriales, táctiles y dolorosos), Escala de Coma de Glasgow con tabla completa (apertura ocular, respuesta verbal y motora, estratificación de TCE) y exploración de las 3 dimensiones de la orientación.',
    topics: [
      '5.1 Observación Clínica: 5 Elementos Clave',
      '5.2 Respuesta a Estímulos Progresivos',
      '5.3 Escala de Coma de Glasgow (Ocular, Verbal, Motora)',
      'Estratificación de TCE: Leve (13-15), Moderado (9-12), Grave (3-8)',
      '5.4 Evaluación de la Orientación: Temporal, Espacial y Autopsíquica',
      'Criterios Clínicos y Signos de Alerta'
    ]
  },
  {
    id: 'la-atencion',
    title: 'La atención',
    category: 'psicopatologia',
    categoryLabel: 'Definición Semiológica',
    isClinicalEntity: true,
    code: 'SEM-ATE-01',
    icon: '🎯',
    author: 'Psicopatología y Neuropsicología Clínica',
    badge: 'Proceso Neurocognitivo • Redes & Alteraciones',
    areas: ['PSICOPATOLOGÍA', 'SEMIOLOGÍA', 'PROCESOS PSICOLÓGICOS', 'EVALUACIÓN CLÍNICA', 'FUNCIONES COGNITIVAS', 'NEUROPSICOLOGÍA'],
    academicAffiliation: 'Psicopatología de la Atención • Neuropsicología Cognitiva y Clínica',
    summary: 'Definición: proceso que selecciona información relevante, inhibe distractores y regula los recursos mentales.\n\nComponentes: alerta, focalizada, sostenida, selectiva, alternante y dividida; además, control ejecutivo.\n\nAlteraciones clásicas: hipoprosexia = disminución; hiperprosexia = inestabilidad o aumento aparente de la actividad atencional; aprosexia = ausencia; pseudoaprosexia = aparente ausencia con atención dirigida a otros contenidos.\n\nEvaluación: observación clínica + entrevista + pruebas neuropsicológicas + análisis del impacto funcional.',
    topics: [
      'Definición de Atención',
      'Redes Atencionales (Alerta, Orientación, Control Ejecutivo)',
      'Bases Neurobiológicas',
      'Componentes: Alerta, Focalizada, Sostenida, Selectiva, Alternante, Dividida',
      'Características: Orientación, Focalización, Concentración, Ciclicidad, Intensidad, Estabilidad',
      'Relación con Funciones Ejecutivas: Inhibición, Memoria de Trabajo, Flexibilidad, Autorregulación',
      'Disprosexias Cuantitativas: Hipoprosexia, Hiperprosexia, Aprosexia',
      'Disprosexia Cualitativa: Pseudoaprosexia',
      'Signos Observables y Síntomas Referidos',
      'Cuadros Clínicos Asociados: TDAH, Delirium, Depresión, Ansiedad, TCE',
      'Evaluación para trastorno de atención'
    ]
  },
  {
    id: 'evaluacion-trastorno-atencion',
    title: 'Evaluación para trastorno de atención',
    category: 'evaluacion',
    categoryLabel: 'Protocolo de Examen Clínico',
    isClinicalEntity: true,
    isEvaluationProtocol: true,
    code: 'EVA-ATE-02',
    icon: '📋',
    author: 'Protocolo Clínico • Neuropsicología y Examen Mental',
    badge: 'Exploración Clínica • Pruebas & Dimensiones',
    areas: ['EVALUACIÓN CLÍNICA', 'EXAMEN MENTAL', 'SEMIOLOGÍA', 'PSICOPATOLOGÍA', 'PROCESOS PSICOLÓGICOS', 'NEUROPSICOLOGÍA'],
    academicAffiliation: 'Evaluación Neuropsicológica y Semiología de la Atención',
    summary: 'Protocolo estructurado de valoración clínica y neuropsicológica de la atención: pauta de observación conductual en consulta, entrevista estructurada (inicio, duración, frecuencia e impacto), pruebas estandarizadas (Continuous Performance Test CPT, Trail Making Test TMT, Stroop Test, Digit Span y Escalas de TDAH) y análisis en 6 dimensiones (intensidad, duración, selectividad, control inhibitorio, flexibilidad e impacto funcional).',
    topics: [
      '4.A Observación Clínica (Conducta y Lapsos Atencionales)',
      '4.B Entrevista Clínica o Neuropsicológica (Repercusión y Contextos)',
      '4.C Pruebas Estandarizadas: CPT, Trail Making Test, Stroop, Digit Span, Escalas TDAH',
      'Criterios de Selección Clínica',
      '4.D Seis Dimensiones Atencionales: Intensidad, Duración, Selectividad, Control, Flexibilidad, Impacto Funcional'
    ]
  },
  {
    id: 'infancia-santrock-7ed',
    title: 'Psicología del Desarrollo en la Infancia',
    category: 'books',
    categoryLabel: 'Tratado de Desarrollo Infantil',
    isBook: true,
    code: 'LIB-DES-SAN-01',
    icon: '👶',
    author: 'John W. Santrock',
    badge: 'McGraw-Hill • 7.ª Edición • 17 Capítulos',
    cloudHosted: true,
    coverImage: '/libros/PORTADA_INFANCIA-JOHN W. SANTROCK.png',
    localCoverUrl: '/libros/PORTADA_INFANCIA-JOHN W. SANTROCK.png',
    pdfUrl: '/libros/INFANCIA-JOHN W. SANTROCK.pdf',
    localPdfUrl: '/libros/INFANCIA-JOHN W. SANTROCK.pdf',
    areas: ['DESARROLLO INFANTIL', 'PSICOLOGÍA EVOLUTIVA', 'EDUCACIÓN', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'University of Texas at Dallas • McGraw-Hill/Interamericana de España, 7.ª edición en español (2004)',
    summary: 'Tratado clásico del desarrollo infantil desde la concepción hasta la adolescencia. Integra procesos biológicos, cognitivos y socioemocionales, investigación empírica, diversidad cultural y aplicaciones educativas y clínicas a lo largo de 17 capítulos.',
    topics: [
      'Historia, teorías y métodos de investigación del desarrollo infantil',
      'Comienzos biológicos, herencia, desarrollo prenatal y nacimiento',
      'Desarrollo físico, cognitivo y socioemocional en la primera infancia',
      'Niñez temprana e intermedia: lenguaje, cognición, moral, familia e iguales',
      'Adolescencia: pubertad, identidad, relaciones y contexto escolar'
    ],
    indexTree: [
      { part: 'SECCIÓN 1: La naturaleza del desarrollo del niño', page: 28, items: [
        { title: '1. Introducción', page: 28 },
        { title: '2. La ciencia del desarrollo del niño', page: 46 }
      ]},
      { part: 'SECCIONES 2-3: Comienzos biológicos y primera infancia', page: 76, items: [
        { title: '3. Comienzos biológicos', page: 76 },
        { title: '4. Desarrollo prenatal', page: 98 },
        { title: '5. Nacimiento', page: 122 },
        { title: '6. Desarrollo físico en la primera infancia', page: 142 },
        { title: '7. Desarrollo cognitivo en la primera infancia', page: 174 },
        { title: '8. Desarrollo socioemocional en la primera infancia', page: 196 }
      ]},
      { part: 'SECCIONES 4-5: Niñez temprana, intermedia y tardía', page: 220, items: [
        { title: '9. Desarrollo físico en la niñez temprana', page: 220 },
        { title: '10. Desarrollo cognitivo en la niñez temprana', page: 240 },
        { title: '11. Desarrollo socioemocional en la niñez temprana', page: 270 },
        { title: '12. Desarrollo físico en la niñez intermedia y tardía', page: 308 },
        { title: '13. Desarrollo cognitivo en la niñez intermedia y tardía', page: 330 },
        { title: '14. Desarrollo socioemocional en la niñez intermedia y tardía', page: 366 }
      ]},
      { part: 'SECCIÓN 6: Adolescencia', page: 402, items: [
        { title: '15. Desarrollo físico en la adolescencia', page: 402 },
        { title: '16. Desarrollo cognitivo en la adolescencia', page: 434 },
        { title: '17. Desarrollo socioemocional en la adolescencia', page: 462 }
      ]}
    ],
    chapters: [
      { title: 'Cap. 1: Introducción (PDF pág. 28)', page: 28 },
      { title: 'Cap. 2: La ciencia del desarrollo del niño (PDF pág. 46)', page: 46 },
      { title: 'Cap. 3: Comienzos biológicos (PDF pág. 76)', page: 76 },
      { title: 'Cap. 4: Desarrollo prenatal (PDF pág. 98)', page: 98 },
      { title: 'Cap. 5: Nacimiento (PDF pág. 122)', page: 122 },
      { title: 'Cap. 6: Desarrollo físico en la primera infancia (PDF pág. 142)', page: 142 },
      { title: 'Cap. 7: Desarrollo cognitivo en la primera infancia (PDF pág. 174)', page: 174 },
      { title: 'Cap. 8: Desarrollo socioemocional en la primera infancia (PDF pág. 196)', page: 196 },
      { title: 'Cap. 9: Desarrollo físico en la niñez temprana (PDF pág. 220)', page: 220 },
      { title: 'Cap. 10: Desarrollo cognitivo en la niñez temprana (PDF pág. 240)', page: 240 },
      { title: 'Cap. 11: Desarrollo socioemocional en la niñez temprana (PDF pág. 270)', page: 270 },
      { title: 'Cap. 12: Desarrollo físico en la niñez intermedia y tardía (PDF pág. 308)', page: 308 },
      { title: 'Cap. 13: Desarrollo cognitivo en la niñez intermedia y tardía (PDF pág. 330)', page: 330 },
      { title: 'Cap. 14: Desarrollo socioemocional en la niñez intermedia y tardía (PDF pág. 366)', page: 366 },
      { title: 'Cap. 15: Desarrollo físico en la adolescencia (PDF pág. 402)', page: 402 },
      { title: 'Cap. 16: Desarrollo cognitivo en la adolescencia (PDF pág. 434)', page: 434 },
      { title: 'Cap. 17: Desarrollo socioemocional en la adolescencia (PDF pág. 462)', page: 462 }
    ],
    details: {
      edition: '7.ª edición en español, McGraw-Hill/Interamericana de España, 2004. ISBN 84-481-3794-9',
      pages: '586 páginas (PDF)',
      scope: 'Desarrollo físico, cognitivo y socioemocional del niño desde la concepción hasta la adolescencia.',
      clinicalGuidance: 'Base evolutiva para comprender la normalidad del desarrollo, detectar desviaciones y contextualizar la evaluación clínica infantil.'
    }
  },
  {
    id: 'psicologia-desarrollo-ciclo-vital-santrock',
    title: 'Psicología del Desarrollo: El Ciclo Vital',
    category: 'books',
    categoryLabel: 'Tratado de Desarrollo Evolutivo',
    isBook: true,
    code: 'LIB-DES-SAN-02',
    icon: '🧬',
    author: 'John W. Santrock',
    badge: 'McGraw-Hill • 10.ª Edición • Capítulo 11 (extracto)',
    cloudHosted: true,
    coverImage: '/libros/PORTADA_PSICOLOGÍA DEL DESARROLLO-EL CICLO VITAL-JOHN W..png',
    localCoverUrl: '/libros/PORTADA_PSICOLOGÍA DEL DESARROLLO-EL CICLO VITAL-JOHN W..png',
    pdfUrl: '/libros/PSICOLOGÍA DEL DESARROLLO-EL CICLO VITAL-JOHN W..pdf',
    localPdfUrl: '/libros/PSICOLOGÍA DEL DESARROLLO-EL CICLO VITAL-JOHN W..pdf',
    areas: ['DESARROLLO EVOLUTIVO', 'PSICOLOGÍA DEL CICLO VITAL', 'PSICOLOGÍA EVOLUTIVA', 'EDUCACIÓN'],
    academicAffiliation: 'McGraw-Hill • 10.ª edición en español • Extracto del capítulo 11',
    summary: 'Extracto de 39 páginas de la 10.ª edición de Psicología del Desarrollo: El Ciclo Vital (Santrock). Corresponde al capítulo 11, Desarrollo socioemocional en la niñez intermedia y tardía: autoconcepto y autoestima, desarrollo emocional y moral (Kohlberg y Gilligan), género, relaciones paterno-filiales, cambios familiares, amistad, estatus entre iguales, cognición social, acoso escolar y escuela.',
    topics: [
      'Autoconcepto, autoestima y desarrollo del yo',
      'Desarrollo emocional e inteligencia emocional',
      'Desarrollo moral: niveles de Kohlberg y perspectiva de Gilligan',
      'Género y socialización',
      'Familia, relaciones paterno-filiales y cambios sociales',
      'Iguales, amistad, estatus social, cognición social y acoso escolar',
      'Escuela, aprendizaje y rendimiento académico'
    ],
    indexTree: [
      { part: 'CAPÍTULO 11: Desarrollo socioemocional en la niñez intermedia y tardía', page: 2, items: [
        { title: 'Desarrollo emocional y de la personalidad: el yo', page: 5 },
        { title: 'Desarrollo emocional e inteligencia emocional', page: 8 },
        { title: 'Desarrollo moral: Kohlberg y Gilligan', page: 10 },
        { title: 'Género', page: 17 },
        { title: 'La familia y las relaciones paterno-filiales', page: 22 },
        { title: 'Los iguales: amigos, estatus y cognición social', page: 24 },
        { title: 'Acoso escolar (bullying)', page: 28 },
        { title: 'La escuela y el rendimiento escolar', page: 30 }
      ]}
    ],
    chapters: [
      { title: 'Cap. 11: Desarrollo socioemocional en la niñez intermedia y tardía (PDF pág. 2)', page: 2 }
    ],
    details: {
      edition: '10.ª edición, McGraw-Hill • Extracto de 39 páginas del capítulo 11',
      pages: '39 páginas (extracto)',
      scope: 'Desarrollo socioemocional, moral y escolar en la niñez intermedia y tardía.',
      clinicalGuidance: 'Material de consulta para evaluar autoestima, razonamiento moral, dinámica familiar, relaciones entre iguales y acoso escolar en escolares.'
    }
  },
  {
    id: 'pruebas-psicologicas-gregory',
    title: 'Pruebas Psicológicas: Historia, Principios y Aplicaciones',
    category: 'books',
    categoryLabel: 'Tratado de Evaluación Psicológica',
    isBook: true,
    code: 'LIB-EVA-GRE-01',
    icon: '📝',
    author: 'Robert J. Gregory',
    badge: 'Pearson • 6.ª Edición • 12 Capítulos',
    cloudHosted: true,
    coverImage: '/libros/PORTADA_Pruebas-Psicológicas-Robert J. GREGORY.png',
    localCoverUrl: '/libros/PORTADA_Pruebas-Psicológicas-Robert J. GREGORY.png',
    pdfUrl: '/libros/Pruebas-Psicológicas-Robert J. GREGORY.pdf',
    localPdfUrl: '/libros/Pruebas-Psicológicas-Robert J. GREGORY.pdf',
    areas: ['EVALUACIÓN PSICOLÓGICA', 'PSICOMETRÍA', 'NEUROPSICOLOGÍA', 'PSICOLOGÍA CLÍNICA', 'INVESTIGACIÓN'],
    academicAffiliation: 'Wheaton College • Pearson Educación, 6.ª edición en español (2012). ISBN 978-607-32-0864-2',
    summary: 'Manual de evaluación psicológica que integra la historia de las pruebas, los fundamentos psicométricos (normas, confiabilidad, validez y elaboración de instrumentos), las pruebas de inteligencia y aprovechamiento, la evaluación de poblaciones especiales, la personalidad, la neuropsicología, el ámbito laboral y el marco legal. 12 capítulos.',
    topics: [
      'Aplicaciones, consecuencias e implicaciones éticas y sociales de las pruebas',
      'Historia de la evaluación psicológica en China, Europa y Estados Unidos',
      'Normas, estandarización, confiabilidad y error de medición',
      'Validez y desarrollo de pruebas: contenido, criterio y constructo',
      'Teorías de la inteligencia y pruebas individuales y grupales',
      'Sesgo, controversias y evaluación de poblaciones especiales',
      'Pruebas de personalidad, técnicas proyectivas y autoinformes',
      'Evaluación de la normalidad, fortalezas humanas y neuropsicología',
      'Evaluación laboral, legislación y futuro de la medición'
    ],
    indexTree: [
      { part: 'FUNDAMENTOS HISTÓRICOS Y PSICOMÉTRICOS', page: 24, items: [
        { title: '1. Aplicaciones y consecuencias de la evaluación psicológica', page: 24 },
        { title: '2. Historia de la evaluación psicológica', page: 63 },
        { title: '3. Normas y confiabilidad', page: 90 },
        { title: '4. Validez y desarrollo de las pruebas', page: 132 }
      ]},
      { part: 'INTELIGENCIA, POBLACIONES ESPECIALES Y PERSONALIDAD', page: 174, items: [
        { title: '5. Teorías y pruebas individuales de inteligencia y aprovechamiento', page: 174 },
        { title: '6. Pruebas grupales y controversias en la medición de habilidades', page: 237 },
        { title: '7. Evaluación de poblaciones especiales', page: 296 },
        { title: '8. Orígenes de las pruebas de personalidad', page: 337 },
        { title: '9. Evaluación de la normalidad y las fortalezas humanas', page: 396 }
      ]},
      { part: 'NEUROPSICOLOGÍA, ÁMBITO LABORAL Y FUTURO', page: 437, items: [
        { title: '10. Evaluación y exploración neuropsicológicas', page: 437 },
        { title: '11. Evaluación laboral y ocupacional', page: 466 },
        { title: '12. Cuestiones legales y el futuro de las pruebas', page: 504 },
        { title: 'Glosario', page: 556 },
        { title: 'Referencias', page: 568 }
      ]}
    ],
    chapters: [
      { title: 'Cap. 1: Aplicaciones y consecuencias de la evaluación (PDF pág. 24)', page: 24 },
      { title: 'Cap. 2: Historia de la evaluación psicológica (PDF pág. 63)', page: 63 },
      { title: 'Cap. 3: Normas y confiabilidad (PDF pág. 90)', page: 90 },
      { title: 'Cap. 4: Validez y desarrollo de las pruebas (PDF pág. 132)', page: 132 },
      { title: 'Cap. 5: Teorías y pruebas de inteligencia (PDF pág. 174)', page: 174 },
      { title: 'Cap. 6: Pruebas grupales y controversias (PDF pág. 237)', page: 237 },
      { title: 'Cap. 7: Evaluación de poblaciones especiales (PDF pág. 296)', page: 296 },
      { title: 'Cap. 8: Orígenes de las pruebas de personalidad (PDF pág. 337)', page: 337 },
      { title: 'Cap. 9: Normalidad y fortalezas humanas (PDF pág. 396)', page: 396 },
      { title: 'Cap. 10: Evaluación y exploración neuropsicológicas (PDF pág. 437)', page: 437 },
      { title: 'Cap. 11: Evaluación laboral y ocupacional (PDF pág. 466)', page: 466 },
      { title: 'Cap. 12: Cuestiones legales y futuro de las pruebas (PDF pág. 504)', page: 504 },
      { title: 'Glosario (PDF pág. 556)', page: 556 }
    ],
    details: {
      edition: '6.ª edición en español, Pearson Educación, México, 2012. ISBN 978-607-32-0864-2',
      pages: '650 páginas (PDF)',
      scope: 'Historia, principios psicométricos y aplicaciones clínicas, educativas, neuropsicológicas y laborales de las pruebas psicológicas.',
      clinicalGuidance: 'Obra de consulta para seleccionar, administrar e interpretar pruebas con criterios de validez, confiabilidad y equidad, y para fundamentar informes periciales y clínicos.'
    }
  },
  {
    id: 'psicologia-social-myers-13ed',
    title: 'Psicología Social',
    category: 'books',
    categoryLabel: 'Tratado de Psicología Social',
    isBook: true,
    code: 'LIB-SOC-MYE-01',
    icon: '👥',
    author: 'David G. Myers y Jean M. Twenge',
    badge: 'McGraw-Hill • 13.ª Edición • 16 Capítulos',
    cloudHosted: true,
    coverImage: '/libros/PORTADA_Psicologia-Social-13e-DAVID G. MYERS.jpg',
    localCoverUrl: '/libros/PORTADA_Psicologia-Social-13e-DAVID G. MYERS.jpg',
    pdfUrl: '/libros/Psicologia-Social-13e-DAVID G. MYERS.pdf',
    localPdfUrl: '/libros/Psicologia-Social-13e-DAVID G. MYERS.pdf',
    areas: ['PSICOLOGÍA SOCIAL', 'PSICOLOGÍA CLÍNICA', 'INVESTIGACIÓN', 'SALUD PÚBLICA', 'EDUCACIÓN'],
    academicAffiliation: 'Hope College • San Diego State University • McGraw-Hill Education, 13.ª edición',
    summary: 'Manual de referencia de psicología social: el yo en un mundo social, juicios y creencias, actitudes y conducta, genética, cultura y género, conformidad y obediencia, persuasión, influencia del grupo, prejuicio, agresión, atracción e intimidad, conducta prosocial, conflicto y pacificación, y aplicaciones clínicas, jurídicas y ambientales. 16 capítulos.',
    topics: [
      'Pensamiento social: el yo, juicios, creencias y actitudes',
      'Influencia social: genética, cultura, género, conformidad, obediencia y persuasión',
      'Relaciones sociales: atracción, ayuda, agresión, prejuicio y conflicto',
      'Aplicaciones clínicas, jurídicas y de sostenibilidad',
      'Métodos de investigación y relevancia de la psicología social para la práctica clínica'
    ],
    indexTree: [
      { part: 'PENSAMIENTO SOCIAL', page: 26, items: [
        { title: '1. Introducción a la psicología social', page: 26 },
        { title: '2. El yo en un mundo social', page: 52 },
        { title: '3. Juicios y creencias sociales', page: 84 },
        { title: '4. Comportamiento y actitudes', page: 120 },
        { title: '5. Genética, cultura y género', page: 146 }
      ]},
      { part: 'INFLUENCIA Y RELACIONES SOCIALES', page: 179, items: [
        { title: '6. Conformidad y obediencia', page: 179 },
        { title: '7. Persuasión', page: 212 },
        { title: '8. Influencia del grupo', page: 242 },
        { title: '9. Prejuicio', page: 282 },
        { title: '10. Agresión', page: 323 },
        { title: '11. Atracción e intimidad', page: 362 },
        { title: '12. Ayuda', page: 406 },
        { title: '13. Conflicto y pacificación', page: 445 }
      ]},
      { part: 'APLICACIONES', page: 484, items: [
        { title: '14. Psicología social en la práctica clínica', page: 484 },
        { title: '15. Psicología social en los tribunales', page: 516 },
        { title: '16. Psicología social y futuro sostenible', page: 544 },
        { title: 'Glosario', page: 610 }
      ]}
    ],
    chapters: [
      { title: 'Cap. 1: Introducción a la psicología social (PDF pág. 26)', page: 26 },
      { title: 'Cap. 2: El yo en un mundo social (PDF pág. 52)', page: 52 },
      { title: 'Cap. 3: Juicios y creencias sociales (PDF pág. 84)', page: 84 },
      { title: 'Cap. 4: Comportamiento y actitudes (PDF pág. 120)', page: 120 },
      { title: 'Cap. 5: Genética, cultura y género (PDF pág. 146)', page: 146 },
      { title: 'Cap. 6: Conformidad y obediencia (PDF pág. 179)', page: 179 },
      { title: 'Cap. 7: Persuasión (PDF pág. 212)', page: 212 },
      { title: 'Cap. 8: Influencia del grupo (PDF pág. 242)', page: 242 },
      { title: 'Cap. 9: Prejuicio (PDF pág. 282)', page: 282 },
      { title: 'Cap. 10: Agresión (PDF pág. 323)', page: 323 },
      { title: 'Cap. 11: Atracción e intimidad (PDF pág. 362)', page: 362 },
      { title: 'Cap. 12: Ayuda (PDF pág. 406)', page: 406 },
      { title: 'Cap. 13: Conflicto y pacificación (PDF pág. 445)', page: 445 },
      { title: 'Cap. 14: Psicología social en la práctica clínica (PDF pág. 484)', page: 484 },
      { title: 'Cap. 15: Psicología social en los tribunales (PDF pág. 516)', page: 516 },
      { title: 'Cap. 16: Psicología social y futuro sostenible (PDF pág. 544)', page: 544 },
      { title: 'Glosario (PDF pág. 610)', page: 610 }
    ],
    details: {
      edition: '13.ª edición, McGraw-Hill Education, 2019',
      pages: '617 páginas (PDF)',
      scope: 'Fundamentos, investigación y aplicaciones de la psicología social a la conducta humana y a la práctica profesional.',
      clinicalGuidance: 'Aporta marcos para comprender influencia social, prejuicio, obediencia, actitudes y conducta prosocial en la entrevista, la relación terapéutica y la intervención comunitaria.'
    }
  },
  {
    id: 'psicoterapias-contemporaneas-oblitas',
    title: 'Psicoterapias Contemporáneas',
    category: 'books',
    categoryLabel: 'Tratado de Psicoterapia',
    isBook: true,
    code: 'LIB-PSI-OBL-01',
    icon: '💬',
    author: 'Luis A. Oblitas',
    badge: 'Cengage Learning • 18 Capítulos',
    cloudHosted: true,
    coverImage: '/libros/PORTADA_Psiocterapias-Contemporanias-Luis A.OBLITAS.png',
    localCoverUrl: '/libros/PORTADA_Psiocterapias-Contemporanias-Luis A.OBLITAS.png',
    pdfUrl: '/libros/Psiocterapias-Contemporanias-Luis A.OBLITAS.pdf',
    localPdfUrl: '/libros/Psiocterapias-Contemporanias-Luis A.OBLITAS.pdf',
    areas: ['PSICOTERAPIA', 'PSICOLOGÍA CLÍNICA', 'SALUD MENTAL', 'FORMACIÓN CLÍNICA'],
    academicAffiliation: 'Luis Armando Oblitas • Cengage Learning Latinoamérica',
    summary: 'Panorámica de las principales corrientes psicoterapéuticas: proceso terapéutico, estilo personal del terapeuta, metodología de investigación, psicoanálisis, terapia cognitivo-conductual, terapia de conducta, enfoque centrado en la persona, terapia de grupo y de familia, terapia racional emotiva, logoterapia, terapia breve sistémica, psicoterapia corporal, transpersonal, espiritualidad, enfoque integracionista, terapia de posibilidades y constelaciones familiares. 18 capítulos.',
    topics: [
      'Aspectos básicos: proceso terapéutico, estilo del terapeuta e investigación',
      'Enfoques clásicos: psicoanálisis, cognitivo-conductual y terapia de conducta',
      'Enfoques contemporáneos: humanista, grupal, familiar, TREC, logoterapia y sistémico breve',
      'Enfoques de vanguardia: psicoterapia corporal, transpersonal, espiritual, integracionista, terapia de posibilidades y constelaciones familiares',
      'Criterios de indicación y comparación entre modelos'
    ],
    indexTree: [
      { part: 'PRIMERA PARTE: Aspectos básicos', page: 23, items: [
        { title: '1. El proceso terapéutico', page: 23 },
        { title: '2. El estilo personal del terapeuta', page: 37 },
        { title: '3. Metodología de investigación en psicoterapia', page: 51 }
      ]},
      { part: 'SEGUNDA PARTE: Enfoques clásicos', page: 87, items: [
        { title: '4. Psicoanálisis', page: 87 },
        { title: '5. Terapia cognitivo-conductual', page: 111 },
        { title: '6. Terapia de conducta', page: 135 },
        { title: '7. Más allá de la psicoterapia tradicional', page: 165 },
        { title: '8. Psicoterapia de grupo', page: 179 },
        { title: '9. Terapias de familia', page: 203 }
      ]},
      { part: 'TERCERA PARTE: Enfoques contemporáneos', page: 223, items: [
        { title: '10. Terapia racional emotiva', page: 223 },
        { title: '11. Logoterapia', page: 247 },
        { title: '12. Psicoterapia breve sistémica', page: 267 },
        { title: '13. La psicoterapia corporal y la clínica posreichiana', page: 287 }
      ]},
      { part: 'CUARTA PARTE: Enfoques de vanguardia', page: 327, items: [
        { title: '14. Psicoterapia transpersonal', page: 327 },
        { title: '15. Psicoterapia y espiritualidad', page: 353 },
        { title: '16. Psicoterapia integracionista', page: 367 },
        { title: '17. Terapia de posibilidades', page: 385 },
        { title: '18. Terapia sistémica transgeneracional de Bert Hellinger: las constelaciones familiares', page: 411 }
      ]}
    ],
    chapters: [
      { title: 'Cap. 1: El proceso terapéutico (PDF pág. 23)', page: 23 },
      { title: 'Cap. 2: El estilo personal del terapeuta (PDF pág. 37)', page: 37 },
      { title: 'Cap. 3: Metodología de investigación en psicoterapia (PDF pág. 51)', page: 51 },
      { title: 'Cap. 4: Psicoanálisis (PDF pág. 87)', page: 87 },
      { title: 'Cap. 5: Terapia cognitivo-conductual (PDF pág. 111)', page: 111 },
      { title: 'Cap. 6: Terapia de conducta (PDF pág. 135)', page: 135 },
      { title: 'Cap. 7: Más allá de la psicoterapia tradicional (PDF pág. 165)', page: 165 },
      { title: 'Cap. 8: Psicoterapia de grupo (PDF pág. 179)', page: 179 },
      { title: 'Cap. 9: Terapias de familia (PDF pág. 203)', page: 203 },
      { title: 'Cap. 10: Terapia racional emotiva (PDF pág. 223)', page: 223 },
      { title: 'Cap. 11: Logoterapia (PDF pág. 247)', page: 247 },
      { title: 'Cap. 12: Psicoterapia breve sistémica (PDF pág. 267)', page: 267 },
      { title: 'Cap. 13: Psicoterapia corporal y clínica posreichiana (PDF pág. 287)', page: 287 },
      { title: 'Cap. 14: Psicoterapia transpersonal (PDF pág. 327)', page: 327 },
      { title: 'Cap. 15: Psicoterapia y espiritualidad (PDF pág. 353)', page: 353 },
      { title: 'Cap. 16: Psicoterapia integracionista (PDF pág. 367)', page: 367 },
      { title: 'Cap. 17: Terapia de posibilidades (PDF pág. 385)', page: 385 },
      { title: 'Cap. 18: Constelaciones familiares de Bert Hellinger (PDF pág. 411)', page: 411 }
    ],
    details: {
      edition: 'Cengage Learning Latinoamérica',
      pages: '427 páginas (PDF)',
      scope: 'Comparación histórica, teórica y técnica de los principales modelos psicoterapéuticos.',
      clinicalGuidance: 'Facilita la elección razonada del modelo terapéutico según el problema, el contexto y las características del paciente, y la integración de técnicas de distintos enfoques.'
    }
  },
  {
    id: 'neurociencia-cognitiva-redolar',
    title: 'Neurociencia Cognitiva',
    category: 'books',
    categoryLabel: 'Tratado de Neurociencia Cognitiva',
    isBook: true,
    code: 'LIB-NEU-RED-01',
    icon: '🧠',
    author: 'Diego Redolar Ripoll',
    badge: 'Editorial Médica Panamericana • Obra de Referencia • 830 Páginas',
    cloudHosted: true,
    coverImage: '/libros/PORTADA_neurociencia-cognitiva-by-diego-redolar-ripoll.png',
    localCoverUrl: '/libros/PORTADA_neurociencia-cognitiva-by-diego-redolar-ripoll.png',
    pdfUrl: 'https://pub-f80b9608d3c840b094f0f3ba5b2599b0.r2.dev/neurociencia-cognitiva-by-diego-redolar-ripoll.pdf',
    areas: ['NEUROCIENCIA', 'NEUROPSICOLOGÍA', 'COGNICIÓN', 'INVESTIGACIÓN', 'EVALUACIÓN CLÍNICA'],
    academicAffiliation: 'Universitat Oberta de Catalunya • Editorial Médica Panamericana',
    summary: 'Tratado de neurociencia cognitiva que conecta la biología del sistema nervioso con los procesos mentales: bases celulares y moleculares, técnicas de exploración, sistemas sensoriales, atención, percepción, memoria, aprendizaje, lenguaje, funciones ejecutivas, emoción, conciencia, plasticidad y desarrollo. 830 páginas.',
    topics: [
      'Bases celulares, moleculares y anatómicas del sistema nervioso',
      'Métodos de estudio: neuroimagen, electrofisiología y lesión',
      'Sistemas sensoriales y percepción',
      'Atención, orientación y control ejecutivo',
      'Memoria, aprendizaje y plasticidad sináptica',
      'Lenguaje, lectura y comunicación',
      'Funciones ejecutivas, toma de decisiones y cognición social',
      'Emoción, motivación, conciencia y ritmos biológicos'
    ],
    chapters: [
      { title: 'Inicio del documento (PDF pág. 1)', page: 1 }
    ],
    details: {
      edition: 'Editorial Médica Panamericana',
      pages: '830 páginas (PDF)',
      scope: 'Fundamentos neurobiológicos de la cognición y su evaluación.',
      clinicalGuidance: 'Base para interpretar hallazgos neuropsicológicos y de neuroimagen, comprender la organización funcional del cerebro y fundamentar la rehabilitación cognitiva.'
    }
  },
  {
    id: 'neuropsicologia-humana-kolb-whishaw',
    title: 'Neuropsicología Humana',
    category: 'books',
    categoryLabel: 'Tratado de Neuropsicología Clínica',
    isBook: true,
    code: 'LIB-NEU-KOL-01',
    icon: '🧠',
    author: 'Bryan Kolb e Ian Q. Whishaw',
    badge: 'Editorial Médica Panamericana • 7.ª Edición • 904 Páginas',
    cloudHosted: true,
    coverImage: '/libros/PORTADA_neuropsicologia-humana-7ed.png',
    localCoverUrl: '/libros/PORTADA_neuropsicologia-humana-7ed.png',
    pdfUrl: 'https://pub-f80b9608d3c840b094f0f3ba5b2599b0.r2.dev/neuropsicologia-humana-7ed.pdf',
    areas: ['NEUROPSICOLOGÍA', 'NEUROCIENCIA', 'EVALUACIÓN CLÍNICA', 'REHABILITACIÓN', 'PSICOPATOLOGÍA'],
    academicAffiliation: 'University of Lethbridge • Editorial Médica Panamericana, 7.ª edición (2017). ISBN 978-950-06-9678-4',
    summary: 'Tratado de referencia en neuropsicología clínica: organización y desarrollo del sistema nervioso, plasticidad cerebral, evaluación neuropsicológica, trastornos del desarrollo, daño cerebral vascular y traumático, epilepsia, tumores, demencias, trastornos psiquiátricos y rehabilitación cognitiva. 904 páginas.',
    topics: [
      'Organización estructural y funcional del sistema nervioso',
      'Desarrollo cerebral y plasticidad a lo largo del ciclo vital',
      'Métodos de evaluación neuropsicológica',
      'Trastornos del desarrollo y del aprendizaje',
      'Daño cerebral adquirido: vascular, traumático y tumoral',
      'Epilepsia y demencias',
      'Neuropsicología de los trastornos psiquiátricos',
      'Rehabilitación cognitiva y recuperación funcional'
    ],
    chapters: [
      { title: 'Inicio del documento (PDF pág. 1)', page: 1 }
    ],
    details: {
      edition: '7.ª edición, Editorial Médica Panamericana, 2017. ISBN 978-950-06-9678-4',
      pages: '904 páginas (PDF)',
      scope: 'Neuropsicología clínica: bases neurales, evaluación y rehabilitación de los trastornos cognitivos y conductuales.',
      clinicalGuidance: 'Obra de consulta para fundamentar la evaluación neuropsicológica, la formulación de casos y el diseño de programas de rehabilitación cognitiva.'
    }
  },
  {
    id: 'test-harris-lateralidad',
    title: 'TEST DE HARRIS ( OBSERVACIÓN DE LA LATERALIDAD)',
    category: 'tests',
    categoryLabel: 'Test Psicométrico & Observacional',
    isClinicalEntity: true,
    isEvaluationProtocol: true,
    isTest: true,
    code: 'TEST-HAR-01',
    icon: '✋',
    author: 'Albert J. Harris (Harris Tests of Lateral Dominance)',
    badge: 'Test Clínico de Lateralidad • Digital & Físico',
    pdfUrl: '/libros/TEST DE HARRIS ( OBSERVACIÓN DE LA LATERALIDAD).pdf',
    chapters: [
      { page: 1, title: 'Hoja de Observación y Baremación del Test de Harris' }
    ],
    areas: ['EVALUACIÓN CLÍNICA', 'PSICOMETRÍA', 'NEUROPSICOLOGÍA', 'SEMIOLOGÍA', 'DESARROLLO INFANTIL', 'PROCESOS PSICOLÓGICOS'],
    academicAffiliation: 'Exploración Neurofuncional del Esquema Corporal, Dominancia Lateral y Psicomotricidad',
    summary: 'Definición: Batería clínica estandarizada para evaluar la dominancia funcional de mano, pie, ojo y oído.\n\nFunciones: Determina la fórmula de dominancia lateral (D.D.D.D) y constata la preferencia espontánea vs. aprendida.\n\nPara qué sirve: Diagnóstico de lateralidad diestra, zurda, cruzada (dislexia/lectoescritura), mal afirmada o mixta/ambidextrismo; previene dificultades de lectoescritura, orientación espacial y dispraxias.\n\nEstructura: 26 ítems distribuidos en 4 dimensiones (10 mano, 10 pie, 3 ojo, 3 oído) con fórmula diagnóstica integrada.',
    topics: [
      'Dominancia de la Mano (10 ítems)',
      'Dominancia del Pie (10 ítems)',
      'Dominancia del Ojo (3 ítems)',
      'Dominancia del Oído (3 ítems)',
      'Fórmula de Lateralidad (Mano . Ojo . Pie . Oído)',
      'Lateralidad Diestra y Zurda Homogénea',
      'Lateralidad Cruzada (Riesgo en Dislexia y Lectoescritura)',
      'Lateralidad Mal Afirmada o Indefinida',
      'Ambidextrismo y Lateralidad Mixta',
      'Descarga de Test en Físico (PDF)',
      'Aplicación Digital Interactiva con Baremación en Tiempo Real'
    ],
    categories: [
      'Evaluación Clínica y Neuropsicológica',
      'Pruebas y Tests Psicométricos',
      'Psicomotricidad y Desarrollo Infantil',
      'Dificultades del Aprendizaje y Lectoescritura',
      'Semiología del Esquema Corporal'
    ]
  },
  // Instrumentos y tests digitales extraídos de los manuales de la biblioteca.
  // Cada entrada se acompaña de formulario virtual (digital-test-engine.js)
  // y de su hoja PDF en /recursos/tests/.
  ...buildClinicalTestCatalogEntries()
];

LIBRARY_CATALOG.push(...ADDITIONAL_CLINICAL_CATALOG);
window.__LIBRARY_CATALOG_REF = LIBRARY_CATALOG;



function getMemoryDocHtml() {
  return `
    <div class="orientation-doc-container">
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">🧠 DEFINICIÓN SEMIOLÓGICA & PROCESO COGNITIVO</span>
          <span class="modal-area-pill">🧬 ÁREA: PSICOPATOLOGÍA</span>
          <span class="modal-area-pill">🩺 ÁREA: SEMIOLOGÍA</span>
          <span class="modal-area-pill">🔬 ÁREA: PROCESOS PSICOLÓGICOS</span>
        </div>
        <h2 class="orientation-main-title">La memoria</h2>
        <p class="orientation-authors-meta">Semiología Psiquiátrica (Ricardo Capponi) • Manual Belloch (Vol. 1) • APIR • Tests Psicológicos (Anne Anastasi & Susana Urbina) • Escala Abreviada de Desarrollo EAD-1 (Nelson Ortiz)</p>
      </div>

      <!-- 1. Definición de memoria -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 1</div>
        <h3 class="orientation-sec-title">1. Definición de memoria</h3>
        <p class="orientation-lead-p">
          La memoria es el conjunto de <strong>procesos neurocognitivos</strong> que permiten codificar, almacenar y recuperar información, así como utilizar conocimientos adquiridos previamente. Es fundamental para el aprendizaje, la experiencia personal y la continuidad de la identidad.
        </p>
        <p class="orientation-p">
          Belloch y colaboradores explican que la memoria interviene en actividades diversas: recordar experiencias autobiográficas, reconocer personas, recuperar conocimientos y ejecutar habilidades aprendidas. Por eso, sus alteraciones pueden afectar funciones diferentes y no necesariamente todas a la vez <span class="citation-tag">(Manual de psicopatología, vol. 1, capítulo 7, pp. 170 y siguientes)</span>.
        </p>
        <div style="margin-top: 0.65rem;">
          <button type="button" class="btn-book-citation-jump" data-book-id="belloch-psicopatologia-vol1" data-page="182" title="Abrir Capítulo 7 en el lector de PDF de Belloch">
            📖 Consultar en Belloch: Cap. 7 Psicopatología de la Memoria (Pág. 182) →
          </button>
        </div>
      </section>

      <!-- 2. Conceptos fundamentales -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 2</div>
        <h3 class="orientation-sec-title">2. Conceptos fundamentales</h3>
        <p class="orientation-p">
          <strong>Fases del proceso de la memoria:</strong> Capponi distingue cuatro etapas funcionales que permiten comprender dónde puede producirse una alteración <span class="citation-tag">(Psicopatología y semiología psiquiátrica, pp. 146–147)</span>.
        </p>
        <div style="margin-bottom: 0.9rem;">
          <button type="button" class="btn-book-citation-jump" data-book-id="capponi-psicopatologia" data-page="148" title="Abrir sección de Psicopatología de la memoria en Capponi">
            📖 Consultar en Capponi: Psicopatología de la Memoria (Pág. 148) →
          </button>
        </div>

        <div class="orientation-dimensions-grid">
          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">📥</span>
              <div>
                <h4 class="dim-name">1. Fijación o codificación</h4>
                <span class="dim-badge">Fase de Registro</span>
              </div>
            </div>
            <p class="dim-desc">La información se capta mediante la percepción y se registra. Depende, entre otros factores, de la atención, la concentración, el interés y la motivación.</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">💾</span>
              <div>
                <h4 class="dim-name">2. Conservación o almacenamiento</h4>
                <span class="dim-badge">Fase de Mantenimiento</span>
              </div>
            </div>
            <p class="dim-desc">La información registrada se mantiene durante un periodo para poder utilizarse posteriormente.</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">⚡</span>
              <div>
                <h4 class="dim-name">3. Evocación o recuperación</h4>
                <span class="dim-badge">Fase de Conciencia</span>
              </div>
            </div>
            <p class="dim-desc">La información conservada vuelve a la conciencia. Puede recuperarse voluntariamente, aparecer de forma espontánea o expresarse mediante habilidades automatizadas.</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">🔍</span>
              <div>
                <h4 class="dim-name">4. Reconocimiento y ubicación temporal</h4>
                <span class="dim-badge">Fase Cualitativa</span>
              </div>
            </div>
            <p class="dim-desc">Se identifica lo recordado y se reconoce como una experiencia pasada, situándola temporalmente. Capponi señala que esta etapa se relaciona especialmente con las alteraciones cualitativas de la memoria.</p>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 1.15rem;">
          <h4 class="orientation-subcard-title">Conceptos que conviene diferenciar</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Codificación:</strong> ingreso y registro de información.</li>
            <li><strong>Almacenamiento:</strong> mantenimiento de la información.</li>
            <li><strong>Evocación:</strong> recuperación de información previamente registrada.</li>
            <li><strong>Reconocimiento:</strong> identificación de algo como conocido.</li>
            <li><strong>Olvido:</strong> dificultad o incapacidad para recuperar información; no siempre implica que esta se haya perdido por completo.</li>
            <li><strong>Interferencia:</strong> una información puede dificultar el aprendizaje o la recuperación de otra.</li>
          </ul>
        </div>

        <div class="orientation-clinical-note">
          💡 <strong>Conservación de Recuerdos:</strong>
          El olvido también puede relacionarse con el desuso, un procesamiento inicial insuficiente o alteraciones cerebrales. Capponi describe que la evocación periódica favorece la conservación de los recuerdos <span class="citation-tag">(Psicopatología y semiología psiquiátrica, p. 146)</span>.
        </div>
      </section>

      <!-- 3. Tipos de memoria -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 3</div>
        <h3 class="orientation-sec-title">3. Tipos de memoria</h3>
        <p class="orientation-p">
          La memoria puede clasificarse según el tiempo de retención, el contenido y la modalidad de la información. Estas clasificaciones se complementan entre sí.
        </p>

        <!-- A. Duración -->
        <h4 style="font-size: 0.96rem; font-weight: 700; color: var(--text-primary); margin: 0.95rem 0 0.5rem 0;">A. Según la duración y el funcionamiento</h4>
        <div class="orientation-table-wrap">
          <table class="orientation-table">
            <thead>
              <tr>
                <th style="width: 32%;">Tipo</th>
                <th>Definición y características</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong class="table-type-tag">Memoria sensorial</strong></td>
                <td>Retiene brevemente la información procedente de los sentidos. Se distingue la memoria icónica (visual) y la ecoica (auditiva).</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Memoria a corto plazo</strong></td>
                <td>Mantiene una cantidad limitada de información durante un periodo breve.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Memoria de trabajo u operativa</strong></td>
                <td>Mantiene información temporalmente y permite manipularla para realizar tareas como comprender, razonar o calcular.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Memoria a largo plazo</strong></td>
                <td>Conserva información durante periodos prolongados, desde horas hasta años.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="orientation-small-note" style="margin-top: 0.65rem;">
          Belloch advierte que la distinción tradicional entre memoria a corto y largo plazo proviene del modelo multialmacén, cuya formulación original ha sido revisada. También describe la memoria operativa como un sistema más complejo que el simple almacenamiento temporal <span class="citation-tag">(Manual de psicopatología, vol. 1, capítulo 7)</span>.
        </p>

        <!-- B. Contenido -->
        <h4 style="font-size: 0.96rem; font-weight: 700; color: var(--text-primary); margin: 1.25rem 0 0.5rem 0;">B. Según el contenido</h4>
        <div class="orientation-dimensions-grid">
          <div class="orientation-dim-item">
            <h5 style="margin: 0 0 0.4rem 0; font-size: 0.94rem; color: #1e3a8a; font-weight: 700;">Memoria explícita o declarativa</h5>
            <p style="font-size: 0.82rem; margin: 0 0 0.5rem 0; color: var(--text-secondary);">Información que puede recuperarse conscientemente y expresarse verbalmente.</p>
            <ul class="orientation-bullet-list">
              <li><strong>Episódica:</strong> experiencias personales situadas en un tiempo y lugar. <em>Ejemplo: recordar qué hiciste ayer.</em></li>
              <li><strong>Semántica:</strong> conocimientos generales, conceptos y significados. <em>Ejemplo: saber qué es una neurona.</em></li>
            </ul>
          </div>

          <div class="orientation-dim-item">
            <h5 style="margin: 0 0 0.4rem 0; font-size: 0.94rem; color: #1e3a8a; font-weight: 700;">Memoria implícita o no declarativa</h5>
            <p style="font-size: 0.82rem; margin: 0 0 0.5rem 0; color: var(--text-secondary);">Se manifiesta en el desempeño o la conducta sin requerir necesariamente un recuerdo consciente.</p>
            <ul class="orientation-bullet-list">
              <li><strong>Procedimental:</strong> habilidades y acciones aprendidas. <em>Ejemplo: montar en bicicleta.</em></li>
              <li><strong>Priming:</strong> una experiencia previa facilita el procesamiento posterior de un estímulo.</li>
              <li><strong>Condicionamiento:</strong> aprendizaje de asociaciones entre estímulos o entre una conducta y sus consecuencias.</li>
            </ul>
          </div>
        </div>
        <p class="orientation-small-note" style="margin-top: 0.65rem;">
          Esta distinción entre memoria declarativa y procedimental, así como la diferenciación entre memoria episódica y semántica, aparece desarrollada en Belloch y colaboradores <span class="citation-tag">(Manual de psicopatología, vol. 1, capítulo 7)</span>.
        </p>

        <!-- C. Modalidad sensorial -->
        <h4 style="font-size: 0.96rem; font-weight: 700; color: var(--text-primary); margin: 1.25rem 0 0.5rem 0;">C. Según la modalidad sensorial</h4>
        <div class="orientation-subcard" style="margin: 0.4rem 0 0 0;">
          <ul class="orientation-bullet-list">
            <li><strong>Visual:</strong> imágenes, formas y características visuales.</li>
            <li><strong>Auditiva:</strong> sonidos, palabras y estímulos escuchados.</li>
            <li><strong>Kinestésica:</strong> información vinculada con el movimiento y la posición corporal.</li>
          </ul>
          <p class="orientation-small-note" style="margin-top: 0.55rem;">
            Estas modalidades describen el tipo de información involucrada, no necesariamente sistemas completamente independientes.
          </p>
        </div>
      </section>

      <!-- 4. Alteraciones de la memoria -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 4</div>
        <h3 class="orientation-sec-title">4. Alteraciones de la memoria</h3>
        <p class="orientation-p">
          Una clasificación general distingue las <strong>alteraciones cuantitativas</strong>, que afectan la capacidad de recordar, y las <strong>alteraciones cualitativas</strong>, que afectan la exactitud, el reconocimiento o la vivencia de los recuerdos.
        </p>

        <!-- A. Cuantitativas -->
        <h4 style="font-size: 0.96rem; font-weight: 700; color: var(--text-primary); margin: 1rem 0 0.5rem 0;">A. Alteraciones cuantitativas</h4>
        <div class="orientation-table-wrap">
          <table class="orientation-table">
            <thead>
              <tr>
                <th style="width: 28%;">Alteración</th>
                <th>Definición</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong class="table-type-tag">Amnesia</strong></td>
                <td>Pérdida patológica de recuerdos o incapacidad para registrar información nueva.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Hipomnesia</strong></td>
                <td>Disminución de la capacidad para aprender o recordar información.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Hipermnesia</strong></td>
                <td>Incremento anormal de la evocación o de la facilidad para recuperar recuerdos.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h5 style="font-size: 0.88rem; font-weight: 700; color: var(--text-primary); margin: 1.15rem 0 0.55rem 0; text-transform: uppercase; letter-spacing: 0.04em;">Tipos de amnesia</h5>
        <div class="orientation-dimensions-grid">
          <div class="orientation-dim-item">
            <h6 style="margin: 0 0 0.3rem 0; font-size: 0.9rem; font-weight: 700; color: #b91c1c;">Amnesia anterógrada o de fijación</h6>
            <p style="font-size: 0.82rem; margin: 0; line-height: 1.5; color: var(--text-secondary);">Dificultad o incapacidad para formar nuevos recuerdos después del inicio de la lesión o enfermedad. Puede conservarse el recuerdo de acontecimientos anteriores.</p>
          </div>
          <div class="orientation-dim-item">
            <h6 style="margin: 0 0 0.3rem 0; font-size: 0.9rem; font-weight: 700; color: #b91c1c;">Amnesia retrógrada o de evocación</h6>
            <p style="font-size: 0.82rem; margin: 0; line-height: 1.5; color: var(--text-secondary);">Pérdida de recuerdos correspondientes a acontecimientos anteriores al inicio de la lesión o enfermedad.</p>
          </div>
          <div class="orientation-dim-item">
            <h6 style="margin: 0 0 0.3rem 0; font-size: 0.9rem; font-weight: 700; color: #b91c1c;">Amnesia lacunar</h6>
            <p style="font-size: 0.82rem; margin: 0; line-height: 1.5; color: var(--text-secondary);">Pérdida de recuerdos limitada a un periodo concreto.</p>
          </div>
          <div class="orientation-dim-item">
            <h6 style="margin: 0 0 0.3rem 0; font-size: 0.9rem; font-weight: 700; color: #b91c1c;">Amnesia global o retroanterógrada</h6>
            <p style="font-size: 0.82rem; margin: 0; line-height: 1.5; color: var(--text-secondary);">Compromiso simultáneo de la memoria anterógrada y retrógrada.</p>
          </div>
          <div class="orientation-dim-item">
            <h6 style="margin: 0 0 0.3rem 0; font-size: 0.9rem; font-weight: 700; color: #b91c1c;">Amnesia de conservación</h6>
            <p style="font-size: 0.82rem; margin: 0; line-height: 1.5; color: var(--text-secondary);">Dificultad para mantener a lo largo del tiempo información que había sido registrada previamente.</p>
          </div>
          <div class="orientation-dim-item">
            <h6 style="margin: 0 0 0.3rem 0; font-size: 0.9rem; font-weight: 700; color: #b91c1c;">Amnesia disociativa</h6>
            <p style="font-size: 0.82rem; margin: 0; line-height: 1.5; color: var(--text-secondary);">Incapacidad para recordar información autobiográfica relevante, asociada a factores psicológicos en determinados cuadros clínicos.</p>
          </div>
        </div>

        <p class="orientation-small-note" style="margin-top: 0.85rem;">
          Capponi diferencia la amnesia de fijación, la de conservación y las alteraciones de evocación, y explica que pueden comprometer distintas fases del proceso mnésico <span class="citation-tag">(Psicopatología y semiología psiquiátrica, pp. 147 y siguientes)</span>. APIR también describe el síndrome amnésico y sus características clínicas <span class="citation-tag">(Manual de psicopatología APIR, p. 38)</span>.
        </p>
        <div style="margin-top: 0.5rem; display: flex; gap: 0.6rem; flex-wrap: wrap;">
          <button type="button" class="btn-book-citation-jump" data-book-id="capponi-psicopatologia" data-page="148">
            📖 Consultar en Capponi (Pág. 148) →
          </button>
          <button type="button" class="btn-book-citation-jump" data-book-id="apir-psicopatologia" data-page="39">
            📖 Consultar en APIR: Psicopatología de la Memoria (Pág. 39) →
          </button>
        </div>

        <!-- B. Cualitativas (Paramnesias) -->
        <h4 style="font-size: 0.96rem; font-weight: 700; color: var(--text-primary); margin: 1.45rem 0 0.5rem 0;">B. Alteraciones cualitativas: paramnesias</h4>
        <p class="orientation-p">
          Las paramnesias son alteraciones del recuerdo o del reconocimiento en las que la experiencia recordada no coincide adecuadamente con la realidad.
        </p>
        <div class="orientation-table-wrap">
          <table class="orientation-table">
            <thead>
              <tr>
                <th style="width: 28%;">Alteración</th>
                <th>Definición</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong class="table-type-tag">Déjà vu</strong></td>
                <td>Sensación de haber vivido anteriormente una situación nueva.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Jamais vu</strong></td>
                <td>Sensación de no reconocer o de no haber visto algo que en realidad resulta familiar.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Falso reconocimiento</strong></td>
                <td>Identificación errónea de una persona, objeto o situación como conocido.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Confabulación</strong></td>
                <td>Producción de recuerdos inexactos que la persona puede experimentar como verdaderos.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Criptomnesia</strong></td>
                <td>Un recuerdo previo se experimenta como si fuera una idea o experiencia nueva, sin reconocer su origen anterior.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Paramnesia reduplicativa</strong></td>
                <td>Creencia o vivencia de duplicación de lugares, situaciones o acontecimientos.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Ecmnesia</strong></td>
                <td>Reviviscencia intensa de una época pasada, como si se estuviera viviendo nuevamente.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Ilusión de la memoria</strong></td>
                <td>Recuerdo de un hecho real reconstruido con elementos erróneos o distorsionados.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Alucinación de la memoria</strong></td>
                <td>Término clásico para una aparente evocación de un recuerdo que no corresponde a una experiencia realmente registrada.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="orientation-small-note" style="margin-top: 0.65rem;">
          Capponi señala que los trastornos de reconocimiento y ubicación temporal están especialmente relacionados con las alteraciones cualitativas de la memoria <span class="citation-tag">(Psicopatología y semiología psiquiátrica, p. 147)</span>.
        </p>

        <!-- C. Síndromes -->
        <h4 style="font-size: 0.96rem; font-weight: 700; color: var(--text-primary); margin: 1.45rem 0 0.5rem 0;">C. Síndromes asociados a alteraciones de la memoria</h4>
        <div class="orientation-subcard" style="margin: 0.4rem 0 0 0;">
          <ul class="orientation-bullet-list">
            <li><strong>Enfermedad de Alzheimer:</strong> deterioro progresivo de la memoria y otras funciones cognitivas.</li>
            <li><strong>Delirium:</strong> alteración aguda de la atención y la conciencia que puede acompañarse de dificultades de memoria.</li>
            <li><strong>Trastorno neurocognitivo vascular:</strong> deterioro cognitivo asociado a enfermedad cerebrovascular.</li>
            <li><strong>Traumatismo craneoencefálico:</strong> puede provocar alteraciones de fijación o pérdida de recuerdos.</li>
            <li><strong>Síndrome de Korsakoff:</strong> síndrome amnésico de origen orgánico, frecuentemente relacionado con deficiencia de tiamina.</li>
            <li><strong>Amnesia disociativa:</strong> alteración del recuerdo autobiográfico asociada a factores psicológicos.</li>
          </ul>
          <p class="orientation-small-note" style="margin-top: 0.65rem;">
            APIR desarrolla el síndrome amnésico y el síndrome de Korsakoff, incluyendo sus características y posibles causas <span class="citation-tag">(Manual de psicopatología APIR, p. 38)</span>.
          </p>
        </div>
      </section>


      <!-- Sección Psicométrica & Neuroevolutiva (Anastasi & Urbina & Nelson Ortiz) -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">PSICOMETRÍA & NEURODESARROLLO</div>
        <h3 class="orientation-sec-title">Fundamentos Psicométricos y Neuroevolutivos de la Memoria</h3>
        <p class="orientation-lead-p">
          La evaluación rigurosa de la memoria exige trascender la simple indagación clínica subjetiva incorporando los estándares psicométricos de confiabilidad, baremación e intervalos de confianza, así como los hitos del neurodesarrollo evolutivo infantil.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">🔬 Medición Psicométrica y Error Estándar (Anne Anastasi & Susana Urbina)</h4>
          <p class="orientation-p">
            Según Anastasi & Urbina <span class="citation-tag">(Tests Psicológicos, 7.ª Ed., Cap. 4, Págs. 84-112 y Cap. 9, Págs. 206-250)</span>, el rendimiento mnésico no debe diagnosticarse como patológico a partir de una puntuación aislada:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Baterías Estandarizadas (WMS / WAIS):</strong> El Índice de Memoria de Trabajo (IMT) y las escalas Wechsler evalúan retención inmediata, aprendizaje auditivo-verbal y memoria de trabajo con baremos normalizados de media 100 y desviación típica 15.</li>
            <li><strong>Error Estándar de Medición (EEM):</strong> Todo puntaje directo está sujeto a error de muestreo. Mediante la fórmula <em>EEM = s · √(1 - r<sub>xx</sub>)</em>, se calculan intervalos de confianza al 95% (puntaje ± 1.96 · EEM), previniendo falsos diagnósticos de amnesia en pacientes que solo presentan fatiga o ansiedad situacional.</li>
            <li><strong>Curva de Aprendizaje y Retención Diferida (RAVLT):</strong> Permite disociar el déficit de codificación/adquisición (hipocampal) del déficit de recuperación/búsqueda estratégica (frontal).</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="210" title="Consultar evaluación de la memoria y escalas Wechsler en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Evaluación Estandarizada de la Memoria y CI (Pág. 210) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Neurodesarrollo y Adquisición Mnésica en la Primera Infancia (Nelson Ortiz - EAD-1)</h4>
          <p class="orientation-p">
            En la Escala Abreviada de Desarrollo EAD-1 <span class="citation-tag">(Nelson Ortiz Pinilla, Área C: Audición y Lenguaje, Págs. 32-37)</span>, la capacidad mnésica infantil madura secuencialmente:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Permanencia del Objeto y Memoria Sensoriomotriz (9 a 12 meses):</strong> Capacidad de buscar activamente un objeto oculto, demostrando la conservación del registro mental sin soporte perceptivo directo.</li>
            <li><strong>Memoria Operativa y Evocación de Órdenes (24 a 36 meses):</strong> Capacidad para retener y ejecutar comandos simples de dos pasos consecutivos («toma la pelota y dásela a mamá»).</li>
            <li><strong>Memoria Narrativa y Definición Conceptual (48 a 60 meses):</strong> Evocación diferida de relatos breves y memoria semántica de categorías funcionales. Caer por debajo del percentil 10 (Zona de Alerta del EAD-1) enciende sospecha de rezago global del desarrollo.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="34" title="Consultar Área C (Audición y Lenguaje) de la EAD-1 de Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Hitos de Memoria y Lenguaje EAD-1 (Pág. 34) →
            </button>
          </div>
        </div>
      </section>

      <!-- Botón inferior para evaluación -->
      <div class="orientation-bottom-cta">
        <button type="button" class="btn-orientation-cta" id="btn-goto-memory-eval">
          <span class="cta-icon">📝</span>
          <div class="cta-texts">
            <strong class="cta-title">Evaluación para trastorno de memoria</strong>
            <span class="cta-sub">Abrir protocolo estructurado de exploración práctica (6 pruebas breves), entrevista y pauta de registro</span>
          </div>
          <span class="cta-arrow">→</span>
        </button>
      </div>
    </div>
  `;
}

function getMemoryEvaluationDocHtml() {
  return `
    <div class="orientation-doc-container">
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">📝 PROTOCOLO DE EXAMEN CLÍNICO</span>
          <span class="modal-area-pill">🔬 ÁREA: EVALUACIÓN CLÍNICA</span>
          <span class="modal-area-pill">🩺 ÁREA: EXAMEN MENTAL</span>
          <span class="modal-area-pill">🧠 ÁREA: PROCESOS PSICOLÓGICOS</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; margin-top: 0.4rem;">
          <div>
            <h2 class="orientation-main-title">Evaluación para trastorno de memoria</h2>
            <p class="orientation-authors-meta">Exploración Clínica Directa • Pruebas Breves & Registro Semiográfico</p>
          </div>
          <button type="button" class="btn-back-to-def" id="btn-back-memory-def">
            ← Ver Definición y Psicopatología
          </button>
        </div>
      </div>

      <!-- 5. Forma de evaluar la memoria -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 5</div>
        <h3 class="orientation-sec-title">5. Forma de evaluar la memoria</h3>
        <p class="orientation-lead-p">
          La evaluación se realiza mediante <strong>entrevista clínica y tareas breves</strong> que permiten examinar diferentes fases y tipos de memoria. No basta con preguntar si la persona tiene olvidos: hay que determinar qué información no recuerda, desde cuándo ocurre y en qué condiciones.
        </p>
        <p class="orientation-p">
          Capponi describe procedimientos específicos para explorar la memoria inmediata y reciente, entre ellos la retención de dígitos y el recuerdo de palabras tras un intervalo <span class="citation-tag">(Psicopatología y semiología psiquiátrica, p. 146)</span>.
        </p>
        <div style="margin-bottom: 1.15rem;">
          <button type="button" class="btn-book-citation-jump" data-book-id="capponi-psicopatologia" data-page="148">
            📖 Consultar procedimientos de exploración en Capponi (Pág. 148) →
          </button>
        </div>

        <div class="orientation-eval-step-header">
          <span class="step-badge">Parte A</span>
          <h4 class="step-title">Exploración práctica (6 Pruebas Breves)</h4>
        </div>

        <div class="eval-dimensions-grid">
          <!-- 1. Inmediata -->
          <div class="eval-card eval-temporal">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">⚡</div>
              <div>
                <h5 class="eval-card-name">1. Memoria inmediata</h5>
                <span class="eval-card-sub">Registro & Retención a corto plazo</span>
              </div>
            </div>
            <div class="eval-card-body">
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Qué evalúa:</span>
                <span>Registro y retención durante unos segundos, muy relacionados con la atención.</span>
              </div>
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Cómo evaluarla:</span>
                <span>Pedir que repita una serie de números o palabras inmediatamente después de escucharlos.</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">💬</span>
                <span class="q-text">Ejemplo: «Repita estos números: 4, 8, 2, 7».</span>
              </div>
            </div>
          </div>

          <!-- 2. Reciente -->
          <div class="eval-card eval-personal">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">⏱️</div>
              <div>
                <h5 class="eval-card-name">2. Memoria reciente</h5>
                <span class="eval-card-sub">Retención diferida (3 minutos)</span>
              </div>
            </div>
            <div class="eval-card-body">
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Qué evalúa:</span>
                <span>Capacidad para retener información durante unos minutos.</span>
              </div>
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Cómo evaluarla:</span>
                <span>Presentar tres o cuatro palabras no relacionadas y solicitar que las recuerde después de aproximadamente tres minutos. También puede preguntarse por temas tratados recientemente en la entrevista.</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">💬</span>
                <span class="q-text">Ejemplo: «Recuerde estas palabras: árbol, moneda, ventana. Se las preguntaré dentro de unos minutos».</span>
              </div>
            </div>
          </div>

          <!-- 3. Remota -->
          <div class="eval-card eval-spatial">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">🏛️</div>
              <div>
                <h5 class="eval-card-name">3. Memoria remota</h5>
                <span class="eval-card-sub">Largo plazo & Conocimientos pasados</span>
              </div>
            </div>
            <div class="eval-card-body">
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Qué evalúa:</span>
                <span>Recuperación de acontecimientos y conocimientos adquiridos hace tiempo.</span>
              </div>
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Cómo evaluarla:</span>
                <span>Preguntar por hechos biográficos o acontecimientos pasados que puedan verificarse cuando sea necesario.</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">💬</span>
                <span class="q-text">Ejemplos: «¿En qué colegio estudió?» o «¿En qué ciudad vivía durante su infancia?».</span>
              </div>
            </div>
          </div>

          <!-- 4. Reconocimiento -->
          <div class="eval-card eval-situational">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">🔍</div>
              <div>
                <h5 class="eval-card-name">4. Memoria de reconocimiento</h5>
                <span class="eval-card-sub">Identificación de familiaridad</span>
              </div>
            </div>
            <div class="eval-card-body">
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Qué evalúa:</span>
                <span>Capacidad para identificar estímulos o personas como previamente conocidos.</span>
              </div>
              <div class="dim-eval-box">
                <span class="dim-eval-label">Cómo evaluarla:</span>
                <span>Presentar opciones o estímulos y comprobar si reconoce los que ya había visto o escuchado.</span>
              </div>
            </div>
          </div>

          <!-- 5. Episódica y autobiográfica -->
          <div class="eval-card eval-personal">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">📖</div>
              <div>
                <h5 class="eval-card-name">5. Memoria episódica y autobiográfica</h5>
                <span class="eval-card-sub">Vivencias personales contextualizadas</span>
              </div>
            </div>
            <div class="eval-card-body">
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Qué evalúa:</span>
                <span>Recuerdo de experiencias personales, incluidos su contenido y contexto temporal.</span>
              </div>
              <div class="dim-eval-box">
                <span class="dim-eval-label">Cómo evaluarla:</span>
                <span>Solicitar la descripción de acontecimientos recientes o pasados y observar la coherencia de los detalles, sin asumir que una imprecisión aislada constituye una alteración patológica.</span>
              </div>
            </div>
          </div>

          <!-- 6. Procedimental -->
          <div class="eval-card eval-temporal">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">⚙️</div>
              <div>
                <h5 class="eval-card-name">6. Memoria procedimental</h5>
                <span class="eval-card-sub">Habilidades motoras y automatismos</span>
              </div>
            </div>
            <div class="eval-card-body">
              <div class="dim-eval-box" style="margin-bottom: 0.4rem;">
                <span class="dim-eval-label">Qué evalúa:</span>
                <span>Conservación de habilidades aprendidas.</span>
              </div>
              <div class="dim-eval-box">
                <span class="dim-eval-label">Cómo evaluarla:</span>
                <span>Observar la ejecución de una tarea previamente aprendida, cuando resulte pertinente.</span>
              </div>
            </div>
          </div>
        </div>

        <!-- B. Preguntas para la entrevista clínica -->
        <div class="orientation-eval-step-header" style="margin-top: 1.5rem;">
          <span class="step-badge">Parte B</span>
          <h4 class="step-title">Preguntas para la entrevista clínica</h4>
        </div>
        <div class="orientation-subcard" style="margin-top: 0.5rem;">
          <div class="eval-card-body">
            <div class="eval-question-bubble">
              <span class="q-bullet">🔹</span>
              <span class="q-text">¿Ha notado que olvida información que antes recordaba con facilidad?</span>
            </div>
            <div class="eval-question-bubble">
              <span class="q-bullet">🔹</span>
              <span class="q-text">¿Recuerda lo que ocurrió hace unos minutos o durante los últimos días?</span>
            </div>
            <div class="eval-question-bubble">
              <span class="q-bullet">🔹</span>
              <span class="q-text">¿Le cuesta aprender información nueva?</span>
            </div>
            <div class="eval-question-bubble">
              <span class="q-bullet">🔹</span>
              <span class="q-text">¿Recuerda acontecimientos importantes de su vida?</span>
            </div>
            <div class="eval-question-bubble">
              <span class="q-bullet">🔹</span>
              <span class="q-text">¿Reconoce a personas, lugares u objetos familiares?</span>
            </div>
            <div class="eval-question-bubble">
              <span class="q-bullet">🔹</span>
              <span class="q-text">¿Ha tenido periodos de los que no recuerda nada?</span>
            </div>
            <div class="eval-question-bubble">
              <span class="q-bullet">🔹</span>
              <span class="q-text">¿Ha experimentado recuerdos que parecen reales, pero que otras personas le dicen que no ocurrieron?</span>
            </div>
          </div>
          <p class="orientation-small-note" style="margin-top: 0.75rem;">
            Las respuestas deben interpretarse junto con la atención, el estado de conciencia, el estado emocional, el nivel educativo, el contexto clínico y el funcionamiento cotidiano.
          </p>
        </div>

        <!-- C. ¿Cómo registrar los resultados? -->
        <div class="orientation-eval-step-header" style="margin-top: 1.5rem;">
          <span class="step-badge">Parte C</span>
          <h4 class="step-title">¿Cómo registrar los resultados? (Guía de Organización Clínica)</h4>
        </div>
        <div class="orientation-table-wrap" style="margin-top: 0.5rem;">
          <table class="orientation-table">
            <thead>
              <tr>
                <th style="width: 25%;">Área evaluada</th>
                <th>Qué registrar</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong class="table-type-tag">Inmediata</strong></td>
                <td>Si repite correctamente la información y cuántos elementos retiene.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Reciente</strong></td>
                <td>Si recuerda las palabras o acontecimientos tras el intervalo establecido.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Remota</strong></td>
                <td>Si evoca acontecimientos pasados con coherencia.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Reconocimiento</strong></td>
                <td>Si identifica correctamente estímulos previamente presentados.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Autobiográfica</strong></td>
                <td>Si recuerda experiencias personales y las sitúa en su contexto.</td>
              </tr>
              <tr>
                <td><strong class="table-type-tag">Cualitativa</strong></td>
                <td>Si aparecen falsos reconocimientos, distorsiones o vivencias anómalas del recuerdo.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="orientation-clinical-note" style="margin-top: 1rem;">
          📋 <strong>Alcance Metodológico:</strong>
          Esta tabla es una guía de organización clínica, no una escala diagnóstica validada. Si se requiere una valoración formal, deben utilizarse instrumentos neuropsicológicos apropiados y considerar la evaluación profesional.
        </div>
      </section>


      <!-- Sección Psicométrica & Neuroevolutiva (Anastasi & Urbina & Nelson Ortiz) -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">PSICOMETRÍA, BAREMOS & FARMACOTERAPIA</div>
        <h3 class="orientation-sec-title">Baremos Psicométricos, Error Estándar (EEM) y Protocolo Terapéutico</h3>
        <p class="orientation-lead-p">
          Para garantizar una práctica clínica basada en evidencia, los resultados de la exploración mnésica deben contextualizarse con los baremos normativos estandarizados descritos por Anastasi & Urbina y los hitos del desarrollo de Nelson Ortiz.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">📊 Rúbrica Psicométrica e Intervalos de Confianza (Anastasi & Urbina)</h4>
          <p class="orientation-p">
            Según Anastasi & Urbina <span class="citation-tag">(Tests Psicológicos, Págs. 84-112)</span>, la confiabilidad de las pruebas de memoria verbal inmediata (Dígitos) oscila entre <em>r = 0.82 y 0.90</em>:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Span de Dígitos Directos:</strong> Adultos jóvenes y medios: 6-7 dígitos (P50); Span ≤ 4 dígitos se sitúa bajo el percentil 5 (Pérdida del volumen atencional-mnésico inmediato).</li>
            <li><strong>Span Inverso (Memoria de Trabajo):</strong> Media esperable: 4-5 dígitos. Span ≤ 2 indica compromiso severo de la memoria operativa frontal.</li>
            <li><strong>Cálculo del EEM e Intervalo al 95%:</strong> Para una desviación típica <em>s = 15</em> y confiabilidad <em>r = 0.88</em>, el <em>EEM = 15 · √(1 - 0.88) = 5.2</em> puntos. El intervalo de confianza al 95% es de ± 10 puntos (± 1.96 · EEM). Esto impide rotular apresuradamente una disfunción como demencia irreversible.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="88" title="Consultar confiabilidad y cálculo del Error Estándar en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Confiabilidad y Error Estándar EEM (Pág. 88) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Tamizaje de Memoria y Lenguaje en la Infancia (Nelson Ortiz - EAD-1)</h4>
          <p class="orientation-p">
            En la Escala Abreviada de Desarrollo EAD-1 <span class="citation-tag">(Nelson Ortiz Pinilla, Págs. 32-37 y Baremos Págs. 48-62)</span>:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>De 12 a 24 meses:</strong> Identificación de objetos familiares nombrados y memoria de localización en el entorno inmediato.</li>
            <li><strong>De 24 a 36 meses:</strong> Repetición de dos números o palabras sin relación y cumplimiento de órdenes dobles.</li>
            <li><strong>De 36 a 60 meses:</strong> Memorización y evocación de canciones breves, repetición de frases de 6 a 8 sílabas y relato de sucesos del día previo.</li>
            <li><strong>Criterio de Alerta:</strong> Un puntaje T < 35 o percentil < 10 en el Área C exige descartar hipoacusia neurosensorial y remitir a estimulación temprana.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="35" title="Consultar Área C (Audición y Lenguaje) en Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Protocolo de Lenguaje y Memoria EAD-1 (Pág. 35) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">💊 Tratamientos Posibles y Manejo Terapéutico</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Deterioro Cognitivo Leve y Alzheimer:</strong> Inhibidores de la acetilcolinesterasa (Donepezilo 5-10 mg/día, Rivastigmina 4.6-9.5 mg/24h) y antagonistas NMDA (Memantina 10-20 mg/día en estadios moderados-avanzados).</li>
            <li><strong>Síndrome Amnésico de Korsakoff / Wernicke:</strong> Tiamina intravenosa urgente (500 mg c/8h por 3 días antes de cualquier perfusión de glucosa) para frenar la destrucción neuronal de los cuerpos mamilares.</li>
            <li><strong>Intervención Neuropsicológica:</strong> Cuadernos de memoria, adaptación de rutinas, terapia de estimulación cognitiva en grupo y entrenamiento en ayudas externas (alarmas, listas de verificación).</li>
          </ul>
        </div>
      </section>

      <!-- Botón inferior para regresar a definición -->
      <div class="orientation-bottom-cta">
        <button type="button" class="btn-orientation-cta secondary" id="btn-bottom-back-memory-def">
          <span class="cta-icon">🧠</span>
          <div class="cta-texts">
            <strong class="cta-title">Volver a La memoria (Definición & Semiología)</strong>
            <span class="cta-sub">Consultar las fases del proceso mnésico, amnesias cuantitativas y paramnesias cualitativas</span>
          </div>
          <span class="cta-arrow">←</span>
        </button>
      </div>
    </div>
  `;
}

function getOrientationDocHtml() {
  return `
    <div class="orientation-doc-container">
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">🧭 DEFINICIÓN SEMIOLÓGICA & TRASTORNO</span>
          <span class="modal-area-pill">🧬 ÁREA: PSICOPATOLOGÍA</span>
          <span class="modal-area-pill">🩺 ÁREA: SEMIOLOGÍA</span>
          <span class="modal-area-pill">📋 ÁREA: EXAMEN MENTAL</span>
        </div>
        <h2 class="orientation-main-title">La orientación</h2>
        <p class="orientation-authors-meta">Semiología Psiquiátrica (Ricardo Capponi) & Manual de Psicopatología APIR</p>
      </div>

      <!-- 1. Definición y conceptos básicos -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 1</div>
        <h3 class="orientation-sec-title">1. Definición y conceptos básicos</h3>
        <p class="orientation-p">
          La orientación es una función cognitiva que permite a la persona reconocerse a sí misma y situarse correctamente en el tiempo, el espacio y la situación que está viviendo. Forma parte del examen del estado mental y depende de la integración de la conciencia, la atención, la memoria y otras funciones cognitivas.
        </p>
        <p class="orientation-p">
          Desde la perspectiva de la semiología psiquiátrica, la orientación permite relacionar las experiencias presentes con las vivencias pasadas y reconocer la propia continuidad personal. <span class="citation-tag">(Capponi, s. f., pp. 152–153)</span>.
        </p>

        <div class="orientation-subcard">
          <h4 class="orientation-subcard-title">Conceptos fundamentales</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Orientación conservada:</strong> la persona identifica correctamente quién es, dónde está, en qué momento se encuentra y qué sucede.</li>
            <li><strong>Desorientación:</strong> pérdida total o parcial de la capacidad para ubicarse correctamente en el tiempo, el espacio o respecto de sí misma.</li>
            <li><strong>Desorientación parcial:</strong> la persona conserva algunas referencias, pero su ubicación temporal o espacial es insegura, incompleta o inconstante.</li>
            <li><strong>Alteración de la orientación:</strong> puede presentarse en trastornos de conciencia, alteraciones de la memoria y otras condiciones neurológicas o psiquiátricas.</li>
          </ul>
        </div>

        <div class="orientation-clinical-alert">
          <strong>⚠️ Criterio de Interpretación Clínica:</strong>
          La desorientación no constituye por sí sola un diagnóstico; debe interpretarse dentro del estado clínico general del paciente. <span class="citation-tag">(Academia APIR, s. f., p. 27; Capponi, s. f., pp. 152–153)</span>.
        </div>
      </section>

      <!-- 2. Dimensiones o tipos de orientación -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 2</div>
        <h3 class="orientation-sec-title">2. Dimensiones o tipos de orientación</h3>
        <p class="orientation-p">
          Se distinguen cuatro dimensiones principales para la evaluación clínica.
        </p>

        <div class="orientation-dimensions-grid">
          <!-- 1. Orientación temporal -->
          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">📅</span>
              <div>
                <h4 class="dim-name">1. Orientación temporal</h4>
                <span class="dim-badge">Alopsíquica</span>
              </div>
            </div>
            <p class="dim-desc">Capacidad para reconocer el momento en que se encuentra la persona.</p>
            <div class="dim-eval-box">
              <span class="dim-eval-label">Se evalúa:</span>
              <span>Día, fecha, mes, año, estación y momento aproximado del día.</span>
            </div>
            <div class="dim-alter-box">
              <span class="dim-alter-label">Alteración:</span>
              <span>El paciente no identifica correctamente la fecha o el momento temporal.</span>
            </div>
          </div>

          <!-- 2. Orientación espacial -->
          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">📍</span>
              <div>
                <h4 class="dim-name">2. Orientación espacial</h4>
                <span class="dim-badge">Alopsíquica</span>
              </div>
            </div>
            <p class="dim-desc">Capacidad para reconocer la ubicación física y la posición propia dentro del entorno.</p>
            <div class="dim-eval-box">
              <span class="dim-eval-label">Se evalúa:</span>
              <span>País, ciudad, institución, habitación y lugar concreto.</span>
            </div>
            <div class="dim-alter-box">
              <span class="dim-alter-label">Alteración:</span>
              <span>El paciente desconoce dónde está o confunde el lugar en el que se encuentra.</span>
            </div>
          </div>

          <!-- 3. Orientación autopsíquica o personal -->
          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">👤</span>
              <div>
                <h4 class="dim-name">3. Orientación autopsíquica o personal</h4>
                <span class="dim-badge">Autopsíquica</span>
              </div>
            </div>
            <p class="dim-desc">Capacidad para reconocerse a sí mismo y conservar referencias de la propia identidad.</p>
            <div class="dim-eval-box">
              <span class="dim-eval-label">Se evalúa:</span>
              <span>Nombre, edad, historia personal y rol familiar o social.</span>
            </div>
            <div class="dim-alter-box">
              <span class="dim-alter-label">Alteración:</span>
              <span>La persona no logra identificar quién es o presenta una alteración importante del reconocimiento de su identidad.</span>
            </div>
          </div>

          <!-- 4. Orientación situacional -->
          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">🎯</span>
              <div>
                <h4 class="dim-name">4. Orientación situacional</h4>
                <span class="dim-badge">Alopsíquica / Contextual</span>
              </div>
            </div>
            <p class="dim-desc">Capacidad para comprender las circunstancias actuales y el motivo por el que se encuentra en un lugar determinado.</p>
            <div class="dim-eval-box">
              <span class="dim-eval-label">Se evalúa:</span>
              <span>Qué está sucediendo, dónde está siendo atendido y por qué acudió o fue ingresado.</span>
            </div>
            <div class="dim-alter-box">
              <span class="dim-alter-label">Alteración:</span>
              <span>La persona no comprende adecuadamente su situación inmediata.</span>
            </div>
          </div>
        </div>

        <div class="orientation-clinical-note">
          💡 <strong>Distinción Semiológica Fundamental:</strong>
          Las orientaciones temporal y espacial se consideran <em>alopsíquicas</em>, porque se refieren a la ubicación respecto del entorno; la <em>autopsíquica</em> se refiere a la propia persona. Esta distinción está descrita por Capponi <span class="citation-tag">(s. f., p. 152)</span>.
        </div>
      </section>

      <!-- 3. Psicopatología de la orientación: principales alteraciones -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 3</div>
        <h3 class="orientation-sec-title">3. Psicopatología de la orientación: principales alteraciones</h3>

        <!-- 3.1 Desorientación orgánica -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.1</span>
            <h4 class="alteration-title">Desorientación orgánica</h4>
          </div>
          <p class="orientation-p">
            Es una alteración vinculada a una condición orgánica. En la clasificación presentada por el Manual de Psicopatología APIR, puede manifestarse como una desorientación extensa en tiempo y espacio, acompañada de amnesia y, en los cuadros graves, de alteración de la orientación personal.
          </p>
          <div class="alteration-example-box">
            <strong>Ejemplo clínico:</strong> Una persona con un síndrome confusional no identifica el hospital ni el día en que se encuentra.
          </div>
          <p class="orientation-small-note">
            Posibles contextos clínicos incluyen delirium, enfermedades neurocognitivas, intoxicaciones y lesiones cerebrales. La causa debe establecerse mediante la evaluación clínica, no solo por las respuestas de orientación. <span class="citation-tag">(Academia APIR, s. f., p. 27)</span>.
          </p>
        </div>

        <!-- 3.2 Desorientación amnésica -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.2</span>
            <h4 class="alteration-title">Desorientación amnésica</h4>
          </div>
          <p class="orientation-p">
            Se relaciona con una alteración de la memoria que dificulta registrar o retener información nueva. La persona puede conservar recuerdos antiguos, pero olvidar repetidamente información reciente.
          </p>
          <div class="alteration-example-box">
            <strong>Ejemplo clínico:</strong> El paciente pregunta varias veces dónde está porque no retiene la respuesta que acaba de recibir.
          </div>
          <div class="orientation-diff-note">
            <strong>Diferenciación semiológica:</strong> Es importante distinguirla de una desorientación global: el problema predominante puede ser la incapacidad para fijar información nueva.
          </div>
        </div>

        <!-- 3.3 Doble orientación -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.3</span>
            <h4 class="alteration-title">Doble orientación</h4>
            <span class="alteration-alias">Orientación errónea delirante / Doble contabilidad</span>
          </div>
          <p class="orientation-p">
            La persona puede reconocer las coordenadas reales y, al mismo tiempo, incorporar elementos irreales o delirantes a su interpretación de la situación.
          </p>
          <div class="alteration-example-box">
            <strong>Ejemplo clínico:</strong> Sabe que está en un hospital, pero afirma que ese hospital también es una nave espacial.
          </div>
          <p class="orientation-small-note">
            La característica distintiva es la coexistencia de referencias reales y anormales. <span class="citation-tag">(Academia APIR, s. f., p. 27)</span>.
          </p>
        </div>

        <!-- 3.4 Falsa orientación u orientación confabulada -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.4</span>
            <h4 class="alteration-title">Falsa orientación u orientación confabulada</h4>
          </div>
          <p class="orientation-p">
            La persona proporciona respuestas sobre su ubicación, tiempo o identidad que considera válidas, pero que no corresponden a las circunstancias reales. En la descripción de APIR, se orienta mediante referencias patológicas e ignora las referencias temporoespaciales reales.
          </p>
          <div class="alteration-example-box">
            <strong>Ejemplo clínico:</strong> Afirma estar en su casa cuando realmente está en un hospital y mantiene esa interpretación como verdadera.
          </div>
          <div class="orientation-diff-note">
            <strong>Distinción con la doble orientación:</strong> En esta última coexisten referencias reales y anormales; en la falsa orientación predominan las referencias incorrectas. <span class="citation-tag">(Academia APIR, s. f., p. 27)</span>.
          </div>
        </div>

        <!-- 3.5 Desorientación parcial -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.5</span>
            <h4 class="alteration-title">Desorientación parcial</h4>
          </div>
          <p class="orientation-p">
            La ubicación temporoespacial es insegura o inconstante. La persona puede conservar algunas referencias y fallar en otras.
          </p>
          <p class="orientation-small-note">
            Capponi describe que la orientación temporal suele estar más afectada que la espacial y que, cuando se compromete la orientación autopsíquica, habitualmente también existe afectación temporoespacial <span class="citation-tag">(Capponi, s. f., p. 153)</span>.
          </p>
        </div>

        <!-- 3.6 Desorientación temporal, espacial y autopsíquica -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.6</span>
            <h4 class="alteration-title">Desorientación temporal, espacial y autopsíquica</h4>
          </div>
          <p class="orientation-p">
            Estas alteraciones se clasifican según la dimensión principalmente afectada:
          </p>
          <div class="orientation-table-wrap">
            <table class="orientation-table">
              <thead>
                <tr>
                  <th style="width: 28%;">Tipo</th>
                  <th>Manifestación principal</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong class="table-type-tag">Temporal</strong></td>
                  <td>No identifica adecuadamente el día, la fecha, el mes o el momento del día.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Espacial</strong></td>
                  <td>No reconoce el lugar físico donde se encuentra.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Autopsíquica</strong></td>
                  <td>No reconoce adecuadamente su identidad, sus antecedentes personales o su rol social.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="orientation-small-note" style="margin-top: 0.65rem;">
            Las definiciones de estas tres formas aparecen en la sección de psicopatología de la orientación de Capponi <span class="citation-tag">(s. f., p. 153)</span>.
          </p>
        </div>

        <!-- 3.7 Poriomanía -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.7</span>
            <h4 class="alteration-title">Poriomanía</h4>
          </div>
          <p class="orientation-p">
            Se describe como una deambulación automática, sin rumbo definido y con conciencia disminuida de la conducta, seguida en ocasiones de recuerdo incompleto de lo ocurrido. En el material de estudio se relaciona especialmente con fenómenos de origen epiléptico.
          </p>
          <div class="orientation-clinical-alert">
            <strong>Nota de Valoración:</strong> Conviene considerarla una manifestación clínica que requiere valoración neurológica y contextual, no una prueba aislada de desorientación.
          </div>
        </div>
      </section>


      <!-- Sección Psicométrica & Neuroevolutiva (Anastasi & Urbina & Nelson Ortiz) -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">PSICOMETRÍA & NEURODESARROLLO</div>
        <h3 class="orientation-sec-title">Psicometría y Desarrollo Espaciotemporal (Anastasi & Urbina & Ortiz)</h3>
        <p class="orientation-lead-p">
          La orientación no es una función estática; su evaluación requiere considerar el nivel sociocultural y la maduración progresiva del esquema corporal y espacial desde la infancia.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">🔬 Medición Psicométrica en Cribados Neuropsicológicos (Anastasi & Urbina)</h4>
          <p class="orientation-p">
            Según Anastasi & Urbina <span class="citation-tag">(Tests Psicológicos, Págs. 486-515)</span>, los reactivos de orientación presentan una alta validez de contenido para discriminar delirium y demencia:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Sensibilidad Diagnóstica:</strong> La orientación temporal es la más vulnerable y la primera en alterarse ante cualquier descenso del nivel de conciencia o daño cortical temporo-parietal.</li>
            <li><strong>Control de Sesgo Sociodemográfico:</strong> En sujetos analfabetos o con menos de 4 años de escolaridad, la fecha numérica exacta o el día del mes genera falsos positivos; debe valorarse el reconocimiento de la estación, día de la semana o partes del día (mañana/tarde/noche).</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="490" title="Consultar evaluación neuropsicológica clínica en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Evaluación Neuropsicológica Clínica (Pág. 490) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Evolución de la Orientación en la Infancia (Nelson Ortiz - EAD-1)</h4>
          <p class="orientation-p">
            En la Escala Abreviada de Desarrollo EAD-1 <span class="citation-tag">(Nelson Ortiz, Áreas B y D, Págs. 26-42)</span>:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Orientación Espacial Primitiva (6 a 12 meses):</strong> Localización auditiva y visual inmediata en el plano horizontal y vertical.</li>
            <li><strong>Orientación Corporal y Somatopsíquica (24 a 36 meses):</strong> Señalamiento de partes del cuerpo en sí mismo y en una lámina o muñeco.</li>
            <li><strong>Orientación Espaciotemporal Intuitiva (48 a 60 meses):</strong> Distinción entre mañana y tarde, reconocimiento de su domicilio y orientación en espacios compartidos (casa, escuela).</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="39" title="Consultar Área D (Personal-Social) en Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Área Personal-Social y Esquema Corporal (Pág. 39) →
            </button>
          </div>
        </div>
      </section>

      <!-- Botón inferior para evaluación -->
      <div class="orientation-bottom-cta">
        <button type="button" class="btn-orientation-cta" id="btn-goto-orientation-eval">
          <span class="cta-icon">📋</span>
          <div class="cta-texts">
            <strong class="cta-title">Evaluación para trastorno de orientación</strong>
            <span class="cta-sub">Abrir protocolo estructurado de preguntas y exploración clínica de las 4 dimensiones</span>
          </div>
          <span class="cta-arrow">→</span>
        </button>
      </div>
    </div>
  `;
}

function getOrientationEvaluationDocHtml() {
  return `
    <div class="orientation-doc-container">
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">📋 PROTOCOLO DE EXAMEN CLÍNICO</span>
          <span class="modal-area-pill">🔬 ÁREA: EVALUACIÓN CLÍNICA</span>
          <span class="modal-area-pill">🩺 ÁREA: EXAMEN MENTAL</span>
          <span class="modal-area-pill">🧬 ÁREA: SEMIOLOGÍA</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; margin-top: 0.4rem;">
          <div>
            <h2 class="orientation-main-title">Evaluación para trastorno de orientación</h2>
            <p class="orientation-authors-meta">Exploración Clínica Directa del Estado Mental • 4 Dimensiones</p>
          </div>
          <button type="button" class="btn-back-to-def" id="btn-back-orientation-def">
            ← Ver Definición y Psicopatología
          </button>
        </div>
      </div>

      <!-- 4. ¿Cómo se evalúa la orientación? -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 4</div>
        <h3 class="orientation-sec-title">4. ¿Cómo se evalúa la orientación?</h3>
        <p class="orientation-lead-p">
          La orientación se explora mediante una <strong>entrevista clínica directa</strong>, observando tanto las respuestas como la coherencia de estas con la situación real.
        </p>

        <div class="orientation-eval-step-header">
          <span class="step-badge">Paso 1</span>
          <h4 class="step-title">Evaluar las cuatro dimensiones</h4>
        </div>

        <div class="eval-dimensions-grid">
          <!-- A. Orientación personal -->
          <div class="eval-card eval-personal">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">👤</div>
              <div>
                <h5 class="eval-card-name">A. Orientación personal</h5>
                <span class="eval-card-sub">Dimensión Autopsíquica</span>
              </div>
            </div>
            <div class="eval-card-body">
              <span class="eval-questions-label">Preguntas de evaluación directa:</span>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Cómo se llama?</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Cuántos años tiene?</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Puede contarme algunos datos de su historia personal?</span>
              </div>
            </div>
          </div>

          <!-- B. Orientación temporal -->
          <div class="eval-card eval-temporal">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">📅</div>
              <div>
                <h5 class="eval-card-name">B. Orientación temporal</h5>
                <span class="eval-card-sub">Dimensión Alopsíquica</span>
              </div>
            </div>
            <div class="eval-card-body">
              <span class="eval-questions-label">Preguntas de evaluación directa:</span>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Qué día es hoy?</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿En qué mes y año estamos?</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Es de mañana, tarde o noche?</span>
              </div>
            </div>
          </div>

          <!-- C. Orientación espacial -->
          <div class="eval-card eval-spatial">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">📍</div>
              <div>
                <h5 class="eval-card-name">C. Orientación espacial</h5>
                <span class="eval-card-sub">Dimensión Alopsíquica</span>
              </div>
            </div>
            <div class="eval-card-body">
              <span class="eval-questions-label">Preguntas de evaluación directa:</span>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿En qué país y ciudad estamos?</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Dónde estamos ahora?</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Qué tipo de establecimiento es este?</span>
              </div>
            </div>
          </div>

          <!-- D. Orientación situacional -->
          <div class="eval-card eval-situational">
            <div class="eval-card-header">
              <div class="eval-card-icon-wrap">🎯</div>
              <div>
                <h5 class="eval-card-name">D. Orientación situacional</h5>
                <span class="eval-card-sub">Dimensión Contextual</span>
              </div>
            </div>
            <div class="eval-card-body">
              <span class="eval-questions-label">Preguntas de evaluación directa:</span>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Por qué está aquí?</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Qué está sucediendo en este momento?</span>
              </div>
              <div class="eval-question-bubble">
                <span class="q-bullet">🔹</span>
                <span class="q-text">¿Cuál es el motivo de su consulta o ingreso?</span>
              </div>
            </div>
          </div>
        </div>

        <div class="orientation-clinical-note" style="margin-top: 1.25rem;">
          📋 <strong>Criterio Clínico Operativo:</strong>
          Describir con precisión qué dimensión está afectada, el grado de alteración y el contexto en que aparece. No establecer un diagnóstico a partir de una sola respuesta; valorar consistencia con conciencia, atención y memoria.
        </div>
      </section>


      <!-- Sección Psicométrica & Protocolo Terapéutico (Anastasi & Urbina & Nelson Ortiz) -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">PSICOMETRÍA & PROTOCOLO TERAPÉUTICO</div>
        <h3 class="orientation-sec-title">Rúbrica Psicométrica, Baremos y Protocolo Terapéutico</h3>
        <p class="orientation-lead-p">
          La desorientación aguda constituye una urgencia médica y psiquiátrica que exige una cuantificación precisa del error y un algoritmo terapéutico inmediato.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">📊 Rúbrica y Puntos de Corte Psicométricos (Anastasi & Urbina)</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Orientación Temporal (0-5 puntos):</strong> 5 pts = Normal; 4 pts = Error leve en fecha del mes (± 2 días tolerable); ≤ 3 pts = Alteración clínicamente significativa.</li>
            <li><strong>Orientación Espacial (0-5 puntos):</strong> ≤ 3 pts en lugar/ciudad = Fuerte sospecha de síndrome confusional agudo o demencia moderada.</li>
            <li><strong>Orientación Personal (Autopsíquica):</strong> La pérdida de identidad personal se observa exclusivamente en disociaciones psicógenas (fuga disociativa) o en demencias muy avanzadas (estadio GDS 7).</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="115" title="Consultar validez de criterio y baremos en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Validez de Criterio y Baremos de Corte (Pág. 115) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Parámetros Evolutivos en Infancia (Nelson Ortiz - EAD-1)</h4>
          <p class="orientation-p">
            Según Nelson Ortiz <span class="citation-tag">(EAD-1, Pág. 41)</span>, la incapacidad de un niño de 5 años para ubicarse en su vecindario o identificar si es de día o de noche indica un desarrollo en Zona de Alerta (Puntaje T < 35). Requiere despistaje de discapacidad intelectual o trastorno del espectro autista.
          </p>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="41" title="Consultar Área D y parámetros evolutivos en Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Parámetros del Desarrollo Infantil EAD-1 (Pág. 41) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">💊 Protocolo Terapéutico y Reorientación Multimodal</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Tratamiento Etiológico Subyacente:</strong> Corrección urgente de hipoxemia, infecciones urinarias/respiratorias, alteraciones hidroelectrolíticas o suspensión de fármacos con carga anticolinérgica.</li>
            <li><strong>Intervención Ambiental de Reorientación:</strong> Habitación con luz natural, reloj de pared grande visible, calendario, presencia continua de familiares conocidos y evitación de aislamiento o sobreestimulación sensorial.</li>
            <li><strong>Farmacoterapia de Apoyo en Agitación:</strong> Haloperidol 0.5-1 mg oral/IM o Quetiapina 12.5-25 mg vo a dosis bajas si existe agitación con riesgo de auto/heteroagresión.</li>
          </ul>
        </div>
      </section>

      <!-- Botón inferior para regresar a definición -->
      <div class="orientation-bottom-cta">
        <button type="button" class="btn-orientation-cta secondary" id="btn-bottom-back-def">
          <span class="cta-icon">🧭</span>
          <div class="cta-texts">
            <strong class="cta-title">Volver a La orientación (Definición & Semiología)</strong>
            <span class="cta-sub">Consultar las alteraciones nosológicas, desorientación orgánica, amnésica y delirante</span>
          </div>
          <span class="cta-arrow">←</span>
        </button>
      </div>
    </div>
  `;
}

function getConsciousnessDocHtml() {
  return `
    <div class="orientation-doc-container">
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">👁️ DEFINICIÓN SEMIOLÓGICA & TRASTORNO</span>
          <span class="modal-area-pill">🧬 ÁREA: PSICOPATOLOGÍA</span>
          <span class="modal-area-pill">🩺 ÁREA: SEMIOLOGÍA</span>
          <span class="modal-area-pill">📋 ÁREA: EXAMEN MENTAL</span>
          <span class="modal-area-pill">🧠 ÁREA: FUNCIONES COGNITIVAS</span>
        </div>
        <h2 class="orientation-main-title">La conciencia</h2>
        <p class="orientation-authors-meta">Semiología Psiquiátrica (Ricardo Capponi) & Manual de Psicopatología APIR</p>
      </div>

      <div class="orientation-subcard" style="background: rgba(59, 130, 246, 0.05); border-left: 3px solid #3b82f6;">
        <p class="orientation-p" style="margin: 0; font-size: 0.88rem; color: var(--text-primary); line-height: 1.6;">
          Esta síntesis integra los contenidos de las diapositivas <strong>CONCIENCIA y CONSCIENCIA</strong> con los apartados pertinentes del <em>Manual de Psicopatología APIR</em> y <em>Psicopatología y Semiología Psiquiátrica</em>, de Ricardo Capponi. Las diapositivas se utilizan como material de clase, pero las citas corresponden únicamente a los libros.
        </p>
      </div>

      <!-- 1. Definición de conciencia -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 1</div>
        <h3 class="orientation-sec-title">1. Definición de conciencia</h3>
        <p class="orientation-lead-p">
          La conciencia es la capacidad de reconocer y responder a estímulos internos y externos, darse cuenta de uno mismo y del medio que lo rodea, y reaccionar de manera adecuada a lo percibido.
        </p>
        <p class="orientation-p">
          Desde la psicopatología, se estudian las alteraciones del nivel de vigilia, la claridad de la experiencia consciente y el contenido de las vivencias. El Manual de Psicopatología APIR organiza estas alteraciones en trastornos deficitarios, productivos, del estrechamiento del campo de conciencia y alteraciones positivas, como la hipervigilancia.
        </p>
        <div style="margin: 0.65rem 0 1rem 0;">
          <button type="button" class="btn-book-citation-jump" data-book-id="apir-psicopatologia" data-page="22" title="Abrir Tema 3 Psicopatología de la Conciencia en APIR">
            📖 Consultar en APIR: Tema 3 Psicopatología de la Conciencia (Pág. 22) →
          </button>
        </div>

        <div class="orientation-subcard">
          <h4 class="orientation-subcard-title">Conceptos relacionados</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Vigilia:</strong> estado de estar despierto y receptivo a los estímulos.</li>
            <li><strong>Alerta:</strong> capacidad de responder a los estímulos del entorno.</li>
            <li><strong>Atención:</strong> capacidad de seleccionar información y dirigir los procesos mentales.</li>
            <li><strong>Orientación:</strong> capacidad de situarse respecto al tiempo, el espacio, la propia identidad y la situación actual.</li>
            <li><strong>Contenido de conciencia:</strong> conjunto de percepciones, pensamientos y vivencias presentes en la experiencia consciente.</li>
          </ul>
        </div>

        <p class="orientation-p" style="margin-top: 0.85rem;">
          Capponi señala que los trastornos de orientación pueden acompañar a los trastornos de conciencia, aunque también pueden relacionarse con alteraciones de memoria, atención o inteligencia.
        </p>
        <div style="margin-top: 0.5rem;">
          <button type="button" class="btn-book-citation-jump" data-book-id="capponi-psicopatologia" data-page="116" title="Abrir sección de Psicopatología de la conciencia en Capponi">
            📖 Consultar en Capponi: Psicopatología de la Conciencia (Pág. 116) →
          </button>
        </div>
      </section>

      <!-- 2. Causas de las alteraciones de conciencia -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 2</div>
        <h3 class="orientation-sec-title">2. Causas de las alteraciones de conciencia</h3>
        <p class="orientation-p">
          Las causas principales contempladas en el material de estudio son:
        </p>
        <div class="orientation-dimensions-grid">
          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">💥</span>
              <div>
                <h4 class="dim-name">1. Traumatismos</h4>
                <span class="dim-badge">Causa Física</span>
              </div>
            </div>
            <p class="dim-desc">Especialmente los traumatismos craneoencefálicos (TCE).</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">🍷</span>
              <div>
                <h4 class="dim-name">2. Intoxicaciones</h4>
                <span class="dim-badge">Causa Tóxica</span>
              </div>
            </div>
            <p class="dim-desc">Consumo de alcohol, drogas ilícitas, fármacos o medicamentos psicotrópicos.</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">🩸</span>
              <div>
                <h4 class="dim-name">3. Alteraciones metabólicas</h4>
                <span class="dim-badge">Causa Sistémica</span>
              </div>
            </div>
            <p class="dim-desc">Hipoglucemia, hiperglucemia, desequilibrios electrolíticos e insuficiencias orgánicas (hepática, renal, respiratoria).</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">🧠</span>
              <div>
                <h4 class="dim-name">4. Alteraciones neurológicas</h4>
                <span class="dim-badge">Causa Cerebral</span>
              </div>
            </div>
            <p class="dim-desc">Epilepsia, accidentes cerebrovasculares (ACV), infecciones del sistema nervioso central (meningitis, encefalitis) y tumores.</p>
          </div>
        </div>
        <div class="orientation-clinical-note" style="margin-top: 1rem;">
          💡 Estas condiciones pueden afectar el nivel de alerta, la atención, la orientación, la percepción y la capacidad de responder al entorno.
        </div>
      </section>

      <!-- 3. Tipos de alteraciones de la conciencia -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 3</div>
        <h3 class="orientation-sec-title">3. Tipos de alteraciones de la conciencia</h3>

        <!-- 3.1 Alteraciones del nivel de conciencia -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.1</span>
            <h4 class="alteration-title">Alteraciones del nivel de conciencia</h4>
          </div>
          <p class="orientation-p">
            Se caracterizan por una disminución o modificación del estado de vigilia y de la respuesta a los estímulos.
          </p>

          <div class="orientation-table-wrap">
            <table class="orientation-table">
              <thead>
                <tr>
                  <th style="width: 24%;">Tipo</th>
                  <th>Definición y características</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong class="table-type-tag">Alerta</strong></td>
                  <td>La persona está despierta, reconoce su entorno y responde adecuadamente.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Somnolencia</strong></td>
                  <td>Existe tendencia al sueño; se requieren estímulos más intensos para mantener la vigilia. Disminuyen la atención y la concentración.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Obnubilación</strong></td>
                  <td>Disminuyen la vigilancia y la atención; pueden aparecer lentitud del pensamiento, torpeza motora y confusión.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Sopor</strong></td>
                  <td>La respuesta es muy reducida y se necesita estimulación repetida y vigorosa para obtener cooperación. Puede haber desorientación y confusión.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Estupor</strong></td>
                  <td>Estado de marcada reducción de la actividad espontánea y de las respuestas. Capponi advierte que no constituye un síndrome único, pues puede aparecer en diferentes condiciones clínicas.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(239, 68, 68, 0.15); color: #b91c1c;">Coma</strong></td>
                  <td>Ausencia de vigilia y de respuesta consciente al entorno. Requiere atención médica urgente.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="orientation-subcard" style="margin-top: 1rem;">
            <h4 class="orientation-subcard-title">Secuencia orientativa de deterioro:</h4>
            <div style="display: flex; align-items: center; justify-content: center; gap: 0.5rem; flex-wrap: wrap; padding: 0.6rem 0; font-weight: 700; font-size: 0.9rem; color: var(--text-primary);">
              <span>Alerta</span> <span>→</span>
              <span>Somnolencia</span> <span>→</span>
              <span>Obnubilación</span> <span>→</span>
              <span>Estupor/sopor</span> <span>→</span>
              <span style="color: #b91c1c;">Coma</span>
            </div>
            <p class="orientation-small-note" style="margin: 0.35rem 0 0 0;">
              No todos los pacientes evolucionan siguiendo esta secuencia. Además, el estupor no debe interpretarse exclusivamente como una alteración del nivel de conciencia, ya que también puede presentarse en estados de inhibición psicomotora (Capponi).
            </p>
          </div>
        </div>

        <!-- 3.2 Hipervigilancia o hiperlucidez -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.2</span>
            <h4 class="alteration-title">Hipervigilancia o hiperlucidez</h4>
          </div>
          <p class="orientation-p">
            Consiste en un aumento del estado de alerta y de la actividad mental. Puede acompañarse de excitación, aumento de la actividad verbal o motora y dificultad para filtrar estímulos irrelevantes.
          </p>
          <div class="orientation-diff-note">
            <strong>Aclaración semiológica:</strong> El aumento de la alerta no significa necesariamente que la atención sea más eficaz: puede coexistir con distractibilidad.
          </div>
        </div>

        <!-- 3.3 Alteraciones productivas de la conciencia -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.3</span>
            <h4 class="alteration-title">Alteraciones productivas de la conciencia</h4>
          </div>
          <p class="orientation-p">
            Son modificaciones en las que aparecen experiencias perceptivas o contenidos mentales anómalos.
          </p>
          <ul class="orientation-bullet-list">
            <li>
              <strong>Estado delirioso o delirium:</strong> alteración global de la conciencia con desorganización del pensamiento, cambios perceptivos, posibles ideas delirantes, alteraciones de memoria y agitación psicomotora. El APIR describe el delirium como una desintegración importante de la conciencia.
            </li>
            <li>
              <strong>Confusión:</strong> pérdida de coherencia entre procesos psíquicos, especialmente percepción, memoria y pensamiento. Capponi recoge la descripción de Bleuler y distingue estos cuadros de otros estados en los que predominan los errores sensoriales o de reconocimiento.
            </li>
          </ul>
        </div>

        <!-- 3.4 Alteraciones del estrechamiento del campo de conciencia -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.4</span>
            <h4 class="alteration-title">Alteraciones del estrechamiento del campo de conciencia</h4>
          </div>
          <p class="orientation-p">
            Se produce una reducción del campo de experiencias conscientes, por lo que la persona puede actuar sin integrar plenamente todos los estímulos o aspectos de la situación.
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Estados crepusculares:</strong> episodios de conciencia confusa con reducción de la claridad perceptiva, limitación de las acciones voluntarias y posible amnesia posterior.</li>
            <li><strong>Disociación hipnótica:</strong> estado en el que la atención y la experiencia consciente quedan restringidas y pueden responder a la sugestión.</li>
            <li><strong>Trastorno de identidad disociativo:</strong> alteración relacionada con la discontinuidad de la identidad y de la experiencia de sí mismo; aparece en la clasificación del material de estudio.</li>
          </ul>
          <p class="orientation-small-note">
            Capponi describe el estrechamiento de conciencia como una retracción del campo consciente que puede quedar dominado por un estado afectivo y acompañarse de actos automáticos y amnesia posterior.
          </p>
        </div>

        <!-- 3.5 Alteraciones circunscritas: despersonalización y desrealización -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.5</span>
            <h4 class="alteration-title">Alteraciones circunscritas: despersonalización y desrealización</h4>
          </div>
          <div class="orientation-table-wrap">
            <table class="orientation-table">
              <thead>
                <tr>
                  <th style="width: 25%;">Alteración</th>
                  <th>Definición</th>
                  <th style="width: 28%;">Elemento afectado</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong class="table-type-tag">Despersonalización</strong></td>
                  <td>Sensación de extrañeza o separación respecto de uno mismo, del cuerpo o de la propia experiencia mental.</td>
                  <td><strong>El yo o la propia persona</strong></td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Desrealización</strong></td>
                  <td>Sensación de que el entorno parece irreal, extraño o desconocido.</td>
                  <td><strong>El mundo externo</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="orientation-clinical-alert" style="margin-top: 0.85rem;">
            <strong>Diferencia Esencial:</strong> La despersonalización afecta la vivencia de uno mismo, mientras que la desrealización afecta la vivencia del entorno. El APIR contempla ambas entre las alteraciones circunscritas de la conciencia.
          </div>
        </div>
      </section>

      <!-- 4. Síndrome confusional agudo -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 4</div>
        <h3 class="orientation-sec-title">4. Síndrome confusional agudo (SCA)</h3>
        <p class="orientation-p">
          El síndrome confusional agudo (SCA o delirium) es un cuadro caracterizado por una alteración aguda y generalmente fluctuante de la atención y la conciencia, acompañada de cambios en funciones cognitivas como la memoria, la orientación, el pensamiento, el lenguaje y la percepción.
        </p>
        <div class="orientation-subcard">
          <h4 class="orientation-subcard-title">Características principales:</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Inicio rápido:</strong> en horas o días.</li>
            <li><strong>Afectación central:</strong> alteración de la atención y de la claridad mental.</li>
            <li><strong>Desorientación:</strong> y posibles alteraciones perceptivas (alucinaciones visuales, ilusiones).</li>
            <li><strong>Fluctuaciones circadianas:</strong> a lo largo del día, con empeoramiento nocturno e intervalos de mayor lucidez.</li>
            <li><strong>Causalidad orgánica:</strong> necesidad de investigar de inmediato una causa médica, neurológica, metabólica, farmacológica o tóxica subyacente.</li>
          </ul>
        </div>
        <p class="orientation-small-note" style="margin-top: 0.65rem;">
          Capponi describe cuadros confusionales en los que la conciencia fluctúa entre grados de mayor y menor vigilia y pueden aparecer desorientación, incoherencia del pensamiento y fragmentación de la conducta.
        </p>
      </section>

      <!-- 6. Cuadros clínicos relacionados -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 6</div>
        <h3 class="orientation-sec-title">6. Cuadros clínicos relacionados</h3>
        <p class="orientation-p">
          Las diapositivas incluyen los siguientes cuadros que pueden acompañarse de pérdida de conciencia o alteraciones de la respuesta:
        </p>

        <div class="orientation-table-wrap">
          <table class="orientation-table">
            <thead>
              <tr>
                <th style="width: 25%;">Cuadro</th>
                <th>Concepto esencial</th>
                <th style="width: 35%;">Elementos que deben observarse</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Desmayo o lipotimia</strong></td>
                <td>Episodio breve de malestar, con posible pérdida parcial o total del conocimiento.</td>
                <td>Debilidad, palidez, sudoración fría y visión borrosa.</td>
              </tr>
              <tr>
                <td><strong>Síncope</strong></td>
                <td>Pérdida transitoria de conciencia por disminución global y temporal de la perfusión cerebral.</td>
                <td>Inicio, duración, recuperación y posibles causas vasovagales, ortostáticas o cardiacas.</td>
              </tr>
              <tr>
                <td><strong>Shock</strong></td>
                <td>Insuficiencia circulatoria que provoca una perfusión inadecuada de los tejidos.</td>
                <td>Estado circulatorio y signos de compromiso general.</td>
              </tr>
              <tr>
                <td><strong style="color: #b91c1c;">Coma</strong></td>
                <td>Ausencia prolongada de vigilia y de respuesta consciente.</td>
                <td>Respuesta neurológica y necesidad de soporte médico urgente.</td>
              </tr>
              <tr>
                <td><strong>Accidente cerebrovascular (ACV)</strong></td>
                <td>Evento neurológico agudo que puede afectar la fuerza, el habla, la simetría facial y, en algunos casos, la conciencia.</td>
                <td>Asimetría facial, debilidad de una extremidad y alteración del habla.</td>
              </tr>
              <tr>
                <td><strong>Convulsión</strong></td>
                <td>Contracciones musculares involuntarias que pueden acompañarse de pérdida de conciencia.</td>
                <td>Movimientos, duración, respiración y estado posterior; puede existir amnesia del episodio.</td>
              </tr>
              <tr>
                <td><strong>Agotamiento o golpe de calor</strong></td>
                <td>Alteración relacionada con la exposición al calor; el golpe de calor puede ser mortal.</td>
                <td>Temperatura, estado mental, piel y signos de deterioro.</td>
              </tr>
              <tr>
                <td><strong>Intoxicación por alcohol o drogas</strong></td>
                <td>Alteración mental o compromiso de conciencia por exposición a sustancias.</td>
                <td>Conducta, respiración, respuesta a estímulos y posibles indicios de exposición.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Signos de alarma & FAST -->
        <div class="orientation-clinical-alert" style="margin-top: 1rem; background: rgba(239, 68, 68, 0.08); border-left-color: #b91c1c;">
          <h4 style="margin: 0 0 0.4rem 0; color: #b91c1c; font-size: 0.92rem; font-weight: 800;">🚨 Signos de Alarma y Atención Urgente</h4>
          <p style="margin: 0 0 0.5rem 0; font-size: 0.86rem; line-height: 1.55; color: var(--text-primary);">
            Una persona que no recupera la conciencia, presenta dificultad respiratoria, convulsiones prolongadas, signos de ACV o sospecha de golpe de calor necesita atención urgente.
          </p>
          <div style="background: rgba(255, 255, 255, 0.85); border-radius: 10px; padding: 0.65rem 0.85rem; border: 1px solid rgba(239, 68, 68, 0.2);">
            <strong style="color: #b91c1c; font-size: 0.84rem;">Protocolo FAST ante sospecha de ACV:</strong>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 0.5rem; margin-top: 0.4rem; font-size: 0.82rem;">
              <div><strong>F (Face / Cara):</strong> revisar simetría facial</div>
              <div><strong>A (Arms / Brazos):</strong> debilidad o caída de un brazo</div>
              <div><strong>S (Speech / Habla):</strong> dificultad al pronunciar o comprender</div>
              <div><strong>T (Time / Tiempo):</strong> activar emergencias sin demora</div>
            </div>
          </div>
        </div>
      </section>


      <!-- Sección Psicométrica & Neuroevolutiva (Anastasi & Urbina & Nelson Ortiz) -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">PSICOMETRÍA & NEURODESARROLLO</div>
        <h3 class="orientation-sec-title">Medición Psicométrica de la Reactividad y Neurodesarrollo del Estado de Alerta</h3>
        <p class="orientation-lead-p">
          La semiología de la conciencia se complementa con la fiabilidad interjueces de escalas estandarizadas y el seguimiento neuroconductual de la vigilia en la primera infancia.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">🔬 Confiabilidad Inter-Evaluador y Estandarización (Anastasi & Urbina)</h4>
          <p class="orientation-p">
            Según Anastasi & Urbina <span class="citation-tag">(Tests Psicológicos, Págs. 84-112)</span>:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Consistencia Inter-Observador:</strong> En la valoración de la reactividad a estímulos, la concordancia entre diferentes examinadores alcanza un Kappa de Cohen superior a 0.88 cuando se emplean descriptores operacionales estandarizados (Glasgow, RASS, CAM).</li>
            <li><strong>Objetividad y Reducción del Error:</strong> La delimitación estricta entre respuesta refleja espinal vs. respuesta voluntaria cortical previene diagnósticos erróneos de muerte cerebral o coma profundo.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="95" title="Consultar confiabilidad interjueces en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Confiabilidad Inter-Evaluador y Escalas (Pág. 95) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Maduración de la Vigilia y Alerta en el Lactante (Nelson Ortiz - EAD-1)</h4>
          <p class="orientation-p">
            En la Escala Abreviada de Desarrollo EAD-1 <span class="citation-tag">(Nelson Ortiz, Áreas A y C, Págs. 18-37)</span>:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Reactividad Inicial (0 a 3 meses):</strong> Estados de sueño profundo, sueño activo, vigilia tranquila y alerta reactiva con sobresalto ante ruidos intensos (reflejo de Moro y parpadeo).</li>
            <li><strong>Alerta Social y Conexión (3 a 6 meses):</strong> Sostenimiento de la mirada, sonrisa social en respuesta al rostro humano e interés activo por el ambiente circundante.</li>
            <li><strong>Signos de Alarma:</strong> Letargia persistente, irritabilidad inconsolable o hipotonía generalizada exigen descartar encefalopatía hipóxico-isquémica o meningitis.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="19" title="Consultar Área A (Motricidad y Reflejos) en Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Motricidad Gruesa y Alerta Neonatal (Pág. 19) →
            </button>
          </div>
        </div>
      </section>

      <!-- Botón inferior para evaluación -->
      <div class="orientation-bottom-cta">
        <button type="button" class="btn-orientation-cta" id="btn-goto-conciencia-eval">
          <span class="cta-icon">📋</span>
          <div class="cta-texts">
            <strong class="cta-title">Evaluación para trastorno de conciencia</strong>
            <span class="cta-sub">Abrir protocolo estructurado, Escala de Glasgow (Ocular, Verbal, Motora) y exploración semiológica</span>
          </div>
          <span class="cta-arrow">→</span>
        </button>
      </div>
    </div>
  `;
}

function getConsciousnessEvaluationDocHtml() {
  return `
    <div class="orientation-doc-container">
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">📋 PROTOCOLO DE EXAMEN CLÍNICO</span>
          <span class="modal-area-pill">🔬 ÁREA: EVALUACIÓN CLÍNICA</span>
          <span class="modal-area-pill">🩺 ÁREA: EXAMEN MENTAL</span>
          <span class="modal-area-pill">🧬 ÁREA: SEMIOLOGÍA</span>
          <span class="modal-area-pill">🧠 ÁREA: PSICOPATOLOGÍA</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; margin-top: 0.4rem;">
          <div>
            <h2 class="orientation-main-title">Evaluación para trastorno de conciencia</h2>
            <p class="orientation-authors-meta">Exploración Clínica Directa del Estado Mental • Escala de Coma de Glasgow</p>
          </div>
          <button type="button" class="btn-back-to-def" id="btn-back-conciencia-def">
            ← Ver Definición y Psicopatología
          </button>
        </div>
      </div>

      <!-- 5. Forma de evaluar la conciencia -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 5</div>
        <h3 class="orientation-sec-title">5. Forma de evaluar la conciencia</h3>
        <p class="orientation-lead-p">
          La evaluación debe combinar observación clínica, exploración de la respuesta a estímulos y valoración de la orientación. Ningún signo aislado permite establecer por sí solo la causa del trastorno.
        </p>

        <!-- 5.1 Observación clínica -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">5.1</span>
            <h4 class="alteration-title">Observación clínica</h4>
          </div>
          <p class="orientation-p">
            Durante la valoración inicial se examinan cinco elementos:
          </p>
          <div class="orientation-subcard">
            <ul class="orientation-bullet-list">
              <li><strong>1. Capacidad de atención:</strong> si la persona mantiene la atención, comprende preguntas y responde de forma coherente.</li>
              <li><strong>2. Conducta motora:</strong> movimientos espontáneos, lentitud, agitación o ausencia de respuesta.</li>
              <li><strong>3. Humor y reactividad física:</strong> expresión afectiva y respuestas observables.</li>
              <li><strong>4. Cambios de hábitos personales:</strong> modificaciones recientes del comportamiento habitual.</li>
              <li><strong>5. Elementos alucinatorios o delirantes:</strong> experiencias perceptivas anómalas, ideas delirantes o conducta relacionada con ellas.</li>
            </ul>
          </div>
          <p class="orientation-small-note" style="margin-top: 0.65rem;">
            También se observa el lenguaje, la orientación, la coherencia del pensamiento y si los síntomas fluctúan con el tiempo.
          </p>
        </div>

        <!-- 5.2 Evaluación de la respuesta a estímulos -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">5.2</span>
            <h4 class="alteration-title">Evaluación de la respuesta a estímulos</h4>
          </div>
          <p class="orientation-p">
            Se observa si la persona responde espontáneamente o si necesita estímulos progresivamente más intensos.
          </p>
          <div class="orientation-table-wrap">
            <table class="orientation-table">
              <thead>
                <tr>
                  <th style="width: 28%;">Nivel orientativo</th>
                  <th>Respuesta observada</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong class="table-type-tag">Alerta</strong></td>
                  <td>Responde espontáneamente y de forma adecuada.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Somnolencia</strong></td>
                  <td>Responde a la voz, pero tiende a volver al sueño.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Obnubilación</strong></td>
                  <td>Responde con lentitud y puede mostrar confusión.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Sopor o estupor</strong></td>
                  <td>Puede requerir estímulos repetidos e intensos para obtener una respuesta.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(239, 68, 68, 0.15); color: #b91c1c;">Coma</strong></td>
                  <td>No presenta una respuesta consciente al entorno.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="orientation-clinical-note" style="margin-top: 0.85rem;">
            💡 Las diapositivas distinguen respuestas a estímulos sensoriales, táctiles y dolorosos de distinta intensidad. La exploración de estímulos dolorosos debe realizarse únicamente por personal capacitado y con criterios clínicos adecuados.
          </div>
        </div>

        <!-- 5.3 Escala de Coma de Glasgow -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">5.3</span>
            <h4 class="alteration-title">Escala de Coma de Glasgow</h4>
          </div>
          <p class="orientation-p">
            La escala de Glasgow permite valorar el nivel de respuesta neurológica mediante tres componentes:
          </p>

          <div class="orientation-subcard" style="margin-bottom: 1.25rem;">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; text-align: center;">
              <div style="padding: 0.5rem; background: rgba(184, 241, 250, 0.4); border-radius: 10px; border: 1px solid rgba(0,0,0,0.08);">
                <strong style="display: block; font-size: 0.82rem; color: #0e7490;">Apertura ocular</strong>
                <span style="font-size: 1.15rem; font-weight: 800; color: #0e7490;">1 – 4 pts</span>
              </div>
              <div style="padding: 0.5rem; background: rgba(216, 250, 118, 0.35); border-radius: 10px; border: 1px solid rgba(0,0,0,0.08);">
                <strong style="display: block; font-size: 0.82rem; color: #4d7c0f;">Respuesta verbal</strong>
                <span style="font-size: 1.15rem; font-weight: 800; color: #3f6212;">1 – 5 pts</span>
              </div>
              <div style="padding: 0.5rem; background: rgba(210, 215, 253, 0.4); border-radius: 10px; border: 1px solid rgba(0,0,0,0.08);">
                <strong style="display: block; font-size: 0.82rem; color: #4338ca;">Respuesta motora</strong>
                <span style="font-size: 1.15rem; font-weight: 800; color: #4f46e5;">1 – 6 pts</span>
              </div>
              <div style="padding: 0.5rem; background: rgba(0, 0, 0, 0.04); border-radius: 10px; border: 1px solid rgba(0,0,0,0.08);">
                <strong style="display: block; font-size: 0.82rem; color: var(--text-primary);">Puntuación total</strong>
                <span style="font-size: 1.15rem; font-weight: 900; color: var(--text-primary);">3 – 15 pts</span>
              </div>
            </div>
            <div style="margin-top: 0.75rem; font-size: 0.84rem; line-height: 1.5; color: var(--text-secondary);">
              <strong>Interpretación orientativa empleada en la valoración del traumatismo craneoencefálico:</strong><br />
              • <strong>13–15 puntos:</strong> TCE leve.<br />
              • <strong>9–12 puntos:</strong> TCE moderado.<br />
              • <strong>8 puntos o menos:</strong> TCE grave.
            </div>
          </div>

          <!-- RECREACIÓN EXACTA DE LA TABLA DE GLASGOW DE LA IMAGEN -->
          <div class="glasgow-table-container">
            <div class="glasgow-header-bar">
              ESCALA DE COMA DE GLASGOW
            </div>
            <div class="glasgow-table-responsive">
              <table class="glasgow-table">
                <thead>
                  <tr>
                    <th style="width: 28%;">Parámetros</th>
                    <th style="width: 54%;">Respuesta observada</th>
                    <th style="width: 18%;">Puntuación</th>
                  </tr>
                </thead>
                <tbody>
                  <!-- ABERTURA OCULAR (CYAN) -->
                  <tr class="glasgow-row-ocular">
                    <td rowspan="4" class="glasgow-param-cell glasgow-cell-ocular">
                      Abertura ocular
                    </td>
                    <td>Espontánea</td>
                    <td class="glasgow-score">4</td>
                  </tr>
                  <tr class="glasgow-row-ocular">
                    <td>Al estímulo verbal</td>
                    <td class="glasgow-score">3</td>
                  </tr>
                  <tr class="glasgow-row-ocular">
                    <td>Al estímulo doloroso</td>
                    <td class="glasgow-score">2</td>
                  </tr>
                  <tr class="glasgow-row-ocular">
                    <td>Ninguna</td>
                    <td class="glasgow-score">1</td>
                  </tr>

                  <!-- RESPUESTA VERBAL (LIME GREEN) -->
                  <tr class="glasgow-row-verbal">
                    <td rowspan="5" class="glasgow-param-cell glasgow-cell-verbal">
                      Respuesta verbal
                    </td>
                    <td>Orientada</td>
                    <td class="glasgow-score">5</td>
                  </tr>
                  <tr class="glasgow-row-verbal">
                    <td>Confusa</td>
                    <td class="glasgow-score">4</td>
                  </tr>
                  <tr class="glasgow-row-verbal">
                    <td>Palabras inadecuadas</td>
                    <td class="glasgow-score">3</td>
                  </tr>
                  <tr class="glasgow-row-verbal">
                    <td>Sonidos incomprensibles</td>
                    <td class="glasgow-score">2</td>
                  </tr>
                  <tr class="glasgow-row-verbal">
                    <td>Ninguna</td>
                    <td class="glasgow-score">1</td>
                  </tr>

                  <!-- RESPUESTA MOTORA (LILAC / LAVENDER) -->
                  <tr class="glasgow-row-motora">
                    <td rowspan="6" class="glasgow-param-cell glasgow-cell-motora">
                      Respuesta motora
                    </td>
                    <td>Obedece órdenes</td>
                    <td class="glasgow-score">6</td>
                  </tr>
                  <tr class="glasgow-row-motora">
                    <td>Localiza el dolor</td>
                    <td class="glasgow-score">5</td>
                  </tr>
                  <tr class="glasgow-row-motora">
                    <td>Movimiento de retirada</td>
                    <td class="glasgow-score">4</td>
                  </tr>
                  <tr class="glasgow-row-motora">
                    <td>Flexión hipertónica (decorticación)</td>
                    <td class="glasgow-score">3</td>
                  </tr>
                  <tr class="glasgow-row-motora">
                    <td>Extensión hipertónica (descerebración)</td>
                    <td class="glasgow-score">2</td>
                  </tr>
                  <tr class="glasgow-row-motora">
                    <td>Ninguna</td>
                    <td class="glasgow-score">1</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <!-- FOOTER SEVERITY CLASSIFICATION (PINK ROW) -->
            <div class="glasgow-footer-grid">
              <div class="glasgow-footer-col">
                <div class="glasgow-footer-title">Trauma leve</div>
                <div class="glasgow-footer-val">13 - 15</div>
              </div>
              <div class="glasgow-footer-col">
                <div class="glasgow-footer-title">Trauma moderado</div>
                <div class="glasgow-footer-val">9 - 12</div>
              </div>
              <div class="glasgow-footer-col">
                <div class="glasgow-footer-title">Trauma grave</div>
                <div class="glasgow-footer-val">3 - 8</div>
              </div>
            </div>
          </div>

          <p class="orientation-small-note" style="margin-top: 0.85rem;">
            La escala permite cuantificar la respuesta, pero no sustituye la evaluación médica ni determina por sí sola la causa del compromiso de conciencia.
          </p>
        </div>

        <!-- 5.4 Evaluación de la orientación -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">5.4</span>
            <h4 class="alteration-title">Evaluación de la orientación</h4>
          </div>
          <p class="orientation-p">
            Capponi distingue tres dimensiones fundamentales de la orientación:
          </p>
          <div style="margin-bottom: 0.9rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="capponi-psicopatologia" data-page="153" title="Abrir sección de Psicopatología de la orientación en Capponi">
              📖 Consultar en Capponi: Dimensiones de la Orientación (Pág. 153) →
            </button>
          </div>

          <div class="orientation-dimensions-grid">
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">📅</span>
                <div>
                  <h4 class="dim-name">Orientación temporal</h4>
                  <span class="dim-badge">Alopsíquica</span>
                </div>
              </div>
              <p class="dim-desc">Fecha, día, año y momento aproximado del día.</p>
            </div>

            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">📍</span>
                <div>
                  <h4 class="dim-name">Orientación espacial</h4>
                  <span class="dim-badge">Alopsíquica</span>
                </div>
              </div>
              <p class="dim-desc">Lugar donde se encuentra la persona (institución, ciudad, país).</p>
            </div>

            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">👤</span>
                <div>
                  <h4 class="dim-name">Orientación autopsíquica</h4>
                  <span class="dim-badge">Autopsíquica</span>
                </div>
              </div>
              <p class="dim-desc">Reconocimiento de la propia identidad, edad y datos biográficos.</p>
            </div>
          </div>

          <div class="orientation-clinical-note" style="margin-top: 1rem;">
            📋 También es útil comprobar si comprende la situación actual. La desorientación puede indicar una alteración de conciencia, aunque debe interpretarse junto con la atención, la memoria y las demás funciones cognitivas.
          </div>
        </div>
      </section>


      <!-- Sección Psicométrica & Protocolo Terapéutico de Emergencia (Anastasi & Urbina & Ortiz) -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">PSICOMETRÍA CUANTITATIVA & TRATAMIENTO URGENTE</div>
        <h3 class="orientation-sec-title">Rúbrica Psicométrica Cuantitativa y Protocolo Terapéutico de Emergencia</h3>
        <p class="orientation-lead-p">
          Las fluctuaciones de la conciencia implican una alta gravedad potencial. El rigor psicométrico en la aplicación de la Escala de Glasgow (GCS) y el algoritmo ABCDE salvan vidas.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">📊 Propiedades Psicométricas de la Escala de Glasgow (Anastasi & Urbina)</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Estructura Factorial Tripartita:</strong> Apertura Ocular (1-4), Respuesta Verbal (1-5) y Respuesta Motora (1-6). Puntuación total entre 3 y 15 puntos.</li>
            <li><strong>Validez Predictiva (Anastasi Págs. 113-145):</strong> Una puntuación GCS ≤ 8 posee una sensibilidad del 92% para predecir mortalidad en traumatismo craneoencefálico si no se asegura la vía aérea con intubación endotraqueal inmediata.</li>
            <li><strong>Error Estándar de Medición:</strong> El EEM de la escala es de aproximadamente 0.6 puntos; variaciones de 2 o más puntos entre exploraciones consecutivas señalan deterioro neurológico activo (herniación cerebral inminente).</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="100" title="Consultar validez predictiva y escalas estandarizadas en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Validez Predictiva y Escalas de Emergencia (Pág. 100) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Escala de Glasgow Pediátrica Adaptada (Nelson Ortiz - EAD-1)</h4>
          <p class="orientation-p">
            En lactantes (< 2 años), se adapta la respuesta verbal y motora según los hitos de Nelson Ortiz <span class="citation-tag">(EAD-1, Pág. 21)</span>:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Verbal Pediátrico:</strong> 5 = Balbucea y sonríe; 4 = Llanto consolable; 3 = Llanto persistente e inapropiado; 2 = Quejido o gruñido; 1 = Sin respuesta.</li>
            <li><strong>Motor Pediátrico:</strong> 6 = Movimientos espontáneos normales; 5 = Retira al tocar; 4 = Retira al dolor; 3 = Flexión anormal (decorticación); 2 = Extensión (descerebración); 1 = Flacidez total.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="21" title="Consultar Escala de Motricidad EAD-1 en Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Motricidad y Reactividad Pediátrica EAD-1 (Pág. 21) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">💊 Protocolo Terapéutico de Emergencia (Soporte Vital Avanzado)</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Asegurar Vía Aérea (ABCDE):</strong> Intubación si GCS ≤ 8 o incapacidad de proteger la vía aérea; oxígeno para SpO2 > 94%.</li>
            <li><strong>Cóctel de Coma Rápido (en coma de causa desconocida):</strong> Glucosa hipertónica al 50% (50 ml) precedida OBLIGATORIAMENTE por Tiamina 100 mg IV; Naloxona 0.4-2 mg IV si sospecha de intoxicación por opiáceos (pupilas mióticas y bradipnea).</li>
            <li><strong>Neuroimagen Urgente:</strong> TC cerebral simple inmediata si hay focalidad motora, asimetría pupilar o antecedente de trauma.</li>
          </ul>
        </div>
      </section>

      <!-- Botón inferior para regresar a definición -->
      <div class="orientation-bottom-cta">
        <button type="button" class="btn-orientation-cta secondary" id="btn-bottom-back-conciencia-def">
          <span class="cta-icon">👁️</span>
          <div class="cta-texts">
            <strong class="cta-title">Volver a La conciencia (Definición & Semiología)</strong>
            <span class="cta-sub">Consultar conceptos de vigilia, causas orgánicas, síndrome confusional y cuadros clínicos</span>
          </div>
          <span class="cta-arrow">←</span>
        </button>
      </div>
    </div>
  `;
}

function getAttentionDocHtml() {
  return `
    <div class="orientation-doc-container">
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">🎯 DEFINICIÓN SEMIOLÓGICA & PROCESO NEUROCOGNITIVO</span>
          <span class="modal-area-pill">🧬 ÁREA: PSICOPATOLOGÍA</span>
          <span class="modal-area-pill">🩺 ÁREA: SEMIOLOGÍA</span>
          <span class="modal-area-pill">🧠 ÁREA: PROCESOS PSICOLÓGICOS</span>
          <span class="modal-area-pill">🔬 ÁREA: EVALUACIÓN CLÍNICA</span>
          <span class="modal-area-pill">⚡ ÁREA: FUNCIONES COGNITIVAS</span>
          <span class="modal-area-pill">🔬 ÁREA: NEUROPSICOLOGÍA</span>
        </div>
        <h2 class="orientation-main-title">La atención</h2>
        <p class="orientation-authors-meta">Proceso Neurocognitivo • Redes Atencionales & Psicopatología de las Disprosexias</p>
      </div>

      <div class="orientation-subcard" style="background: rgba(59, 130, 246, 0.05); border-left: 3px solid #3b82f6;">
        <p class="orientation-p" style="margin: 0; font-size: 0.88rem; color: var(--text-primary); line-height: 1.6;">
          La síntesis se organiza en cuatro apartados: definición, conceptos básicos, tipos de alteraciones y forma de evaluación. Mantengo la terminología clásica presentada en el material y distingo las alteraciones de la atención de los métodos utilizados para evaluarla.<br><br>
          <em>Nota sobre las fuentes:</em> en este turno solo tengo acceso a las diapositivas de Psicopatología de la atención, no al texto de los libros. Para respetar tu indicación, no atribuiré definiciones ni páginas a autores sin poder verificarlas. La síntesis siguiente recoge los conceptos del material compartido; si me facilitas los libros o sus páginas sobre atención, puedo incorporar las citas bibliográficas correspondientes.
        </p>
      </div>

      <!-- Citas a libros de referencia disponibles en la biblioteca -->
      <div style="margin: 0.75rem 0 1.25rem 0; display: flex; gap: 0.65rem; flex-wrap: wrap;">
        <button type="button" class="btn-book-citation-jump" data-book-id="capponi-psicopatologia" data-page="145" title="Consultar Psicopatología de la Atención en Capponi (Pág. 145)">
          📖 Consultar en Capponi: Psicopatología de la Atención (Pág. 145) →
        </button>
        <button type="button" class="btn-book-citation-jump" data-book-id="apir-psicopatologia" data-page="26" title="Consultar Psicopatología de la Atención en APIR (Pág. 26)">
          📖 Consultar en APIR: Tema 4 Psicopatología de la Atención (Pág. 26) →
        </button>
      </div>

      <!-- 1. Definición de atención -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 1</div>
        <h3 class="orientation-sec-title">1. Definición de atención</h3>
        <p class="orientation-lead-p">
          La atención es un proceso neurocognitivo que permite seleccionar la información relevante, filtrar o inhibir los estímulos irrelevantes y distribuir los recursos mentales de acuerdo con los objetivos personales y las demandas del entorno.
        </p>

        <div class="orientation-subcard">
          <h4 class="orientation-subcard-title">Participación en el sistema de procesos cognitivos</h4>
          <p class="orientation-p" style="margin-bottom: 0.5rem;">
            No es una función aislada, sino un sistema de procesos relacionados que participa en:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>La percepción de los estímulos.</strong></li>
            <li><strong>La memoria de trabajo.</strong></li>
            <li><strong>El aprendizaje.</strong></li>
            <li><strong>La toma de decisiones.</strong></li>
            <li><strong>El control ejecutivo y la regulación de la conducta.</strong></li>
          </ul>
        </div>

        <!-- Bases neurobiológicas -->
        <div class="alteration-card" style="margin-top: 1rem;">
          <div class="alteration-header">
            <span class="alteration-num">1.1</span>
            <h4 class="alteration-title">Bases neurobiológicas</h4>
          </div>
          <p class="orientation-p">
            Se describen tres redes atencionales principales:
          </p>
          <div class="orientation-table-wrap">
            <table class="orientation-table">
              <thead>
                <tr>
                  <th style="width: 32%;">Red</th>
                  <th>Función</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(2, 132, 199, 0.12); color: #0369a1;">Red de alerta</strong></td>
                  <td>Mantener el estado de vigilancia y preparación para responder.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(16, 185, 129, 0.12); color: #047857;">Red de orientación</strong></td>
                  <td>Dirigir la atención hacia estímulos relevantes.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(99, 102, 241, 0.12); color: #4f46e5;">Red de control ejecutivo</strong></td>
                  <td>Resolver conflictos, regular la atención e inhibir respuestas inadecuadas.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="orientation-clinical-note" style="margin-top: 0.85rem;">
            🧠 <strong>Estructuras cerebrales implicadas:</strong> Entre las estructuras cerebrales implicadas se encuentran la corteza prefrontal dorsolateral, la corteza cingulada anterior, la corteza parietal posterior, el tálamo y el sistema reticular activador ascendente.
          </div>
        </div>
      </section>

      <!-- 2. Conceptos básicos de la atención -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 2</div>
        <h3 class="orientation-sec-title">2. Conceptos básicos de la atención</h3>

        <!-- A. Componentes atencionales -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">2.A</span>
            <h4 class="alteration-title">Componentes atencionales</h4>
          </div>
          <div class="orientation-table-wrap">
            <table class="orientation-table">
              <thead>
                <tr>
                  <th style="width: 36%;">Componente</th>
                  <th>Definición</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong class="table-type-tag">Alerta y vigilancia</strong></td>
                  <td>Mantener un estado adecuado de activación y preparación para responder.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Atención focalizada</strong></td>
                  <td>Dirigir la atención hacia un estímulo específico y responder ante él.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Atención sostenida</strong></td>
                  <td>Mantener el foco atencional durante un período prolongado.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Atención selectiva</strong></td>
                  <td>Seleccionar la información relevante e inhibir los distractores.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Atención alternante</strong></td>
                  <td>Cambiar flexiblemente el foco entre tareas o fuentes de información.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag">Atención dividida</strong></td>
                  <td>Distribuir los recursos atencionales entre varias tareas simultáneas.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(99, 102, 241, 0.12); color: #4f46e5;">Control ejecutivo de la atención</strong></td>
                  <td>Supervisar y regular voluntariamente la atención según un objetivo.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- B. Características del funcionamiento atencional -->
        <div class="alteration-card" style="margin-top: 1rem;">
          <div class="alteration-header">
            <span class="alteration-num">2.B</span>
            <h4 class="alteration-title">Características del funcionamiento atencional</h4>
          </div>
          <div class="orientation-dimensions-grid">
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">🧭</span>
                <div>
                  <h4 class="dim-name">Orientación</h4>
                  <span class="dim-badge">Direccional</span>
                </div>
              </div>
              <p class="dim-desc">Dirigir los recursos cognitivos hacia objetos o acontecimientos relevantes.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">🎯</span>
                <div>
                  <h4 class="dim-name">Focalización</h4>
                  <span class="dim-badge">Foco selectivo</span>
                </div>
              </div>
              <p class="dim-desc">Centrarse en un número limitado de estímulos.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">💡</span>
                <div>
                  <h4 class="dim-name">Concentración</h4>
                  <span class="dim-badge">Volumen de recursos</span>
                </div>
              </div>
              <p class="dim-desc">Cantidad de recursos atencionales dedicados a una actividad.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">🔄</span>
                <div>
                  <h4 class="dim-name">Ciclicidad</h4>
                  <span class="dim-badge">Ritmo y descanso</span>
                </div>
              </div>
              <p class="dim-desc">Variación de la atención en relación con los períodos de actividad y descanso.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">⚡</span>
                <div>
                  <h4 class="dim-name">Intensidad</h4>
                  <span class="dim-badge">Grado</span>
                </div>
              </div>
              <p class="dim-desc">Grado de concentración aplicado a una actividad.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">⏱️</span>
                <div>
                  <h4 class="dim-name">Estabilidad</h4>
                  <span class="dim-badge">Continuidad temporal</span>
                </div>
              </div>
              <p class="dim-desc">Tiempo durante el cual se mantiene la atención sin interrupciones.</p>
            </div>
          </div>
        </div>

        <!-- C. Relación con las funciones ejecutivas -->
        <div class="alteration-card" style="margin-top: 1rem;">
          <div class="alteration-header">
            <span class="alteration-num">2.C</span>
            <h4 class="alteration-title">Relación con las funciones ejecutivas</h4>
          </div>
          <p class="orientation-p">
            La atención se relaciona estrechamente con cuatro funciones ejecutivas:
          </p>
          <div class="orientation-subcard">
            <ul class="orientation-bullet-list">
              <li><strong>1. Inhibición cognitiva:</strong> bloquear distractores y respuestas automáticas.</li>
              <li><strong>2. Memoria de trabajo:</strong> mantener y manipular información temporalmente.</li>
              <li><strong>3. Flexibilidad cognitiva:</strong> cambiar de estrategia ante nuevas demandas.</li>
              <li><strong>4. Autorregulación conductual:</strong> dirigir la conducta voluntariamente hacia una meta.</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 3. Tipos de alteraciones de la atención -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 3</div>
        <h3 class="orientation-sec-title">3. Tipos de alteraciones de la atención</h3>
        <p class="orientation-lead-p">
          En la clasificación psicopatológica clásica, las alteraciones atencionales se denominan <strong>disprosexias</strong>. Se organizan en alteraciones cuantitativas y cualitativas.
        </p>

        <!-- A. Alteraciones cuantitativas -->
        <h4 class="orientation-subsection-title" style="margin-top: 1.25rem;">A. Alteraciones cuantitativas</h4>

        <!-- 1. Hipoprosexia -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.A.1</span>
            <div>
              <h4 class="alteration-title">Hipoprosexia</h4>
              <span class="alteration-tag" style="background: rgba(2, 132, 199, 0.1); color: #0369a1;">Por defecto / Disminución</span>
            </div>
          </div>
          <p class="orientation-p">
            Es la <strong>disminución de la capacidad atencional</strong>. La persona presenta dificultades para dirigir o mantener la atención, incluso ante estímulos relevantes.
          </p>
          <div class="orientation-subcard">
            <strong>Situaciones clínicas descritas:</strong> disminución del nivel de conciencia o vigilia, apatía, falta de interés y algunos estados de ansiedad en los que la atención no se mantiene por conflictos emocionales.
          </div>
        </div>

        <!-- 2. Hiperprosexia -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.A.2</span>
            <div>
              <h4 class="alteration-title">Hiperprosexia</h4>
              <span class="alteration-tag" style="background: rgba(245, 158, 11, 0.12); color: #92400e;">Inestabilidad o exceso aparente</span>
            </div>
          </div>
          <p class="orientation-p">
            Se caracteriza por una <strong>focalización inestable</strong>: la atención cambia rápidamente de un estímulo a otro. La persona puede captar numerosos estímulos, pero tener dificultades para concentrarse en uno de ellos.
          </p>
          <div class="orientation-subcard">
            <strong>Situaciones clínicas descritas:</strong> inquietud psicomotora, ansiedad, TDAH, síntomas maníacos y consumo de estimulantes.
          </div>
        </div>

        <!-- 3. Aprosexia -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.A.3</span>
            <div>
              <h4 class="alteration-title">Aprosexia</h4>
              <span class="alteration-tag" style="background: rgba(239, 68, 68, 0.12); color: #b91c1c;">Por ausencia total</span>
            </div>
          </div>
          <p class="orientation-p">
            Se define clásicamente como la <strong>pérdida o ausencia de la función atencional</strong>.
          </p>
          <div class="orientation-subcard">
            <strong>Situaciones clínicas descritas:</strong> agitación psicomotora intensa y estados graves de disminución de la conciencia, como estupor o coma.
          </div>
        </div>

        <!-- B. Alteración cualitativa -->
        <h4 class="orientation-subsection-title" style="margin-top: 1.5rem;">B. Alteración cualitativa</h4>

        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">3.B</span>
            <div>
              <h4 class="alteration-title">Pseudoaprosexia</h4>
              <span class="alteration-tag" style="background: rgba(147, 51, 234, 0.1); color: #7e22ce;">Cualitativa / Aparente ausencia</span>
            </div>
          </div>
          <p class="orientation-p">
            <strong>Pseudoaprosexia:</strong> apariencia de ausencia de atención ante un observador, aunque la capacidad atencional puede conservarse y estar dirigida hacia otros contenidos.
          </p>
          <div class="orientation-subcard">
            <p class="orientation-p" style="margin-bottom: 0.4rem;">
              El material describe situaciones en las que la atención parece ausente porque está concentrada en otros aspectos, como:
            </p>
            <ul class="orientation-bullet-list">
              <li>La <strong>simulación de síntomas</strong>.</li>
              <li>Las <strong>personas del entorno</strong>.</li>
              <li>Las <strong>sensaciones corporales</strong>.</li>
              <li>Las <strong>ideas delirantes</strong> o las alucinaciones.</li>
            </ul>
          </div>
          <div class="orientation-clinical-note" style="margin-top: 0.85rem;">
            ⚖️ <strong>Diferenciación diagnóstica:</strong> Es importante distinguir la apariencia de falta de atención de una pérdida real de la capacidad para atender.
          </div>
        </div>

        <!-- C. Signos y síntomas que pueden observarse -->
        <div class="alteration-card" style="margin-top: 1.25rem;">
          <div class="alteration-header">
            <span class="alteration-num">3.C</span>
            <h4 class="alteration-title">Signos y síntomas que pueden observarse</h4>
          </div>
          <div class="orientation-table-wrap">
            <table class="orientation-table">
              <thead>
                <tr>
                  <th style="width: 48%;">Signos observables</th>
                  <th>Síntomas referidos por la persona</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Distractibilidad.</strong></td>
                  <td>Intolerancia a ambientes ruidosos.</td>
                </tr>
                <tr>
                  <td><strong>Respuestas impulsivas.</strong></td>
                  <td>Pérdida del hilo de una conversación.</td>
                </tr>
                <tr>
                  <td><strong>Procesamiento cognitivo lentificado.</strong></td>
                  <td>Frustración al realizar tareas simultáneas.</td>
                </tr>
                <tr>
                  <td><strong>Dificultades en tareas que exigen atención.</strong></td>
                  <td>Sensación de dificultad para concentrarse.</td>
                </tr>
                <tr>
                  <td><strong>Fallos en el aprendizaje y la memoria inmediata.</strong></td>
                  <td>Dificultad para mantener el rendimiento en actividades prolongadas.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="orientation-clinical-note" style="margin-top: 0.85rem;">
            📋 Las alteraciones de la atención pueden aparecer asociadas a diferentes cuadros neurológicos y psiquiátricos, como <strong>TDAH, trastornos neurocognitivos, delirium, depresión, ansiedad, esquizofrenia, trastorno bipolar y traumatismos craneoencefálicos</strong>. Su presencia aislada no permite establecer un diagnóstico.
          </div>
        </div>
      </section>


      <!-- Sección Psicométrica & Neuroevolutiva (Anastasi & Urbina & Nelson Ortiz) -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">PSICOMETRÍA & NEURODESARROLLO</div>
        <h3 class="orientation-sec-title">Modelo Psicométrico Multidimensional y Maduración Atencional Infantil</h3>
        <p class="orientation-lead-p">
          La atención es un constructo multifactorial que integra redes de orientación, alerta y control ejecutivo prefrontal, con transformaciones evolutivas críticas en los primeros 5 años.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">🔬 Factores Atencionales en Baterías Psicométricas (Anastasi & Urbina)</h4>
          <p class="orientation-p">
            Según Anastasi & Urbina <span class="citation-tag">(Tests Psicológicos, Págs. 206-250)</span>, las pruebas atencionales saturan en dos factores principales:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Velocidad de Procesamiento (IVP):</strong> Claves y Búsqueda de Símbolos en las escalas Wechsler. Evalúan velocidad grafomotora y atención visual focalizada.</li>
            <li><strong>Memoria de Trabajo y Control Inhibitorio (IMT / Stroop):</strong> Capacidad de resistir la interferencia semántica automática y manipular datos en línea.</li>
            <li><strong>Pruebas de Rendimiento Continuo (CPT):</strong> Miden errores de omisión (inatención) y comisión (impulsividad) con índices d' (d-prime) de detectabilidad basados en la Teoría de Detección de Señales.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="215" title="Consultar modelos de aptitudes y velocidad de procesamiento en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Factores Atencionales y Velocidad de Procesamiento (Pág. 215) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Desarrollo Atencional de 0 a 60 Meses (Nelson Ortiz - EAD-1)</h4>
          <p class="orientation-p">
            En la Escala Abreviada de Desarrollo EAD-1 <span class="citation-tag">(Nelson Ortiz, Áreas B y C, Págs. 26-37)</span>:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Atención Visual y Coordinación Fino-Adaptativa (0 a 12 meses):</strong> Seguimiento visual de objetos en arco de 180° y búsqueda del sonajero caído.</li>
            <li><strong>Atención Sostenida en Actividades Lúdicas (24 a 36 meses):</strong> Concentración mantenida durante al menos 5-8 minutos en el encajado de figuras o torre de cubos.</li>
            <li><strong>Atención Selectiva y Escucha Estructurada (48 a 60 meses):</strong> Escucha atenta de narraciones sin distraerse por estímulos periféricos leves. Menos de 3 minutos de persistencia en una tarea lúdica a esta edad indica riesgo de rezago en la Zona de Alerta.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="29" title="Consultar Área B (Motricidad Fino-Adaptativa y Atención) en Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Área B Fino-Adaptativa y Concentración EAD-1 (Pág. 29) →
            </button>
          </div>
        </div>
      </section>

      <!-- Botón inferior para ir a Evaluación de Atención -->
      <div class="orientation-bottom-cta">
        <button type="button" class="btn-orientation-cta" id="btn-goto-attention-eval">
          <span class="cta-icon">📋</span>
          <div class="cta-texts">
            <strong class="cta-title">Evaluación para trastorno de atención</strong>
            <span class="cta-sub">Abrir protocolo estructurado: observación clínica, entrevista neuropsicológica, pruebas estandarizadas (CPT, TMT, Stroop, Dígitos) y 6 dimensiones</span>
          </div>
          <span class="cta-arrow">→</span>
        </button>
      </div>
    </div>
  `;
}

function getAttentionEvaluationDocHtml() {
  return `
    <div class="orientation-doc-container">
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">📋 PROTOCOLO DE EXAMEN CLÍNICO</span>
          <span class="modal-area-pill">🔬 ÁREA: EVALUACIÓN CLÍNICA</span>
          <span class="modal-area-pill">🩺 ÁREA: EXAMEN MENTAL</span>
          <span class="modal-area-pill">🧬 ÁREA: SEMIOLOGÍA</span>
          <span class="modal-area-pill">🧠 ÁREA: PSICOPATOLOGÍA</span>
          <span class="modal-area-pill">⚡ ÁREA: PROCESOS PSICOLÓGICOS</span>
          <span class="modal-area-pill">🔬 ÁREA: NEUROPSICOLOGÍA</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; margin-top: 0.4rem;">
          <div>
            <h2 class="orientation-main-title">Evaluación para trastorno de atención</h2>
            <p class="orientation-authors-meta">Exploración Clínica Directa del Estado Mental • Baterías Neuropsicológicas & Valoración Dimensional</p>
          </div>
          <button type="button" class="btn-back-to-def" id="btn-back-attention-def">
            ← Ver Definición y Psicopatología
          </button>
        </div>
      </div>

      <!-- 4. Forma de evaluar la atención -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">SECCIÓN 4</div>
        <h3 class="orientation-sec-title">4. Forma de evaluar la atención</h3>
        <p class="orientation-lead-p">
          La evaluación debe integrar la observación clínica, la entrevista y, cuando corresponda, pruebas neuropsicológicas. No basta con observar si una persona parece distraída: hay que identificar qué componente atencional está afectado y cómo repercute en su vida cotidiana.
        </p>

        <!-- A. Observación clínica -->
        <div class="alteration-card">
          <div class="alteration-header">
            <span class="alteration-num">4.A</span>
            <h4 class="alteration-title">Observación clínica</h4>
          </div>
          <p class="orientation-p">
            Se examina cómo responde la persona durante la entrevista y ante las tareas propuestas.
          </p>
          <div class="orientation-subcard">
            <strong style="display: block; font-size: 0.82rem; color: #0369a1; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">Se observa sistemáticamente:</strong>
            <ul class="orientation-bullet-list">
              <li><strong>Si responde cuando se le habla.</strong></li>
              <li><strong>Si logra mantener el hilo de la conversación.</strong></li>
              <li><strong>Si se distrae con estímulos externos.</strong></li>
              <li><strong>Si puede seguir instrucciones.</strong></li>
              <li><strong>Si responde impulsivamente o tarda excesivamente.</strong></li>
              <li><strong>Si mantiene la concentración durante la actividad.</strong></li>
              <li><strong>Si necesita que se repitan las instrucciones.</strong></li>
            </ul>
          </div>
        </div>

        <!-- B. Entrevista clínica o neuropsicológica -->
        <div class="alteration-card" style="margin-top: 1rem;">
          <div class="alteration-header">
            <span class="alteration-num">4.B</span>
            <h4 class="alteration-title">Entrevista clínica o neuropsicológica</h4>
          </div>
          <p class="orientation-p">
            Se pregunta por las dificultades atencionales, su <strong>inicio, duración, frecuencia y repercusión funcional</strong>. Conviene explorar si aparecen en diferentes contextos, por ejemplo, al estudiar, conversar, trabajar o realizar actividades cotidianas.
          </p>
          <div class="orientation-subcard" style="background: rgba(2, 132, 199, 0.05); border-left: 3px solid #0369a1;">
            <p class="orientation-p" style="margin: 0; font-size: 0.86rem; color: var(--text-primary); line-height: 1.55;">
              💡 <strong>Indagación integral:</strong> También se indaga sobre <strong>cambios cognitivos, estado emocional, sueño, medicamentos, consumo de sustancias y antecedentes neurológicos</strong>, cuando sean pertinentes.
            </p>
          </div>
        </div>

        <!-- C. Pruebas de evaluación -->
        <div class="alteration-card" style="margin-top: 1rem;">
          <div class="alteration-header">
            <span class="alteration-num">4.C</span>
            <h4 class="alteration-title">Pruebas de evaluación</h4>
          </div>
          <div class="orientation-table-wrap">
            <table class="orientation-table">
              <thead>
                <tr>
                  <th style="width: 38%;">Prueba</th>
                  <th>¿Qué evalúa principalmente?</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(2, 132, 199, 0.12); color: #0369a1;">Continuous Performance Test (CPT)</strong></td>
                  <td>Atención sostenida y capacidad para responder de manera consistente ante estímulos a lo largo del tiempo.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(16, 185, 129, 0.12); color: #047857;">Trail Making Test</strong></td>
                  <td>Velocidad de procesamiento, exploración visual y, especialmente en la parte B, alternancia atencional y flexibilidad cognitiva.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(99, 102, 241, 0.12); color: #4f46e5;">Stroop Test</strong></td>
                  <td>Control inhibitorio y capacidad para manejar interferencias entre estímulos o respuestas en conflicto.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(245, 158, 11, 0.12); color: #92400e;">Digit Span (retención de dígitos)</strong></td>
                  <td>Atención inmediata y memoria de trabajo, según la modalidad y la tarea empleada.</td>
                </tr>
                <tr>
                  <td><strong class="table-type-tag" style="background: rgba(239, 68, 68, 0.12); color: #b91c1c;">Escalas clínicas de TDAH</strong></td>
                  <td>Frecuencia e intensidad de conductas relacionadas con inatención e hiperactividad-impulsividad.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="orientation-clinical-note" style="margin-top: 0.85rem;">
            ⚠️ <strong>Criterio de selección clínica:</strong> Las pruebas no miden exactamente lo mismo. La selección debe depender de la <strong>pregunta clínica y de la edad, el nivel educativo, el idioma y las características</strong> de la persona evaluada.
          </div>
        </div>

        <!-- D. Dimensiones que deben examinarse -->
        <div class="alteration-card" style="margin-top: 1rem;">
          <div class="alteration-header">
            <span class="alteration-num">4.D</span>
            <h4 class="alteration-title">Dimensiones que deben examinarse</h4>
          </div>
          <p class="orientation-p">
            La evaluación puede organizarse en seis dimensiones:
          </p>
          <div class="orientation-dimensions-grid">
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">⚡</span>
                <div>
                  <h4 class="dim-name">1. Intensidad</h4>
                  <span class="dim-badge">Concentración</span>
                </div>
              </div>
              <p class="dim-desc">Cuánto logra concentrarse.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">⏱️</span>
                <div>
                  <h4 class="dim-name">2. Duración</h4>
                  <span class="dim-badge">Tiempo</span>
                </div>
              </div>
              <p class="dim-desc">Cuánto tiempo mantiene la atención.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">🎯</span>
                <div>
                  <h4 class="dim-name">3. Selectividad</h4>
                  <span class="dim-badge">Filtro</span>
                </div>
              </div>
              <p class="dim-desc">Si distingue los estímulos relevantes de los distractores.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">🛑</span>
                <div>
                  <h4 class="dim-name">4. Control inhibitorio</h4>
                  <span class="dim-badge">Freno cognitivo</span>
                </div>
              </div>
              <p class="dim-desc">Si puede frenar respuestas automáticas o inapropiadas.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">🔀</span>
                <div>
                  <h4 class="dim-name">5. Flexibilidad</h4>
                  <span class="dim-badge">Alternancia</span>
                </div>
              </div>
              <p class="dim-desc">Si cambia el foco atencional cuando la tarea lo exige.</p>
            </div>
            <div class="orientation-dim-item">
              <div class="dim-item-header">
                <span class="dim-icon">💼</span>
                <div>
                  <h4 class="dim-name">6. Impacto funcional</h4>
                  <span class="dim-badge">Vida cotidiana</span>
                </div>
              </div>
              <p class="dim-desc">Cómo afectan las dificultades a sus estudios, trabajo, relaciones y actividades diarias.</p>
            </div>
          </div>
        </div>
      </section>


      <!-- Sección Psicométrica & Tratamientos Multimodales (Anastasi & Urbina & Ortiz) -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">PSICOMETRÍA, BAREMOS & PROTOCOLO TERAPÉUTICO</div>
        <h3 class="orientation-sec-title">Baremos Psicométricos, Error Estándar y Tratamientos Multimodales</h3>
        <p class="orientation-lead-p">
          El diagnóstico diferencial del déficit atencional requiere cuantificar rigurosamente la desviación típica frente a la norma poblacional e implementar un tratamiento multimodal.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">📊 Baremos Psicométricos e Intervalos de Confianza (Anastasi & Urbina)</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Puntuaciones T en Escalas de Conners / SNAP-IV:</strong> Puntuaciones T ≥ 65 (+1.5 DE) sugieren sospecha clínica; T ≥ 70 (+2.0 DE) confirman disfunción severa en inatención o hiperactividad/impulsividad.</li>
            <li><strong>Test de Rastreo (Trail Making Test):</strong> TMT-A evalúa rastreo visual y velocidad psicomotora (tiempo medio normal 25-35 seg); TMT-B evalúa alternancia y flexibilidad ejecutiva (normal 60-80 seg). Discrepancias TMT-B / TMT-A > 3.0 indican disfunción ejecutiva prefrontal específica.</li>
            <li><strong>Error Estándar de Medición:</strong> En tareas cronometradas, el EEM puede fluctuar entre 4 y 7 segundos por fatiga; se exige la replicación en días distintos para confirmar cronicidad.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="90" title="Consultar baremos normalizados y puntuaciones T en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Baremos Normalizados y Puntuaciones T (Pág. 90) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Tamizaje Atencional Infantil (Nelson Ortiz - EAD-1)</h4>
          <p class="orientation-p">
            Según Nelson Ortiz <span class="citation-tag">(EAD-1, Pág. 31)</span>, la persistencia en tareas grafo-perceptivas (como el dibujo del monigote o copia de figuras) es el marcador psicomotor infantil más sensible para despistar retraso en el control atencional e impulsividad motora.
          </p>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="31" title="Consultar Área B y criterios atencionales en Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Área Fino-Adaptativa y Control Atencional (Pág. 31) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">💊 Tratamientos Posibles y Manejo Multimodal del TDAH</h4>
          <ul class="orientation-bullet-list">
            <li><strong>Psicoestimulantes de Primera Línea:</strong> Metilfenidato (liberación inmediata o prolongada OROS 18-54 mg/día) o Lisdexanfetamina (30-70 mg/día). Bloquean la recaptación presináptica de dopamina y noradrenalina en el córtex prefrontal.</li>
            <li><strong>No Estimulantes:</strong> Atomoxetina (0.5 a 1.4 mg/kg/día, inhibidor selectivo de la recaptación de noradrenalina) de elección ante comorbilidad con tics, ansiedad o abuso de sustancias; Guanfacina de liberación prolongada.</li>
            <li><strong>Terapia Psicológica y Psicoeducación:</strong> Entrenamiento en autoinstrucciones de Meichenbaum, estructuración de horarios, economía de fichas y adaptaciones escolares/laborales (reducción de distractores).</li>
          </ul>
        </div>
      </section>

      <!-- Botón inferior para regresar a definición -->
      <div class="orientation-bottom-cta">
        <button type="button" class="btn-orientation-cta secondary" id="btn-bottom-back-attention-def">
          <span class="cta-icon">🎯</span>
          <div class="cta-texts">
            <strong class="cta-title">Volver a La atención (Definición & Semiología)</strong>
            <span class="cta-sub">Consultar redes atencionales, componentes, disprosexias y bases neurocognitivas</span>
          </div>
          <span class="cta-arrow">←</span>
        </button>
      </div>
    </div>
  `;
}

function getHarrisTestDocHtml() {
  const itemsMano = [
    { num: 1, text: 'Tirar una pelota (lanzar con una mano hacia un blanco determinado)' },
    { num: 2, text: 'Sacar punta a un lapicero o lápiz con un sacapuntas' },
    { num: 3, text: 'Desenroscar o quitar la tapa a un frasco' },
    { num: 4, text: 'Cepillarse los dientes (mano que sostiene el cepillo)' },
    { num: 5, text: 'Coger un vaso con agua para beber' },
    { num: 6, text: 'Sonarse la nariz con un pañuelo' },
    { num: 7, text: 'Cortar una figura o línea con tijeras' },
    { num: 8, text: 'Cortar con un cuchillo de mesa' },
    { num: 9, text: 'Peinarse el pelo con peine o cepillo' },
    { num: 10, text: 'Escribir su nombre o realizar trazos gráficos con lápiz' }
  ];

  const itemsPie = [
    { num: 11, text: 'Dar una patada a un balón o pelota (patear hacia un objetivo)' },
    { num: 12, text: 'Escribir una letra o figura con la punta del pie en el suelo' },
    { num: 13, text: 'Saltar a la pata coja durante un recorrido de unos 10 metros' },
    { num: 14, text: 'Mantener el equilibrio sobre un pie durante 10 segundos' },
    { num: 15, text: 'Subir un escalón alto (primer pie que se apoya para la elevación)' },
    { num: 16, text: 'Girar sobre un solo pie (pie de rotación o pivote)' },
    { num: 17, text: 'Sacar una pelota de un rincón o debajo de una silla utilizando el pie' },
    { num: 18, text: 'Conducir una pelota unos 7 metros controlándola con los pies' },
    { num: 19, text: 'Levantar una pierna para apoyarla sobre una mesa o silla' },
    { num: 20, text: 'Pierna que adelanta instintivamente para no caer al desequilibrarse' }
  ];

  const itemsOjo = [
    { num: 21, text: 'Mirar por la boquilla o a través del fondo de una botella' },
    { num: 22, text: 'Mirar por un orificio pequeño (en un cartón o cartulina perforada)' },
    { num: 23, text: 'Simular que saca una foto con una cámara fotográfica (ojo en el visor)' }
  ];

  const itemsOido = [
    { num: 24, text: 'Escuchar a través de una pared o puerta (oído que acerca a la superficie)' },
    { num: 25, text: 'Contestar al teléfono (oído al que acerca espontáneamente el auricular)' },
    { num: 26, text: 'Escuchar el tictac de un reloj o a través de un tubo acústico monoaural' }
  ];

  const renderItemRows = (items) => items.map(item => `
    <div class="harris-item-row" data-row-num="${item.num}">
      <span class="harris-item-num">${item.num}</span>
      <div class="harris-item-body">
        <span class="harris-item-text">${item.text}</span>
        <input type="text" class="harris-item-note-input" data-harris-note="${item.num}" placeholder="Observaciones cualitativas (duda, temblor, cambio de mano, precisión...)" />
      </div>
      <div class="harris-item-options">
        <button type="button" class="harris-opt-btn" data-harris-item="${item.num}" data-val="D" title="Mano/Pie/Ojo/Oído Derecho">D</button>
        <button type="button" class="harris-opt-btn" data-harris-item="${item.num}" data-val="I" title="Mano/Pie/Ojo/Oído Izquierdo">I</button>
        <button type="button" class="harris-opt-btn" data-harris-item="${item.num}" data-val="A" title="Ambos / Mixto / Ambivalente">A</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="orientation-doc-container harris-test-container">
      <!-- Encabezado Clínico y Áreas -->
      <div class="orientation-doc-header">
        <div class="modal-areas-row">
          <span class="modal-type-pill">📋 TEST PSICOMÉTRICO & OBSERVACIONAL</span>
          <span class="modal-area-pill">🔬 ÁREA: EVALUACIÓN CLÍNICA</span>
          <span class="modal-area-pill">🧠 ÁREA: NEUROPSICOLOGÍA</span>
          <span class="modal-area-pill">🧬 ÁREA: SEMIOLOGÍA</span>
          <span class="modal-area-pill">👶 ÁREA: DESARROLLO INFANTIL</span>
          <span class="modal-area-pill">⚡ ÁREA: PROCESOS PSICOLÓGICOS</span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; margin-top: 0.4rem;">
          <div>
            <h2 class="orientation-main-title">TEST DE HARRIS ( OBSERVACIÓN DE LA LATERALIDAD)</h2>
            <p class="orientation-authors-meta">Albert J. Harris • Batería de Observación y Baremación de la Dominancia Lateral (Mano, Pie, Ojo, Oído)</p>
          </div>
        </div>
      </div>

      <!-- Barra de Acción Hero con opciones de Lector PDF y Descarga Cloudflare -->
      <div class="harris-hero-action-bar">
        <div class="harris-hero-left">
          <span class="harris-hero-badge">⚡ Test Digital Interactivo (Activo)</span>
          <span style="font-size: 0.82rem; color: var(--text-secondary); font-weight: 600;">Aplicación en pantalla con baremación automática en tiempo real</span>
        </div>
        <div class="harris-hero-actions-group" style="display: inline-flex; gap: 0.6rem; align-items: center; flex-wrap: wrap;">
          <button type="button" class="btn-open-harris-reader" id="btn-harris-open-reader-top" title="Abrir en el lector nativo de PDF integrado de PsiOS">
            <span>📖</span>
            <span>Abrir en Lector PDF</span>
          </button>
          <a href="/libros/TEST DE HARRIS ( OBSERVACIÓN DE LA LATERALIDAD).pdf" target="_blank" download="TEST DE HARRIS ( OBSERVACION DE LA LATERALIDAD).pdf" class="btn-download-physical-pdf" id="btn-harris-download-top" title="Descargar o abrir test original en formato PDF desde Cloudflare R2">
            <span class="pdf-pulse-badge">
              <span class="pdf-red-dot"></span>
              <span class="pdf-label-text">PDF</span>
            </span>
            <span class="btn-physical-text">Descargar Test en Físico</span>
            <span class="btn-download-icon">⬇</span>
          </a>
        </div>
      </div>

      <!-- Sección 1: Ficha Técnica & ¿Para qué sirve? -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">FUNDAMENTACIÓN CLÍNICA</div>
        <h3 class="orientation-sec-title">¿Para qué sirve el Test de Harris y qué evalúa?</h3>
        <p class="orientation-lead-p">
          El <strong>Test de Dominancia Lateral de Harris</strong> es una prueba clínica y psicopedagógica clásica diseñada para examinar de forma sistemática la preferencia y dominancia de cuatro segmentos corporales: <strong>Mano, Pie, Ojo y Oído</strong>. Permite contrastar la lateralidad espontánea o innata frente a la aprendida o forzada socialmente.
        </p>

        <div class="orientation-dimensions-grid" style="margin-top: 1rem;">
          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">🎯</span>
              <div>
                <h4 class="dim-name">1. Lateralidad Cruzada</h4>
                <span class="dim-badge">Riesgo en Aprendizaje</span>
              </div>
            </div>
            <p class="dim-desc">Detecta discordancias entre el ojo director y la mano ejecutora (ej. ojo izquierdo y mano derecha). Es un factor crítico en dificultades de lectoescritura, dislexias, inversión de grafemas (b/d, p/q) y problemas en cálculo.</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">🧭</span>
              <div>
                <h4 class="dim-name">2. Lateralidad Mal Afirmada</h4>
                <span class="dim-badge">Esquema Corporal</span>
              </div>
            </div>
            <p class="dim-desc">Identifica cuando no existe una clara dominancia hemisférica consolidada, generando vacilación motora, lentitud al escribir, fatiga atencional y dificultades de orientación derecha-izquierda.</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">🧠</span>
              <div>
                <h4 class="dim-name">3. Zurdos Contrariados</h4>
                <span class="dim-badge">Neurodesarrollo</span>
              </div>
            </div>
            <p class="dim-desc">Diferencia la lateralidad biológica natural de adaptaciones culturales impuestas, previniendo alteraciones psicomotrices secundarias, tartamudez y bloqueos afectivos vinculados al forzamiento de la mano diestra.</p>
          </div>

          <div class="orientation-dim-item">
            <div class="dim-item-header">
              <span class="dim-icon">📋</span>
              <div>
                <h4 class="dim-name">4. Plan Psicomotriz</h4>
                <span class="dim-badge">Intervención</span>
              </div>
            </div>
            <p class="dim-desc">Proporciona el perfil y la fórmula de Harris completa para diseñar programas terapéuticos específicos de afianzamiento lateral, psicomotricidad y apoyo escolar.</p>
          </div>
        </div>
      </section>

      <!-- Sección 2: Registro de Datos del Evaluado -->
      <section class="orientation-block-card" style="padding: 1rem 1.25rem;">
        <div class="orientation-section-badge">PROTOCOLO DE CONSULTA</div>
        <h4 style="font-size: 0.95rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.65rem;">Datos del Paciente</h4>
        <div class="harris-patient-bar">
          <div class="harris-patient-field">
            <label for="harris-patient-name">Nombre y Apellidos</label>
            <input type="text" id="harris-patient-name" placeholder="Ej. Mateo Silva" />
          </div>
          <div class="harris-patient-field">
            <label for="harris-patient-age">Edad / Curso Escolar</label>
            <input type="text" id="harris-patient-age" placeholder="Ej. 7 años (2° Básico)" />
          </div>
          <div class="harris-patient-field">
            <label for="harris-patient-date">Fecha de Evaluación</label>
            <input type="text" id="harris-patient-date" value="${new Date().toLocaleDateString('es-ES')}" />
          </div>
          <div class="harris-patient-field">
            <label for="harris-patient-examiner">Evaluador / Profesional</label>
            <input type="text" id="harris-patient-examiner" placeholder="Ej. Psicólogo / Neuropsicólogo" />
          </div>
        </div>
      </section>

      <!-- Sección 3: Dashboard de Baremación en Tiempo Real -->
      <section class="harris-score-dashboard">
        <div class="harris-dashboard-header">
          <div class="harris-dashboard-title">
            <span>📊</span>
            <span>Baremación y Cálculo en Tiempo Real</span>
          </div>
          <span class="harris-progress-badge" id="harris-progress-label">0 / 26 ítems evaluados (0%)</span>
        </div>

        <!-- 4 Segmentos -->
        <div class="harris-segments-grid">
          <div class="harris-seg-card" id="harris-seg-mano-card">
            <div class="harris-seg-name">✋ Mano (10 Ítems)</div>
            <div class="harris-seg-grade" id="harris-seg-mano-grade">-</div>
            <div class="harris-seg-counts" id="harris-seg-mano-counts">D: 0 | I: 0 | A: 0</div>
          </div>
          <div class="harris-seg-card" id="harris-seg-ojo-card">
            <div class="harris-seg-name">👁️ Ojo (3 Ítems)</div>
            <div class="harris-seg-grade" id="harris-seg-ojo-grade">-</div>
            <div class="harris-seg-counts" id="harris-seg-ojo-counts">D: 0 | I: 0 | A: 0</div>
          </div>
          <div class="harris-seg-card" id="harris-seg-pie-card">
            <div class="harris-seg-name">🦶 Pie (10 Ítems)</div>
            <div class="harris-seg-grade" id="harris-seg-pie-grade">-</div>
            <div class="harris-seg-counts" id="harris-seg-pie-counts">D: 0 | I: 0 | A: 0</div>
          </div>
          <div class="harris-seg-card" id="harris-seg-oido-card">
            <div class="harris-seg-name">👂 Oído (3 Ítems)</div>
            <div class="harris-seg-grade" id="harris-seg-oido-grade">-</div>
            <div class="harris-seg-counts" id="harris-seg-oido-counts">D: 0 | I: 0 | A: 0</div>
          </div>
        </div>

        <!-- Fórmula y Diagnóstico -->
        <div class="harris-formula-banner">
          <div class="harris-formula-card">
            <label>Fórmula de Harris [ Mano . Ojo . Pie . Oído ]</label>
            <div class="harris-formula-display" id="harris-formula-display">- . - . - . -</div>
          </div>
          <div class="harris-diag-card">
            <div class="harris-diag-header">
              <label style="margin: 0;">Diagnóstico Clínico de Lateralidad</label>
              <span class="harris-diag-badge" id="harris-diag-badge">Pendiente de Evaluación</span>
            </div>
            <p class="harris-diag-desc" id="harris-diag-desc">
              Seleccione las opciones observadas en los ítems inferiores para calcular la fórmula de Harris y el diagnóstico clínico de dominancia lateral.
            </p>
          </div>
        </div>
      </section>

      <!-- Sección 4: Los 26 Ítems del Test Digital -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">BATERÍA DIGITAL INTERACTIVA</div>
        <h3 class="orientation-sec-title">Protocolo de Aplicación Digital (26 Ítems de Observación)</h3>
        <p class="orientation-p" style="margin-bottom: 1.25rem;">
          Instrucción para el examinador: Pida al paciente que realice cada acción sin sugerirle con qué mano, pie u ojo realizarla. Marque <strong>[D]</strong> si usa el lado derecho, <strong>[I]</strong> si usa el izquierdo, o <strong>[A]</strong> si usa ambos o muestra ambivalencia marcada.
        </p>

        <!-- Bloque I: Mano -->
        <div class="harris-dim-section">
          <div class="harris-dim-header">
            <div class="harris-dim-title-group">
              <span class="harris-dim-badge-icon">✋</span>
              <div>
                <h4 class="harris-dim-title">I. Dominancia de la Mano (10 Ítems)</h4>
                <span class="harris-dim-criterion">Criterio: D = 10 DER | d = 7-9 DER | I = 10 IZQ | i = 7-9 IZQ | A = Resto</span>
              </div>
            </div>
          </div>
          <div class="harris-items-list">
            ${renderItemRows(itemsMano)}
          </div>
        </div>

        <!-- Bloque II: Pie -->
        <div class="harris-dim-section" style="margin-top: 1.25rem;">
          <div class="harris-dim-header">
            <div class="harris-dim-title-group">
              <span class="harris-dim-badge-icon">🦶</span>
              <div>
                <h4 class="harris-dim-title">II. Dominancia del Pie (10 Ítems)</h4>
                <span class="harris-dim-criterion">Criterio: D = 10 DER | d = 7-9 DER | I = 10 IZQ | i = 7-9 IZQ | A = Resto</span>
              </div>
            </div>
          </div>
          <div class="harris-items-list">
            ${renderItemRows(itemsPie)}
          </div>
        </div>

        <!-- Bloque III: Ojo -->
        <div class="harris-dim-section" style="margin-top: 1.25rem;">
          <div class="harris-dim-header">
            <div class="harris-dim-title-group">
              <span class="harris-dim-badge-icon">👁️</span>
              <div>
                <h4 class="harris-dim-title">III. Dominancia del Ojo (3 Ítems)</h4>
                <span class="harris-dim-criterion">Criterio: D = 3/3 DER | d = 2/3 DER | I = 3/3 IZQ | i = 2/3 IZQ | A = Mixto</span>
              </div>
            </div>
          </div>
          <div class="harris-items-list">
            ${renderItemRows(itemsOjo)}
          </div>
        </div>

        <!-- Bloque IV: Oído -->
        <div class="harris-dim-section" style="margin-top: 1.25rem;">
          <div class="harris-dim-header">
            <div class="harris-dim-title-group">
              <span class="harris-dim-badge-icon">👂</span>
              <div>
                <h4 class="harris-dim-title">IV. Dominancia del Oído (3 Ítems)</h4>
                <span class="harris-dim-criterion">Criterio: D = 3/3 DER | d = 2/3 DER | I = 3/3 IZQ | i = 2/3 IZQ | A = Mixto</span>
              </div>
            </div>
          </div>
          <div class="harris-items-list">
            ${renderItemRows(itemsOido)}
          </div>
        </div>
      </section>

      <!-- Sección 5: Tabla de Criterios y Baremos Teóricos -->
      <section class="orientation-block-card">
        <div class="orientation-section-badge">BAREMO CLÍNICO DE HARRIS</div>
        <h4 style="font-size: 1.05rem; font-weight: 800; color: var(--text-primary); margin-bottom: 0.5rem;">Criterios de Puntuación y Perfiles Diagnósticos</h4>
        <div class="orientation-table-wrap">
          <table class="orientation-table">
            <thead>
              <tr>
                <th style="width: 25%;">Segmento</th>
                <th style="width: 20%;">Puntaje / Aciertos</th>
                <th style="width: 15%;">Símbolo</th>
                <th>Significado Clínico</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Mano (10 ítems)</strong></td>
                <td>10 de 10 Derecha<br>7 a 9 Derecha<br>10 de 10 Izquierda<br>7 a 9 Izquierda<br>Otras combinaciones</td>
                <td><strong style="color: #0369a1;">D</strong><br><strong style="color: #0369a1;">d</strong><br><strong style="color: #4338ca;">I</strong><br><strong style="color: #4338ca;">i</strong><br><strong style="color: #92400e;">A / M</strong></td>
                <td>Diestro completo manual<br>Diestro moderado / incompleto<br>Zurdo completo manual<br>Zurdo moderado / incompleto<br>Ambidextrismo / uso indistinto</td>
              </tr>
              <tr>
                <td><strong>Pie (10 ítems)</strong></td>
                <td>10 de 10 Derecha<br>7 a 9 Derecha<br>10 de 10 Izquierda<br>7 a 9 Izquierda<br>Otras combinaciones</td>
                <td><strong style="color: #0369a1;">D</strong><br><strong style="color: #0369a1;">d</strong><br><strong style="color: #4338ca;">I</strong><br><strong style="color: #4338ca;">i</strong><br><strong style="color: #92400e;">A / M</strong></td>
                <td>Diestro podal completo<br>Diestro podal moderado<br>Zurdo podal completo<br>Zurdo podal moderado<br>Uso podal mixto / indistinto</td>
              </tr>
              <tr>
                <td><strong>Ojo (3 ítems)</strong></td>
                <td>3 de 3 Derecha<br>2 de 3 Derecha<br>3 de 3 Izquierda<br>2 de 3 Izquierda<br>Alternancia</td>
                <td><strong style="color: #0369a1;">D</strong><br><strong style="color: #0369a1;">d</strong><br><strong style="color: #4338ca;">I</strong><br><strong style="color: #4338ca;">i</strong><br><strong style="color: #92400e;">A</strong></td>
                <td>Ojo director derecho consistente<br>Ojo derecho predominante<br>Ojo director izquierdo consistente<br>Ojo izquierdo predominante<br>Preferencia ocular ambivalente</td>
              </tr>
              <tr>
                <td><strong>Oído (3 ítems)</strong></td>
                <td>3 de 3 Derecha<br>2 de 3 Derecha<br>3 de 3 Izquierda<br>2 de 3 Izquierda<br>Alternancia</td>
                <td><strong style="color: #0369a1;">D</strong><br><strong style="color: #0369a1;">d</strong><br><strong style="color: #4338ca;">I</strong><br><strong style="color: #4338ca;">i</strong><br><strong style="color: #92400e;">A</strong></td>
                <td>Oído director derecho consistente<br>Oído derecho predominante<br>Oído director izquierdo consistente<br>Oído izquierdo predominante<br>Preferencia auditiva ambivalente</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>


      <!-- Sección Psicométrica & Neurodesarrollo (Anastasi & Urbina & Nelson Ortiz) -->
      <section class="orientation-block-card" style="margin-bottom: 1.5rem;">
        <div class="orientation-section-badge">PSICOMETRÍA & NEURODESARROLLO INFANTIL</div>
        <h3 class="orientation-sec-title">Fundamentación Psicométrica y Articulación con el Neurodesarrollo</h3>
        <p class="orientation-lead-p">
          El Test de Dominancia Lateral de Albert J. Harris se articula estrechamente con la psicometría de la destreza motora descrita por Anastasi & Urbina y con las pautas de maduración visomotriz del EAD-1 de Nelson Ortiz.
        </p>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">🔬 Confiabilidad de la Medida Motora y Lateralidad (Anastasi & Urbina)</h4>
          <p class="orientation-p">
            Según Anastasi & Urbina <span class="citation-tag">(Tests Psicológicos, Págs. 275-310)</span>, las pruebas de dominancia motriz y coordinación bimanual requieren:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Estabilidad Test-Retest:</strong> La dominancia manual y podálica presenta una estabilidad superior a <em>r = 0.92</em> tras los 6 años, mientras que la dominancia ocular y auditiva exhibe mayor variabilidad circunstancial (<em>r = 0.78-0.85</em>).</li>
            <li><strong>Correlación con Habilidades Visomotoras:</strong> Una lateralidad cruzada no constituye por sí misma una patología, pero en coexistencia con bajos puntajes en el Test de Bender de Lauretta Bender (Anastasi Págs. 440-484) predice dificultades en la orientación espacial y direccionalidad de la lectoescritura (inversiones de grafemas b/d, p/q).</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="tests-psicologicos-anastasi-urbina" data-page="285" title="Consultar pruebas motoras y destreza en Anastasi & Urbina">
              📖 Consultar en Anastasi & Urbina: Evaluación de Destrezas Motoras y Lateralidad (Pág. 285) →
            </button>
          </div>
        </div>

        <div class="orientation-subcard" style="margin-top: 0.85rem;">
          <h4 class="orientation-subcard-title">👶 Consolidación de la Lateralidad en el EAD-1 (Nelson Ortiz Pinilla)</h4>
          <p class="orientation-p">
            En la Escala Abreviada de Desarrollo EAD-1 <span class="citation-tag">(Nelson Ortiz, Áreas A y B, Págs. 18-31)</span>:
          </p>
          <ul class="orientation-bullet-list">
            <li><strong>Motricidad Gruesa Podálica (Área A):</strong> Ítems 21 a 27: Salto en un solo pie, patear una pelota hacia un blanco y equilibrio dinámico. Permite constatar el pie de apoyo vs. el pie de acción motora.</li>
            <li><strong>Motricidad Fino-Adaptativa Manual (Área B):</strong> Ítems 22 a 30: Agarre del lápiz con pinza trípode madura, corte con tijeras siguiendo una línea y modelado. La afirmación de la mano dominante debe quedar consolidada hacia los 5 años.</li>
            <li><strong>Intervención Temprana:</strong> Si a los 5 años el niño muestra ambidextrismo indiferenciado por debilidad motriz o retraso en las Áreas A y B (Zona de Alerta T < 35), se recomienda terapia ocupacional para favorecer la especialización hemisférica sin forzar la dextralidad.</li>
          </ul>
          <div style="margin-top: 0.65rem;">
            <button type="button" class="btn-book-citation-jump" data-book-id="nelson-ortiz-escala-abreviada" data-page="27" title="Consultar Áreas A y B en Nelson Ortiz">
              📖 Consultar en Nelson Ortiz: Motricidad Fino-Adaptativa y Gruesa EAD-1 (Pág. 27) →
            </button>
          </div>
        </div>
      </section>

      <!-- Barra de Acciones Inferior -->
      <div class="harris-toolbar-bottom">
        <div style="display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap;">
          <button type="button" class="harris-btn-copy-report" id="btn-harris-copy-report">
            <span>📋</span>
            <span>Copiar Informe Clínico Completo</span>
          </button>
          <button type="button" class="harris-btn-reset" id="btn-harris-reset">
            <span>🔄</span>
            <span>Reiniciar Test</span>
          </button>
          <button type="button" class="harris-btn-reset" id="btn-harris-print">
            <span>🖨️</span>
            <span>Imprimir Evaluación</span>
          </button>
        </div>

        <div class="harris-bottom-actions-group" style="display: inline-flex; gap: 0.6rem; align-items: center; flex-wrap: wrap;">
          <button type="button" class="btn-open-harris-reader" id="btn-harris-open-reader-bottom" title="Abrir en el lector nativo de PDF integrado de PsiOS">
            <span>📖</span>
            <span>Abrir en Lector PDF</span>
          </button>
          <a href="/libros/TEST DE HARRIS ( OBSERVACIÓN DE LA LATERALIDAD).pdf" target="_blank" download="TEST DE HARRIS ( OBSERVACION DE LA LATERALIDAD).pdf" class="btn-download-physical-pdf" id="btn-harris-download-bottom" title="Descargar o abrir test original en formato PDF desde Cloudflare R2">
            <span class="pdf-pulse-badge">
              <span class="pdf-red-dot"></span>
              <span class="pdf-label-text">PDF</span>
            </span>
            <span class="btn-physical-text">Descargar Test en Físico</span>
            <span class="btn-download-icon">⬇</span>
          </a>
        </div>
      </div>
    </div>
  `;
}

// Levenshtein distance for fuzzy search
function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = cur;
  }
  return prev[b.length];
}

class LibraryController {
  constructor() {
    this.catalog = LIBRARY_CATALOG;
    this.searchInput = document.getElementById('library-search-input');
    this.searchClear = document.getElementById('library-search-clear');
    this.chips = document.querySelectorAll('.lib-chip');
    this.cardsGrid = document.getElementById('library-cards-grid');
    this.countBadge = document.getElementById('library-count-badge');
    this.titleEl = document.getElementById('library-title');

    // Modal elements (Resource Inspection)
    this.modal = document.getElementById('modal-resource-backdrop');
    this.modalTitle = document.getElementById('modal-resource-title');
    this.modalBadge = document.getElementById('modal-resource-badge');
    this.modalIcon = document.getElementById('modal-resource-icon');
    this.modalContent = document.getElementById('modal-resource-content');
    this.modalClose = document.getElementById('btn-close-resource-modal');
    this.modalFooterClose = document.getElementById('btn-close-resource-footer');
    this.btnModalOpenPdf = document.getElementById('btn-modal-open-pdf');

    // Native PDF Reader Modal elements (PDF.js High-DPI Canvas Engine)
    this.pdfModal = document.getElementById('modal-pdf-reader-backdrop');
    this.pdfTitle = document.getElementById('pdf-reader-title');
    this.pdfAuthor = document.getElementById('pdf-reader-author');
    this.pdfChapterSelect = document.getElementById('pdf-chapter-select');
    this.pdfPagesTag = document.getElementById('pdf-reader-pages-tag');
    this.btnClosePdf = document.getElementById('btn-close-pdf-reader');
    this.btnPdfFullscreen = document.getElementById('btn-pdf-toggle-fullscreen');
    this.btnPdfExternalTab = document.getElementById('btn-pdf-external-tab');
    this.btnPdfPrev = document.getElementById('btn-pdf-prev-page');
    this.btnPdfNext = document.getElementById('btn-pdf-next-page');
    this.pdfPageInput = document.getElementById('pdf-page-input');
    this.pdfPageTotalLabel = document.getElementById('pdf-page-total-label');
    this.btnPdfZoomOut = document.getElementById('btn-pdf-zoom-out');
    this.btnPdfZoomIn = document.getElementById('btn-pdf-zoom-in');
    this.btnPdfFitWidth = document.getElementById('btn-pdf-fit-width');
    this.pdfZoomBadge = document.getElementById('pdf-zoom-badge');
    this.pdfStatusText = document.getElementById('pdf-reader-status-text');
    this.btnPdfDownload = document.getElementById('btn-pdf-download');
    this.pdfCanvas = document.getElementById('pdf-render-canvas');
    this.pdfViewport = document.getElementById('pdf-reader-frame-container');
    this.pdfLoading = document.getElementById('pdf-page-loading');
    this.pdfLoadingText = document.getElementById('pdf-loading-text');
    this.btnTouchPrev = document.getElementById('btn-touch-edge-prev');
    this.btnTouchNext = document.getElementById('btn-touch-edge-next');
    this.pdfTouchHint = document.getElementById('pdf-touch-swipe-hint');

    this.currentPage = 1;
    this.totalPages = 234;
    this.currentZoom = 100;
    this.pdfDoc = null;
    this.pdfDocUrl = null;
    this.isRendering = false;
    this.renderTask = null;
    this.pendingPage = null;

    // Mobile / Tablet Touch Swipe Tracking State
    this.touchStartX = null;
    this.touchStartY = null;
    this.touchStartTime = 0;
    this.isTouchSwiping = false;
    this.swipeHintTimeout = null;

    this.currentCategory = 'all';
    this.currentSearch = '';
    this.currentInspectedResource = null;
    this.currentPdfBook = null;

    // Alphabetical Sorting & Transition State
    this.sortBtn = document.getElementById('btn-library-sort');
    this.sortLabel = document.getElementById('library-sort-label');
    this.sortBadge = document.getElementById('library-sort-badge');
    this.sortIcon = document.getElementById('library-sort-icon');
    this.currentSort = 'none'; // 'none' (default), 'asc' (A → Z), 'desc' (Z → A)
    this.isReordering = false;

    // Precompute normalized search strings once for O(1) matching
    const normalizeStr = s => (s || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    LIBRARY_CATALOG.forEach(item => {
      if (!item._searchHaystack) {
        const detailsText = item.details ? Object.values(item.details).map(v => typeof v === 'string' ? v : (Array.isArray(v) ? v.join(' ') : '')).join(' ') : '';
        const refsText = (item.references || []).join(' ');
        const chaptersText = (item.chapters || []).map(c => c.title || '').join(' ');
        item._searchHaystack = normalizeStr(`${item.title} ${item.code} ${item.author} ${item.summary} ${item.categoryLabel} ${item.academicAffiliation || ''} ${item.badge || ''} ${(item.areas || []).join(' ')} ${(item.topics || []).join(' ')} ${(item.categories || []).join(' ')} ${detailsText} ${refsText} ${chaptersText}`);
      }
    });

    this.bindEvents();
    this.render();
  }

  bindEvents() {
    // Alphabetical Sort Button trigger
    if (this.sortBtn) {
      this.sortBtn.addEventListener('click', () => {
        this.cycleSort();
      });
    }

    // Search input with requestAnimationFrame debouncing
    if (this.searchInput) {
      let searchRaf = null;
      this.searchInput.addEventListener('input', (e) => {
        this.currentSearch = (e.target.value || '').trim().toLowerCase();
        if (this.searchClear) {
          this.searchClear.style.display = this.currentSearch ? 'block' : 'none';
        }
        this.hideSearchHistory();
        this.render();
      });
      this.searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          this.saveSearchHistory(this.searchInput.value);
          this.hideSearchHistory();
        }
      });
      this.searchInput.addEventListener('blur', () => {
        this.saveSearchHistory(this.searchInput.value);
      });
    }

    // Delegated card clicks and inspection
    if (this.cardsGrid) {
      this.cardsGrid.addEventListener('click', (e) => {
        const readPdfBtn = e.target.closest('[data-read-pdf-id]');
        if (readPdfBtn) {
          e.stopPropagation();
          const id = readPdfBtn.getAttribute('data-read-pdf-id');
          const book = LIBRARY_CATALOG.find(x => x.id === id);
          if (book) this.openPdfReader(book, 1);
          return;
        }

        const inspectBtn = e.target.closest('[data-inspect-id]');
        if (inspectBtn) {
          e.stopPropagation();
          const id = inspectBtn.getAttribute('data-inspect-id');
          if (id) this.openResourceModal(id);
          return;
        }

        const card = e.target.closest('.lib-resource-card');
        if (card) {
          const id = card.getAttribute('data-resource-id');
          if (id) this.openResourceModal(id);
        }
      });

      this.cardsGrid.addEventListener('dblclick', (e) => {
        const card = e.target.closest('.lib-resource-card');
        if (card) {
          e.preventDefault();
          const id = card.getAttribute('data-resource-id');
          if (id) this.openResourceModal(id);
        }
      });
    }

    // Keyboard shortcuts for search
    document.addEventListener('keydown', (e) => {
      // "/" or Ctrl+K to focus search
      if ((e.key === '/' && !e.ctrlKey && !e.metaKey && document.activeElement !== this.searchInput) ||
          ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        if (this.searchInput) {
          e.preventDefault();
          this.searchInput.focus();
          this.searchInput.select();
        }
      }
      // Esc to clear search
      if (e.key === 'Escape' && document.activeElement === this.searchInput) {
        if (this.searchInput) {
          this.searchInput.value = '';
          this.searchInput.blur();
        }
        this.currentSearch = '';
        if (this.searchClear) this.searchClear.style.display = 'none';
        this.render();
      }
    });

    // Search history
    this.searchHistory = this.loadSearchHistory();
    this.searchHistoryEl = document.getElementById('library-search-history');
    if (this.searchInput) {
      this.searchInput.addEventListener('focus', () => this.showSearchHistory());
      this.searchInput.addEventListener('blur', () => {
        // Delay to allow click on history item
        setTimeout(() => this.hideSearchHistory(), 200);
      });
    }

    // Search clear button
    if (this.searchClear) {
      this.searchClear.addEventListener('click', () => {
        if (this.searchInput) {
          this.searchInput.value = '';
          this.searchInput.focus();
        }
        this.currentSearch = '';
        this.searchClear.style.display = 'none';
        this.render();
      });
    }

    // Category chips
    this.chips.forEach(chip => {
      chip.addEventListener('click', () => {
        this.chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.currentCategory = chip.dataset.category || 'all';
        this.render();
      });
    });

    // Modal close triggers
    if (this.modalClose) {
      this.modalClose.addEventListener('click', () => this.closeModal());
    }
    if (this.modalFooterClose) {
      this.modalFooterClose.addEventListener('click', () => this.closeModal());
    }
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.closeModal();
      });
    }

    // Modal button: Open Native PDF Reader
    if (this.btnModalOpenPdf) {
      this.btnModalOpenPdf.addEventListener('click', () => {
        if (this.currentInspectedResource && this.currentInspectedResource.pdfUrl) {
          this.closeModal();
          this.openPdfReader(this.currentInspectedResource, 1);
        }
      });
    }

    // PDF Reader controls
    if (this.btnClosePdf) {
      this.btnClosePdf.addEventListener('click', () => this.closePdfReader());
    }
    if (this.pdfModal) {
      this.pdfModal.addEventListener('click', (e) => {
        if (e.target === this.pdfModal) this.closePdfReader();
      });
    }

    if (this.btnPdfFullscreen) {
      this.btnPdfFullscreen.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = this.pdfModal?.querySelector('.pdf-reader-modal-card');
        if (card) {
          const isFs = card.classList.toggle('is-fullscreen');
          this.btnPdfFullscreen.textContent = isFs ? '🗗' : '⛶';
          this.btnPdfFullscreen.title = isFs ? 'Salir de pantalla completa' : 'Pantalla completa';
          this.btnPdfFullscreen.classList.toggle('active', isFs);
          if (this.pdfModal) this.pdfModal.classList.toggle('is-fullscreen-backdrop', isFs);
          setTimeout(() => {
            this.fitWidth();
          }, 120);
        }
      });
    }

    if (this.pdfChapterSelect) {
      this.pdfChapterSelect.addEventListener('change', (e) => {
        const page = parseInt(e.target.value, 10) || 1;
        this.jumpPdfToPage(page);
      });
    }

    // Page navigation stepper
    if (this.btnPdfPrev) {
      this.btnPdfPrev.addEventListener('click', () => {
        this.jumpPdfToPage(this.currentPage - 1, 'prev');
      });
    }

    if (this.btnPdfNext) {
      this.btnPdfNext.addEventListener('click', () => {
        this.jumpPdfToPage(this.currentPage + 1, 'next');
      });
    }

    // Touch edge tap navigation buttons (‹ and ›)
    if (this.btnTouchPrev) {
      this.btnTouchPrev.addEventListener('click', () => {
        this.jumpPdfToPage(this.currentPage - 1, 'prev');
      });
    }

    if (this.btnTouchNext) {
      this.btnTouchNext.addEventListener('click', () => {
        this.jumpPdfToPage(this.currentPage + 1, 'next');
      });
    }

    if (this.pdfPageInput) {
      this.pdfPageInput.addEventListener('change', (e) => {
        const page = parseInt(e.target.value, 10) || 1;
        this.jumpPdfToPage(page);
      });
      this.pdfPageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const page = parseInt(this.pdfPageInput.value, 10) || 1;
          this.jumpPdfToPage(page);
        }
      });
    }

    // Zoom controls
    if (this.btnPdfZoomOut) {
      this.btnPdfZoomOut.addEventListener('click', () => {
        this.changeZoom(-15);
      });
    }

    if (this.btnPdfZoomIn) {
      this.btnPdfZoomIn.addEventListener('click', () => {
        this.changeZoom(15);
      });
    }

    if (this.btnPdfFitWidth) {
      this.btnPdfFitWidth.addEventListener('click', () => {
        this.fitWidth();
      });
    }

    // Setup touch swipe gesture handling on PDF container
    this.setupTouchSwipeGestures();

    // Escape and Arrow keys listener
    window.addEventListener('keydown', (e) => {
      if (this.pdfModal && this.pdfModal.classList.contains('active')) {
        if (e.key === 'Escape') {
          this.closePdfReader();
        } else if (e.key === 'ArrowLeft') {
          this.jumpPdfToPage(this.currentPage - 1, 'prev');
        } else if (e.key === 'ArrowRight') {
          this.jumpPdfToPage(this.currentPage + 1, 'next');
        }
      } else if (this.modal && this.modal.classList.contains('active')) {
        if (e.key === 'Escape') {
          this.closeModal();
        }
      }
    });
  }

  onActivated() {
    triggerKineticTitleAnimation(this.titleEl);
    this.render();
  }

  cycleSort() {
    if (this.isReordering) return;
    // 3-state cycle: none (default curated) -> asc (A-Z) -> desc (Z-A) -> none (default)
    let next = 'asc';
    if (this.currentSort === 'asc') {
      next = 'desc';
    } else if (this.currentSort === 'desc') {
      next = 'none';
    } else {
      next = 'asc';
    }
    this.setSort(next);
  }

  setSort(sortType) {
    if (this.isReordering) return;
    this.isReordering = true;
    this.currentSort = sortType;
    this.updateSortButtonUI();

    // 1. Smoothly blur out the current cards grid
    if (this.cardsGrid) {
      this.cardsGrid.classList.add('is-reordering');
    }

    // 2. Wait for peak blur, then reorder and re-render
    setTimeout(() => {
      this.render();

      // 3. Smoothly blur back in with new order
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (this.cardsGrid) {
            this.cardsGrid.classList.remove('is-reordering');
          }
          this.isReordering = false;
        });
      });
    }, 180);
  }

  updateSortButtonUI() {
    if (!this.sortBtn) return;

    if (this.currentSort === 'asc') {
      this.sortBtn.classList.add('active-sort');
      if (this.sortLabel) this.sortLabel.textContent = 'Orden: A → Z';
      if (this.sortBadge) this.sortBadge.textContent = 'A-Z';
      if (this.sortIcon) {
        this.sortIcon.innerHTML = `
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="4" y1="6" x2="16" y2="6"></line>
            <line x1="4" y1="12" x2="12" y2="12"></line>
            <line x1="4" y1="18" x2="8" y2="18"></line>
            <polyline points="15 15 18 18 21 15"></polyline>
            <line x1="18" y1="6" x2="18" y2="18"></line>
          </svg>
        `;
      }
      this.sortBtn.setAttribute('title', 'Orden alfabético ascendente (A → Z). Clic para ordenar descendente (Z → A)');
    } else if (this.currentSort === 'desc') {
      this.sortBtn.classList.add('active-sort');
      if (this.sortLabel) this.sortLabel.textContent = 'Orden: Z → A';
      if (this.sortBadge) this.sortBadge.textContent = 'Z-A';
      if (this.sortIcon) {
        this.sortIcon.innerHTML = `
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="4" y1="6" x2="8" y2="6"></line>
            <line x1="4" y1="12" x2="12" y2="12"></line>
            <line x1="4" y1="18" x2="16" y2="18"></line>
            <polyline points="15 9 18 6 21 9"></polyline>
            <line x1="18" y1="6" x2="18" y2="18"></line>
          </svg>
        `;
      }
      this.sortBtn.setAttribute('title', 'Orden alfabético descendente (Z → A). Clic para restablecer orden original');
    } else {
      this.sortBtn.classList.remove('active-sort');
      if (this.sortLabel) this.sortLabel.textContent = 'Ordenar: A → Z';
      if (this.sortBadge) this.sortBadge.textContent = 'A-Z';
      if (this.sortIcon) {
        this.sortIcon.innerHTML = `
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="4" y1="6" x2="16" y2="6"></line>
            <line x1="4" y1="12" x2="12" y2="12"></line>
            <line x1="4" y1="18" x2="8" y2="18"></line>
            <polyline points="15 15 18 18 21 15"></polyline>
            <line x1="18" y1="6" x2="18" y2="18"></line>
          </svg>
        `;
      }
      this.sortBtn.setAttribute('title', 'Clic para ordenar alfabéticamente (A → Z)');
    }
  }

  // Highlight search terms in text (returns safe HTML)
  loadSearchHistory() {
    try {
      const raw = localStorage.getItem('psios_library_search_history');
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  }

  saveSearchHistory(term) {
    term = (term || '').trim();
    if (!term || term.length < 2) return;
    let h = this.loadSearchHistory().filter(t => t.toLowerCase() !== term.toLowerCase());
    h.unshift(term);
    h = h.slice(0, 10);
    try { localStorage.setItem('psios_library_search_history', JSON.stringify(h)); } catch {}
    this.searchHistory = h;
  }

  showSearchHistory() {
    if (!this.searchHistoryEl) return;
    const h = this.loadSearchHistory();
    if (h.length === 0 || (this.searchInput && this.searchInput.value.trim())) {
      this.searchHistoryEl.style.display = 'none';
      return;
    }
    this.searchHistoryEl.innerHTML = h.map(t => `<button type="button" class="lib-search-history-item" data-term="${this.escapeHtml(t)}">${this.escapeHtml(t)}</button>`).join('');
    this.searchHistoryEl.style.display = 'block';
    this.searchHistoryEl.querySelectorAll('.lib-search-history-item').forEach(btn => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const term = btn.getAttribute('data-term');
        if (this.searchInput) {
          this.searchInput.value = term;
          this.currentSearch = term.trim().toLowerCase();
          if (this.searchClear) this.searchClear.style.display = 'block';
          this.render();
          this.hideSearchHistory();
        }
      });
    });
  }

  hideSearchHistory() {
    if (this.searchHistoryEl) this.searchHistoryEl.style.display = 'none';
  }

  highlightText(text) {
    if (!text || !this.currentSearch) return this.escapeHtml(text);
    const terms = this.currentSearch.trim().toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').split(/\\s+/).filter(Boolean);
    if (terms.length === 0) return this.escapeHtml(text);
    // Build accent-insensitive regex
    const accentMap = { a: '[a\u00e1\u00e0\u00e2\u00e4\u00e3]', e: '[e\u00e9\u00e8\u00ea\u00eb]', i: '[i\u00ed\u00ec\u00ee\u00ef]', o: '[o\u00f3\u00f2\u00f4\u00f6\u00f5]', u: '[u\u00fa\u00f9\u00fb\u00fc]', n: '[n\u00f1]', c: '[c\u00e7]' };
    const buildPattern = (term) => {
      return term.split('').map(ch => {
        const lower = ch.toLowerCase();
        if (accentMap[lower]) return accentMap[lower];
        return ch.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');
      }).join('');
    };
    const patterns = terms.map(buildPattern);
    const re = new RegExp('(' + patterns.join('|') + ')', 'gi');
    return this.escapeHtml(text).replace(re, '<mark class="lib-search-highlight">$1</mark>');
  }

  escapeHtml(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  render() {
    if (!this.cardsGrid) return;

    const normalizeStr = s => (s || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const filtered = LIBRARY_CATALOG.filter(item => {
      let matchesCat = false;
      if (this.currentCategory === 'all') {
        matchesCat = true;
      } else if (this.currentCategory === 'books') {
        matchesCat = item.isBook || Boolean(item.pdfUrl) || item.category === 'books';
      } else if (this.currentCategory === 'instrumentos') {
        matchesCat = (item.areas || []).includes('INSTRUMENTOS DEL VIVENCIAR') || 
          ['la-conciencia', 'la-atencion', 'la-memoria', 'la-orientacion',
           'evaluacion-trastorno-conciencia', 'evaluacion-trastorno-atencion', 'evaluacion-trastorno-memoria',
           'evaluacion-trastorno-orientacion',
           'evaluacion-memoria-inmediata-trabajo', 'evaluacion-memoria-largo-plazo',
           'evaluacion-conciencia-glasgow', 'evaluacion-conciencia-delirium-cam',
           'evaluacion-deterioro-cognitivo-minimental'].includes(item.id);
      } else if (this.currentCategory === 'elementos') {
        matchesCat = (item.areas || []).includes('ELEMENTOS DEL VIVENCIAR') || 
          ['curso-pensamiento', 'evaluacion-curso-pensamiento',
           'contenido-delirios', 'evaluacion-contenido-delirios',
           'distorsiones-sensoperceptivas', 'evaluacion-distorsiones-sensoperceptivas', 'alucinaciones-enganos',
           'evaluacion-alucinaciones-enganos',
           'evaluacion-afectividad-animo', 'evaluacion-riesgo-suicida', 'evaluacion-ansiedad-panico',
           'evaluacion-sintomas-negativos', 'evaluacion-sintomas-obsesivos-ybocs',
           'evaluacion-signos-extrapiramidales', 'evaluacion-mimica-expresion-facial'].includes(item.id);
      } else if (this.currentCategory === 'yo-personalidad') {
        matchesCat = (item.areas || []).includes('PSICOLOGÍA DEL YO') || (item.areas || []).includes('PERSONALIDAD') || 
          ['psicopatologia-del-yo', 'evaluacion-psicopatologia-yo', 'trastornos-personalidad', 'evaluacion-trastornos-personalidad'].includes(item.id);
      } else if (this.currentCategory === 'sindromes') {
        matchesCat = (item.areas || []).includes('SÍNDROMES CLÍNICOS') || (item.areas || []).includes('DIAGNÓSTICO SINDROMÁTICO') || 
          ['grandes-sindromes', 'evaluacion-grandes-sindromes', 'conducta-alimentaria', 'evaluacion-conducta-alimentaria', 
           'control-impulsos', 'evaluacion-control-impulsos', 'evaluacion-consumo-alcohol-cage',
           'evaluacion-examen-estado-mental-global', 'evaluacion-fobias-ansiedad-social'].includes(item.id);
      } else if (this.currentCategory === 'infancia') {
        matchesCat = (item.areas || []).includes('DESARROLLO INFANTIL') || (item.areas || []).includes('NEURODESARROLLO') || 
          ['eedp-desarrollo-psicomotor', 'nelson-ortiz-escala-abreviada', 'test-harris-lateralidad', 'evaluacion-apego-vinculo-infantil',
           'neurodesarrollo-infantil-ead', 'evaluacion-tamizaje-neurodesarrollo-ead1',
           'coordinacion-visomotriz-fino-adaptativa', 'evaluacion-motricidad-fino-adaptativa-grafismo',
           'lateralidad-esquema-corporal-desarrollo', 'evaluacion-lateralidad-dominancia-infantil'].includes(item.id);
      } else if (this.currentCategory === 'psicopatologia') {
        matchesCat = (item.areas || []).includes('PSICOPATOLOGÍA') || item.category === 'psicopatologia' || (item.categories || []).some(c => c.toLowerCase().includes('psicopatología'));
      } else if (this.currentCategory === 'semiologia') {
        matchesCat = (item.areas || []).includes('SEMIOLOGÍA') || (item.categories || []).some(c => c.toLowerCase().includes('semiología'));
      } else if (this.currentCategory === 'procesos') {
        matchesCat = (item.areas || []).includes('PROCESOS PSICOLÓGICOS') || (item.categories || []).some(c => c.toLowerCase().includes('procesos'));
      } else if (this.currentCategory === 'evaluacion') {
        matchesCat = (item.areas || []).includes('EVALUACIÓN CLÍNICA') || (item.categories || []).some(c => c.toLowerCase().includes('evaluación'));
      } else if (this.currentCategory === 'evaluacion-riesgo') {
        matchesCat = (item.areas || []).includes('EVALUACIÓN DE RIESGO') || (item.categories || []).some(c => c.toLowerCase().includes('evaluación de riesgo')) || (item.categories || []).some(c => c.toLowerCase().includes('riesgo'));
      } else if (this.currentCategory === 'tests') {
        matchesCat = item.isTest || item.category === 'tests' || (item.areas || []).includes('PSICOMETRÍA') ||
          ['tests-psicologicos-anastasi-urbina', 'psicometria-teoria-medida-baremos',
           'evaluacion-interpretacion-perfiles-psicometricos', 'confiabilidad-error-estandar-medicion',
           'evaluacion-estimacion-error-estandar-eem', 'validez-psicometrica-multirrasgo',
           'teoria-respuesta-item-tri'].includes(item.id);
      } else {
        matchesCat = item.category === this.currentCategory;
      }
      if (!matchesCat) return false;

      if (!this.currentSearch) return true;
      const normSearch = normalizeStr(this.currentSearch);
      const terms = normSearch.split(/\\s+/).filter(Boolean);
      if (terms.length === 0) return true;
      // Multi-word AND: every term must appear somewhere in the haystack
      const hay = item._searchHaystack || '';
      // Exact match first
      if (terms.every(t => hay.includes(t))) return true;
      // Fuzzy fallback: allow 1 edit distance for terms >= 4 chars
      return terms.every(t => {
        if (t.length < 4) return hay.includes(t);
        // Check if any word in haystack is within edit distance 1
        const words = hay.split(/\\s+/);
        return words.some(w => levenshtein(w, t) <= 1) || hay.includes(t);
      });
    });

    // Alphabetical Sorting Application
    const sortedList = [...filtered];
    if (this.currentSearch && this.currentSort === 'none') {
      // Sort by relevance when searching (without explicit sort)
      const normSearch = normalizeStr(this.currentSearch);
      const terms = normSearch.split(/\\s+/).filter(Boolean);
      const score = (item) => {
        const t = normalizeStr(item.title || '');
        const a = normalizeStr(item.author || '');
        const topics = normalizeStr((item.topics || []).join(' '));
        const hay = item._searchHaystack || '';
        let s = 0;
        for (const term of terms) {
          if (t.includes(term)) s += 10;
          if (a.includes(term)) s += 5;
          if (topics.includes(term)) s += 3;
          if (hay.includes(term)) s += 1;
        }
        // Bonus for exact full match in title
        if (t.includes(normSearch)) s += 20;
        return s;
      };
      sortedList.sort((a, b) => score(b) - score(a) || a.title.localeCompare(b.title, 'es', { sensitivity: 'base', numeric: true }));
    } else if (this.currentSort === 'asc') {
      sortedList.sort((a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base', numeric: true }));
    } else if (this.currentSort === 'desc') {
      sortedList.sort((a, b) => b.title.localeCompare(a.title, 'es', { sensitivity: 'base', numeric: true }));
    }

    // Update count badge
    if (this.countBadge) {
      const count = sortedList.length;
      this.countBadge.textContent = `${count} ${count === 1 ? 'recurso disponible' : 'recursos disponibles'}`;
    }

    if (sortedList.length === 0) {
      this.cardsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 3rem 1.5rem; text-align: center; background: rgba(255,255,255,0.7); border-radius: 20px; border: 1px dashed rgba(0,0,0,0.1);">
          <span style="font-size: 2.2rem; display: block; margin-bottom: 0.75rem;">🔍</span>
          <strong style="font-size: 1.1rem; color: var(--text-primary); display: block; margin-bottom: 0.35rem;">No se encontraron libros</strong>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin: 0 0 1rem 0;">No hay resultados para "${this.currentSearch}".\n          <p style="font-size: 0.8rem; color: var(--text-tertiary); margin: 0 0 1rem 0;">Sugerencias: prueba con t�rminos como <em>depresi�n</em>, <em>memoria</em>, <em>ansiedad</em>, <em>neuropsicolog�a</em>, <em>desarrollo</em>, <em>evaluaci�n</em> o <em>PHQ-9</em>.</p> Intenta con Capponi, Belloch, APIR, Psicopatología o Semiología.</p>
          <button type="button" class="btn-row-action" id="btn-empty-clear-search">Limpiar Búsqueda</button>
        </div>
      `;
      const btnClear = document.getElementById('btn-empty-clear-search');
      if (btnClear) {
        btnClear.addEventListener('click', () => {
          if (this.searchInput) this.searchInput.value = '';
          this.currentSearch = '';
          if (this.searchClear) this.searchClear.style.display = 'none';
          this.render();
        });
      }
      return;
    }

    // Dictionary-style definition for the search term
    let definitionHtml = '';
    if (this.currentSearch) {
      const dictEntry = getDictionaryDefinition(this.currentSearch);
      if (dictEntry) {
        const sensesHtml = (dictEntry.senses || []).map(s => `
          <div class="lib-search-def-sense">
            <span class="lib-search-def-sense-ctx">${this.escapeHtml(s.context)}</span>
            <p>${this.escapeHtml(s.text)}</p>
          </div>
        `).join('');
        const relatedHtml = (dictEntry.related || []).length > 0
          ? `<div class="lib-search-def-related"><span class="lib-search-def-related-label">Términos relacionados:</span> ${dictEntry.related.map(r => `<span class="lib-search-def-tag">${this.escapeHtml(r)}</span>`).join('')}</div>`
          : '';
        definitionHtml = `
          <div class="lib-search-definition" style="grid-column: 1 / -1;">
            <div class="lib-search-definition-head">
              <span class="lib-search-definition-kicker">📖 Diccionario</span>
              <span class="lib-search-definition-code">${this.escapeHtml(dictEntry.term)}</span>
            </div>
            <h3 class="lib-search-definition-title">${this.escapeHtml(dictEntry.term)}</h3>
            <p class="lib-search-definition-body">${this.escapeHtml(dictEntry.definition)}</p>
            ${sensesHtml ? `<div class="lib-search-def-senses">${sensesHtml}</div>` : ''}
            ${relatedHtml}
          </div>
        `;
      } else if (sortedList.length > 0) {
        // Fallback: show top result summary as before
        const topItem = sortedList[0];
        const defText = topItem.summary || topItem.categoryLabel || '';
        const areasText = (topItem.areas || []).slice(0, 4).join(' · ');
        definitionHtml = `
          <div class="lib-search-definition" style="grid-column: 1 / -1;">
            <div class="lib-search-definition-head">
              <span class="lib-search-definition-kicker">📖 Definición</span>
              <span class="lib-search-definition-code">${this.escapeHtml(topItem.code || '')}</span>
            </div>
            <h3 class="lib-search-definition-title">${this.highlightText(topItem.title)}</h3>
            ${topItem.author ? `<p class="lib-search-definition-author">${this.highlightText(topItem.author)}</p>` : ''}
            ${topItem.categoryLabel ? `<span class="lib-search-definition-cat">${this.escapeHtml(topItem.categoryLabel)}</span>` : ''}
            <p class="lib-search-definition-body">${this.highlightText(defText)}</p>
            ${areasText ? `<div class="lib-search-definition-areas">${areasText.split(' · ').map(a => `<span>${this.escapeHtml(a)}</span>`).join('')}</div>` : ''}
          </div>
        `;
      }
    }

    this.cardsGrid.innerHTML = definitionHtml + sortedList.map(item => {
      const hasCover = Boolean(item.coverImage || item.coverUrl);
      const resolvedCover = hasCover ? LibraryAssetResolver.resolveCoverUrl(item) : '';
      const coverThumbHtml = resolvedCover ? `
        <img src="${resolvedCover}" alt="Portada ${item.title}" class="lib-card-cover-thumb" loading="lazy" onerror="this.style.display='none'" />
      ` : '';

      const isTestItem = Boolean(item.isTest || item.category === 'tests');
      const physicalPdfBtnHtml = (isTestItem && item.pdfUrl) ? `
        <a href="${item.pdfUrl}" download="${item.pdfUrl.split('/').pop()}" class="lib-card-physical-download-btn" title="Descargar test en formato PDF para impresión" onclick="event.stopPropagation()">
          <span class="pdf-pulse-badge"><span class="pdf-red-dot"></span>PDF</span>
          <span>Físico</span>
        </a>
      ` : '';

      const pdfBtnHtml = item.pdfUrl ? `
        <button type="button" class="lib-btn-read-pdf" data-read-pdf-id="${item.id}" title="Leer en lector nativo de PDF">
          <span>📖</span>
          <span>Leer PDF</span>
        </button>
      ` : '';

      const areasBadgesHtml = (item.areas && item.areas.length > 0) ? item.areas.map(a => `
        <span class="lib-card-area-tag">ÁREA: ${a}</span>
      `).join('') : '';

      const topicsBadgesHtml = (item.topics && item.topics.length > 0) ? `
        <div class="lib-card-topics-wrap">
          ${item.topics.slice(0, 4).map(t => `<span class="lib-topic-chip">${t}</span>`).join('')}
          ${item.topics.length > 4 ? `<span class="lib-topic-chip more">+${item.topics.length - 4} temas más</span>` : ''}
        </div>
      ` : '';

      return `
        <article class="lib-resource-card" data-resource-id="${item.id}">
          <div>
            ${coverThumbHtml}
            <div class="lib-card-top">
              <div class="lib-card-tag-group">
                <span class="lib-card-type-pill">${item.isBook ? '📚 LIBRO' : item.categoryLabel}</span>
                ${areasBadgesHtml}
              </div>
              <span class="lib-card-code">${item.code}</span>
            </div>
            <h3 class="lib-card-title">${this.highlightText(item.title)}</h3>
            <p class="lib-card-author">${this.highlightText(item.author)}</p>
            ${item.academicAffiliation ? `<p class="lib-card-affiliation">${item.academicAffiliation}</p>` : ''}
            ${item.isClinicalEntity && item.summary.includes('\n') 
              ? `<div class="lib-card-specs-box">${item.summary.split('\n').map(line => {
                  const idx = line.indexOf(':');
                  if (idx > -1) {
                    const label = line.slice(0, idx);
                    const text = line.slice(idx + 1);
                    return `<div class="lib-card-spec-line"><strong>${label}:</strong><span>${text}</span></div>`;
                  }
                  return `<div class="lib-card-spec-line">${line}</div>`;
                }).join('')}</div>` 
              : `<p class="lib-card-desc">${this.highlightText(item.summary)}</p>`}
            ${topicsBadgesHtml}
          </div>
          <div class="lib-card-footer">
            <span style="font-size: 0.78rem; font-weight: 700; color: var(--text-tertiary);">${item.badge}</span>
            <div style="display: flex; gap: 0.45rem; align-items: center; flex-wrap: wrap;">
              ${physicalPdfBtnHtml}
              ${pdfBtnHtml}
              <button type="button" class="lib-btn-inspect" data-inspect-id="${item.id}">
                <span>${item.isTest ? 'Abrir Test Digital' : (item.isEvaluationProtocol ? 'Explorar Protocolo' : (item.isClinicalEntity ? 'Ver Contenido' : 'Explorar Ficha'))}</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  openResourceModal(id) {
    const item = LIBRARY_CATALOG.find(x => x.id === id);
    if (!item || !this.modal) return;

    this.currentInspectedResource = item;

    if (this.modalTitle) this.modalTitle.textContent = item.title;
    if (this.modalBadge) this.modalBadge.textContent = item.badge;
    if (this.modalIcon) this.modalIcon.textContent = item.icon;

    const modalCard = this.modal.querySelector('.library-preview-card');
    if (modalCard) {
      modalCard.classList.toggle('is-book', Boolean(item.coverImage));
    }

    // Toggle modal footer PDF button
    if (this.btnModalOpenPdf) {
      if (item.pdfUrl) {
        this.btnModalOpenPdf.style.display = 'inline-flex';
        this.btnModalOpenPdf.textContent = `📖 Leer en Lector PDF Nativo`;
      } else {
        this.btnModalOpenPdf.style.display = 'none';
      }
    }

    if (this.modalContent) {
      const d = item.details || {};

      if (ADDITIONAL_DOCS_HTML[item.id]) {
        this.modalContent.innerHTML = ADDITIONAL_DOCS_HTML[item.id]();
        setupAdditionalModalListeners(item.id, this.modalContent, this);
      } else if (item.id === 'la-memoria') {
        this.modalContent.innerHTML = getMemoryDocHtml();
        const btnGotoEval = this.modalContent.querySelector('#btn-goto-memory-eval');
        if (btnGotoEval) {
          btnGotoEval.addEventListener('click', () => {
            this.openResourceModal('evaluacion-trastorno-memoria');
          });
        }
        // Jump buttons to books
        this.modalContent.querySelectorAll('[data-book-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            const bookId = btn.getAttribute('data-book-id');
            const page = parseInt(btn.getAttribute('data-page'), 10) || 1;
            const book = LIBRARY_CATALOG.find(x => x.id === bookId);
            if (book) {
              this.closeModal();
              this.openPdfReader(book, page);
            }
          });
        });
      } else if (item.id === 'evaluacion-trastorno-memoria') {
        this.modalContent.innerHTML = getMemoryEvaluationDocHtml();
        const btnBackDef = this.modalContent.querySelector('#btn-back-memory-def');
        if (btnBackDef) {
          btnBackDef.addEventListener('click', () => {
            this.openResourceModal('la-memoria');
          });
        }
        const btnBottomBackDef = this.modalContent.querySelector('#btn-bottom-back-memory-def');
        if (btnBottomBackDef) {
          btnBottomBackDef.addEventListener('click', () => {
            this.openResourceModal('la-memoria');
          });
        }
        // Jump buttons to books
        this.modalContent.querySelectorAll('[data-book-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            const bookId = btn.getAttribute('data-book-id');
            const page = parseInt(btn.getAttribute('data-page'), 10) || 1;
            const book = LIBRARY_CATALOG.find(x => x.id === bookId);
            if (book) {
              this.closeModal();
              this.openPdfReader(book, page);
            }
          });
        });
      } else if (item.id === 'la-orientacion') {
        this.modalContent.innerHTML = getOrientationDocHtml();
        const btnGotoEval = this.modalContent.querySelector('#btn-goto-orientation-eval');
        if (btnGotoEval) {
          btnGotoEval.addEventListener('click', () => {
            this.openResourceModal('evaluacion-trastorno-orientacion');
          });
        }
      } else if (item.id === 'evaluacion-trastorno-orientacion') {
        this.modalContent.innerHTML = getOrientationEvaluationDocHtml();
        const btnBackDef = this.modalContent.querySelector('#btn-back-orientation-def');
        if (btnBackDef) {
          btnBackDef.addEventListener('click', () => {
            this.openResourceModal('la-orientacion');
          });
        }
        const btnBottomBackDef = this.modalContent.querySelector('#btn-bottom-back-def');
        if (btnBottomBackDef) {
          btnBottomBackDef.addEventListener('click', () => {
            this.openResourceModal('la-orientacion');
          });
        }
      } else if (item.id === 'la-conciencia') {
        this.modalContent.innerHTML = getConsciousnessDocHtml();
        const btnGotoEval = this.modalContent.querySelector('#btn-goto-conciencia-eval');
        if (btnGotoEval) {
          btnGotoEval.addEventListener('click', () => {
            this.openResourceModal('evaluacion-trastorno-conciencia');
          });
        }
        // Jump buttons to books
        this.modalContent.querySelectorAll('[data-book-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            const bookId = btn.getAttribute('data-book-id');
            const page = parseInt(btn.getAttribute('data-page'), 10) || 1;
            const book = LIBRARY_CATALOG.find(x => x.id === bookId);
            if (book) {
              this.closeModal();
              this.openPdfReader(book, page);
            }
          });
        });
      } else if (item.id === 'evaluacion-trastorno-conciencia') {
        this.modalContent.innerHTML = getConsciousnessEvaluationDocHtml();
        const btnBackDef = this.modalContent.querySelector('#btn-back-conciencia-def');
        if (btnBackDef) {
          btnBackDef.addEventListener('click', () => {
            this.openResourceModal('la-conciencia');
          });
        }
        const btnBottomBackDef = this.modalContent.querySelector('#btn-bottom-back-conciencia-def');
        if (btnBottomBackDef) {
          btnBottomBackDef.addEventListener('click', () => {
            this.openResourceModal('la-conciencia');
          });
        }
        // Jump buttons to books
        this.modalContent.querySelectorAll('[data-book-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            const bookId = btn.getAttribute('data-book-id');
            const page = parseInt(btn.getAttribute('data-page'), 10) || 1;
            const book = LIBRARY_CATALOG.find(x => x.id === bookId);
            if (book) {
              this.closeModal();
              this.openPdfReader(book, page);
            }
          });
        });
      } else if (item.id === 'la-atencion') {
        this.modalContent.innerHTML = getAttentionDocHtml();
        const btnGotoEval = this.modalContent.querySelector('#btn-goto-attention-eval');
        if (btnGotoEval) {
          btnGotoEval.addEventListener('click', () => {
            this.openResourceModal('evaluacion-trastorno-atencion');
          });
        }
        // Jump buttons to books
        this.modalContent.querySelectorAll('[data-book-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            const bookId = btn.getAttribute('data-book-id');
            const page = parseInt(btn.getAttribute('data-page'), 10) || 1;
            const book = LIBRARY_CATALOG.find(x => x.id === bookId);
            if (book) {
              this.closeModal();
              this.openPdfReader(book, page);
            }
          });
        });
      } else if (item.id === 'evaluacion-trastorno-atencion') {
        this.modalContent.innerHTML = getAttentionEvaluationDocHtml();
        const btnBackDef = this.modalContent.querySelector('#btn-back-attention-def');
        if (btnBackDef) {
          btnBackDef.addEventListener('click', () => {
            this.openResourceModal('la-atencion');
          });
        }
        const btnBottomBackDef = this.modalContent.querySelector('#btn-bottom-back-attention-def');
        if (btnBottomBackDef) {
          btnBottomBackDef.addEventListener('click', () => {
            this.openResourceModal('la-atencion');
          });
        }
        // Jump buttons to books
        this.modalContent.querySelectorAll('[data-book-id]').forEach(btn => {
          btn.addEventListener('click', () => {
            const bookId = btn.getAttribute('data-book-id');
            const page = parseInt(btn.getAttribute('data-page'), 10) || 1;
            const book = LIBRARY_CATALOG.find(x => x.id === bookId);
            if (book) {
              this.closeModal();
              this.openPdfReader(book, page);
            }
          });
        });
      } else if (item.id === 'test-harris-lateralidad') {
        this.modalContent.innerHTML = getHarrisTestDocHtml();
        this.initHarrisDigitalTest(this.modalContent);
      } else if (item.coverImage || item.prologue || item.indexTree) {
        const resolvedCover = (item.coverImage || item.coverUrl) ? LibraryAssetResolver.resolveCoverUrl(item) : '';
        const resolvedPdf = LibraryAssetResolver.resolvePdfUrl(item);
        const coverHtml = resolvedCover ? `
          <div class="lib-book-cover-showcase">
            <img src="${resolvedCover}" alt="Portada de ${item.title}" class="book-cover-img" onerror="this.style.display='none'" />
            <div class="book-showcase-meta">
              <div class="modal-areas-row">
                <span class="modal-type-pill">📚 LIBRO DE TEXTO CLÍNICO</span>
                ${(item.areas || []).map(a => `<span class="modal-area-pill">🧬 ÁREA: ${a}</span>`).join('')}
              </div>
              <h3 class="book-showcase-title">${item.title}</h3>
              <p class="book-showcase-author">${item.author}</p>
              ${item.academicAffiliation ? `<p class="book-showcase-affiliation">${item.academicAffiliation}</p>` : ''}
              <div style="margin-top: 0.75rem; display: flex; gap: 0.6rem; flex-wrap: wrap; align-items: center;">
                <button type="button" class="primary-gradient-btn" id="btn-showcase-read-pdf" style="padding: 0.65rem 1.4rem; font-size: 0.86rem;">
                  📖 Abrir Lector Nativo de PDF (${item.badge ? (item.badge.split('•')[1]?.trim() || item.badge) : 'Documento Completo'})
                </button>
                <a href="${resolvedPdf}" download="${item.title}.pdf" class="btn-row-action" style="padding: 0.6rem 1rem; text-decoration: none; display: inline-flex; align-items: center; gap: 0.35rem;">
                  ⬇ Descargar PDF
                </a>
              </div>
            </div>
          </div>
        ` : '';

        const areasHtml = item.areas && item.areas.length > 0 ? `
          <div style="margin-top: 0.35rem;">
            <h4 class="preview-section-title">Áreas de Especialidad</h4>
            <div class="modal-areas-row">
              ${item.areas.map(a => `<span class="modal-area-pill">🧬 ÁREA: ${a}</span>`).join('')}
            </div>
          </div>
        ` : '';

        const topicsHtml = item.topics && item.topics.length > 0 ? `
          <div style="margin-top: 0.35rem;">
            <h4 class="preview-section-title">Ejes Temáticos y Contenidos que Abarca (Índice General)</h4>
            <div class="book-categories-wrap">
              ${item.topics.map(t => `<span class="book-category-pill">📌 ${t}</span>`).join('')}
            </div>
          </div>
        ` : '';

        const prologueHtml = item.prologue ? `
          <div class="book-prologue-card">
            <div class="book-prologue-header">
              <h4 class="book-prologue-title">📜 Prólogo de la Obra</h4>
              <span class="book-prologue-author">${item.prologue.author} • ${item.prologue.date}</span>
            </div>
            <div class="book-prologue-body">
              ${item.prologue.paragraphs.map(p => `<p class="book-prologue-p">${p}</p>`).join('')}
            </div>
          </div>
        ` : '';

        const indexHtml = item.indexTree && item.indexTree.length > 0 ? `
          <h4 class="preview-section-title">Índice General del Texto (Navegación Interactiva al Lector PDF)</h4>
          <div class="book-index-tree">
            ${item.indexTree.map(part => `
              <div class="book-index-part">
                <div class="book-index-part-title">
                  <span>${part.part}</span>
                  ${part.page ? `<button type="button" class="book-page-jump-btn" data-jump-page="${part.page}">Ir a Pág. ${part.page} →</button>` : ''}
                </div>
                ${part.items ? part.items.map(it => `
                  <div>
                    <div class="book-index-item">
                      <span>${it.title}</span>
                      ${it.page ? `<button type="button" class="book-page-jump-btn" data-jump-page="${it.page}">Pág. ${it.page} →</button>` : ''}
                    </div>
                    ${it.subs ? it.subs.map(sub => `
                      <div class="book-index-subitem">
                        <span>${sub.title}</span>
                        ${sub.page ? `<button type="button" class="book-page-jump-btn" data-jump-page="${sub.page}">Pág. ${sub.page} →</button>` : ''}
                      </div>
                    `).join('') : ''}
                  </div>
                `).join('') : ''}
              </div>
            `).join('')}
          </div>
        ` : '';

        this.modalContent.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 0.85rem;">
            ${coverHtml}
            ${areasHtml}
            ${topicsHtml}

            <p style="font-size: 0.92rem; color: var(--text-primary); line-height: 1.6; margin: 0.35rem 0;">
              ${item.summary}
            </p>

            ${prologueHtml}
            ${indexHtml}

            <div style="margin-top: 0.65rem; padding: 1rem 1.2rem; background: rgba(59, 130, 246, 0.08); border-left: 3px solid #3b82f6; border-radius: 0 14px 14px 0;">
              <strong style="font-size: 0.82rem; text-transform: uppercase; color: #1d4ed8; display: block; margin-bottom: 0.25rem; letter-spacing: 0.04em;">Recomendación Clínica PsiOS</strong>
              <p style="font-size: 0.86rem; color: var(--text-primary); line-height: 1.55; margin: 0;">
                ${d.clinicalGuidance || 'Lectura formativa imprescindible para la discriminación fenomenológica exacta de síntomas y cuadros psiquiátricos.'}
              </p>
            </div>
          </div>
        `;

        // Bind jump buttons to open the PDF reader at that exact page
        const jumpBtns = this.modalContent.querySelectorAll('[data-jump-page]');
        jumpBtns.forEach(btn => {
          btn.addEventListener('click', () => {
            const page = parseInt(btn.getAttribute('data-jump-page'), 10) || 1;
            this.closeModal();
            this.openPdfReader(item, page);
          });
        });

        const showcaseReadBtn = document.getElementById('btn-showcase-read-pdf');
        if (showcaseReadBtn) {
          showcaseReadBtn.addEventListener('click', () => {
            this.closeModal();
            this.openPdfReader(item, 1);
          });
        }
      } else {
        // Standard diagnostic manual / test inspection
        let sectionsHtml = '';
        if (d.keySections && d.keySections.length > 0) {
          sectionsHtml = `
            <h4 class="preview-section-title">Estructura y Dimensiones Evaluadas</h4>
            <div class="preview-pill-list">
              ${d.keySections.map(s => `<span class="preview-pill-item">${s}</span>`).join('')}
            </div>
          `;
        }

        let scoringHtml = '';
        if (d.scoringTable) {
          scoringHtml = `
            <h4 class="preview-section-title">Puntos de Corte y Baremos Clínicos</h4>
            <p style="font-size: 0.84rem; color: var(--text-primary); background: rgba(0,0,0,0.03); padding: 0.75rem 1rem; border-radius: 12px; margin-bottom: 0.75rem; font-weight: 600;">
              ${d.scoringTable}
            </p>
          `;
        }

        this.modalContent.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 0.65rem;">
            <p style="font-size: 0.92rem; color: var(--text-primary); line-height: 1.6; margin: 0;">
              ${item.summary}
            </p>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem; padding: 0.9rem; background: rgba(255,255,255,0.7); border: 1px solid rgba(0,0,0,0.05); border-radius: 14px;">
              <div>
                <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--text-tertiary); display: block;">Autoría</span>
                <strong style="font-size: 0.85rem; color: var(--text-primary);">${item.author}</strong>
              </div>
              ${d.edition ? `
              <div>
                <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--text-tertiary); display: block;">Edición / Versión</span>
                <strong style="font-size: 0.85rem; color: var(--text-primary);">${d.edition}</strong>
              </div>` : ''}
              ${d.duration ? `
              <div>
                <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--text-tertiary); display: block;">Tiempo de Aplicación</span>
                <strong style="font-size: 0.85rem; color: var(--text-primary);">${d.duration}</strong>
              </div>` : ''}
            </div>

            ${scoringHtml}
            ${sectionsHtml}

            <div style="margin-top: 0.5rem; padding: 0.95rem 1.1rem; background: rgba(59, 130, 246, 0.08); border-left: 3px solid #3b82f6; border-radius: 0 12px 12px 0;">
              <strong style="font-size: 0.8rem; text-transform: uppercase; color: #1d4ed8; display: block; margin-bottom: 0.2rem; letter-spacing: 0.04em;">Recomendación Clínica PsiOS</strong>
              <p style="font-size: 0.85rem; color: var(--text-primary); line-height: 1.5; margin: 0;">
                ${d.clinicalGuidance || 'Utilizar como respaldo formal contrastando con la entrevista clínica inicial.'}
              </p>
            </div>
          </div>
        `;
      }
    }

    // Widgets de evaluación puntuables (C-SSRS, Y-BOCS, MMSE, GCS, CAM, CAGE, LSAS, SAS/BARS, alfa de Cronbach)
    if (this.modalContent) {
      injectAssessmentWidget(item.id, this.modalContent, window.psiosClinic || this);
    }

    // Tests digitales con formulario propio, cálculo y PDF (PHQ-9, GAD-7, etc.)
    if (this.modalContent && item.digitalTestId) {
      injectDigitalTest(item.id, this.modalContent, window.psiosClinic || this);
    }

    // Listener universal para todos los botones de salto a libros con data-book-id
    if (this.modalContent) {
      this.modalContent.querySelectorAll('[data-book-id]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const bookId = btn.getAttribute('data-book-id');
          const page = parseInt(btn.getAttribute('data-page'), 10) || 1;
          const catalog = LIBRARY_CATALOG || [];
          const book = catalog.find(x => x.id === bookId);
          if (book) {
            this.closeModal();
            this.openPdfReader(book, page);
          }
        });
      });
    }

    this.modal.classList.add('active');
    this.modal.setAttribute('aria-hidden', 'false');
  }

  closeModal() {
    if (!this.modal) return;
    this.modal.classList.remove('active');
    this.modal.setAttribute('aria-hidden', 'true');
  }

  // --- NATIVE PDF READER ENGINE (PDF.js High-DPI Canvas & Vector Navigation) ---
  async getPdfJsLib() {
    if (!this.pdfjsLib) {
      this.pdfjsLib = await import('pdfjs-dist');
      if (typeof window !== 'undefined') {
        const basePath = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) ? import.meta.env.BASE_URL : './';
        this.pdfjsLib.GlobalWorkerOptions.workerSrc = `${basePath.replace(/\/+$/, '')}/pdf.worker.min.mjs`;
      }
    }
    return this.pdfjsLib;
  }

  async openPdfReader(book, targetPage = 1) {
    if (!this.pdfModal || !book) return;
    this.currentPdfBook = book;
    this.currentPage = targetPage;

    // Pause 3D renderer to free GPU during reading
    window.psios3D?.pause();

    if (this.pdfTitle) this.pdfTitle.textContent = book.title;
    if (this.pdfAuthor) this.pdfAuthor.textContent = book.author;
    if (this.pdfPagesTag) this.pdfPagesTag.textContent = book.badge ? (book.badge.split('•')[1]?.trim() || book.badge) : 'Documento';

    // Resolves local path in desktop (0-cloud query) or cloud URL for web
    const resolvedUrl = LibraryAssetResolver.resolvePdfUrl(book);
    const encodedPdf = resolvedUrl;
    if (this.btnPdfExternalTab) {
      this.btnPdfExternalTab.href = encodedPdf;
    }
    if (this.btnPdfDownload) {
      this.btnPdfDownload.href = encodedPdf;
      this.btnPdfDownload.setAttribute('download', `${book.title}.pdf`);
    }

    this.populatePdfChapters(book);

    this.pdfModal.classList.add('active');
    this.pdfModal.setAttribute('aria-hidden', 'false');

    if (!this.pdfDoc || this.pdfDocUrl !== resolvedUrl) {
      await this.loadPdfDocument(resolvedUrl);
    }

    this.jumpPdfToPage(targetPage);
    this.showSwipeHint();
  }

  populatePdfChapters(book) {
    if (!this.pdfChapterSelect) return;
    if (book.chapters && book.chapters.length > 0) {
      this.pdfChapterSelect.innerHTML = book.chapters.map(c => `
        <option value="${c.page}">${c.title}</option>
      `).join('');
    }
  }

  async loadPdfDocument(url) {
    if (this.pdfLoading) {
      this.pdfLoading.style.display = 'inline-flex';
      if (this.pdfLoadingText) this.pdfLoadingText.textContent = 'Cargando lector y documento...';
    }
    try {
      this.pdfDocUrl = url;
      const pdfjs = await this.getPdfJsLib();
      const basePath = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) ? import.meta.env.BASE_URL : './';
      const loadingTask = pdfjs.getDocument({
        url,
        standardFontDataUrl: `${basePath.replace(/\/+$/, '')}/standard_fonts/`
      });
      this.pdfDoc = await loadingTask.promise;
      this.totalPages = this.pdfDoc.numPages || 234;
      if (this.pdfPageInput) {
        this.pdfPageInput.max = this.totalPages;
      }
      if (this.pdfPageTotalLabel) {
        this.pdfPageTotalLabel.textContent = `/ ${this.totalPages}`;
      }
    } catch (err) {
      console.error('Error cargando documento PDF con PDF.js:', err);
      if (this.pdfStatusText) {
        this.pdfStatusText.textContent = `Aviso: ${err.message || 'Error al procesar PDF'}`;
      }
    } finally {
      if (this.pdfLoading) {
        this.pdfLoading.style.display = 'none';
      }
    }
  }

  jumpPdfToPage(targetPage, direction = null) {
    const page = Math.max(1, Math.min(this.totalPages, targetPage));
    const isDifferent = page !== this.currentPage;
    this.currentPage = page;

    if (this.pdfPageInput) {
      this.pdfPageInput.value = page;
    }

    if (this.pdfStatusText) {
      this.pdfStatusText.textContent = `Documento: ${this.currentPdfBook?.title || 'Documento'} (${this.currentPdfBook?.author || ''}) • Página ${page} de ${this.totalPages}`;
    }

    if (this.pdfChapterSelect) {
      const options = Array.from(this.pdfChapterSelect.options);
      let closestVal = options[0]?.value;
      for (const opt of options) {
        const val = parseInt(opt.value, 10);
        if (val <= page) {
          closestVal = opt.value;
        }
      }
      if (closestVal) this.pdfChapterSelect.value = closestVal;
    }

    // Smooth page flip slide animation
    if (direction && this.pdfCanvas && isDifferent) {
      this.pdfCanvas.classList.remove('flip-anim-next', 'flip-anim-prev');
      void this.pdfCanvas.offsetWidth;
      this.pdfCanvas.classList.add(direction === 'next' ? 'flip-anim-next' : 'flip-anim-prev');
      setTimeout(() => {
        if (this.pdfCanvas) {
          this.pdfCanvas.classList.remove('flip-anim-next', 'flip-anim-prev');
        }
      }, 260);
    }

    this.renderPage(page);
  }

  async renderPage(pageNum) {
    if (!this.pdfDoc || !this.pdfCanvas) return;

    if (this.isRendering) {
      this.pendingPage = pageNum;
      if (this.renderTask) {
        try { this.renderTask.cancel(); } catch (e) {}
      }
      return;
    }

    this.isRendering = true;
    if (this.pdfLoading) {
      this.pdfLoading.style.display = 'inline-flex';
      if (this.pdfLoadingText) this.pdfLoadingText.textContent = `Página ${pageNum} cargando...`;
    }

    try {
      const page = await this.pdfDoc.getPage(pageNum);
      // Clean up previous page object from RAM/VRAM
      if (this.activePdfPage && this.activePdfPage !== page) {
        try { this.activePdfPage.cleanup(); } catch (e) {}
      }
      this.activePdfPage = page;

      const canvas = this.pdfCanvas;
      const ctx = canvas.getContext('2d', { alpha: false });

      const scale = (this.currentZoom / 100);
      const viewport = page.getViewport({ scale });

      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      ctx.save();
      ctx.scale(dpr, dpr);

      const renderContext = {
        canvasContext: ctx,
        viewport: viewport
      };

      this.renderTask = page.render(renderContext);
      await this.renderTask.promise;
      ctx.restore();

      if (this.pdfZoomBadge) {
        this.pdfZoomBadge.textContent = `${this.currentZoom}%`;
      }

      if (this.pdfViewport) {
        this.pdfViewport.scrollTop = 0;
      }
    } catch (err) {
      if (err?.name !== 'RenderingCancelledException') {
        console.error('Error renderizando página PDF:', err);
      }
    } finally {
      this.isRendering = false;
      if (this.pdfLoading) {
        this.pdfLoading.style.display = 'none';
      }
      if (this.pendingPage !== null) {
        const next = this.pendingPage;
        this.pendingPage = null;
        this.renderPage(next);
      }
    }
  }

  changeZoom(deltaPercent) {
    const nextZoom = Math.max(50, Math.min(250, this.currentZoom + deltaPercent));
    if (nextZoom !== this.currentZoom) {
      this.currentZoom = nextZoom;
      this.renderPage(this.currentPage);
    }
  }

  fitWidth() {
    if (!this.pdfDoc || !this.pdfViewport) return;
    this.pdfDoc.getPage(this.currentPage).then(page => {
      const baseVp = page.getViewport({ scale: 1.0 });
      const availableW = Math.max(400, this.pdfViewport.clientWidth - 80);
      const fitScale = availableW / baseVp.width;
      this.currentZoom = Math.round(fitScale * 100);
      this.renderPage(this.currentPage);
    });
  }

  closePdfReader() {
    if (!this.pdfModal) return;
    this.pdfModal.classList.remove('active');
    this.pdfModal.setAttribute('aria-hidden', 'true');
    const card = this.pdfModal.querySelector('.pdf-reader-modal-card');
    if (card) card.classList.remove('is-fullscreen');
    if (this.btnPdfFullscreen) this.btnPdfFullscreen.textContent = '⛶';
    if (this.renderTask) {
      try { this.renderTask.cancel(); } catch (e) {}
    }
    // Release active page memory and clear raster bitmap buffer
    if (this.activePdfPage) {
      try { this.activePdfPage.cleanup(); } catch (e) {}
      this.activePdfPage = null;
    }
    if (this.pdfCanvas) {
      this.pdfCanvas.width = 1;
      this.pdfCanvas.height = 1;
    }
    clearTimeout(this.swipeHintTimeout);
    this.dismissSwipeHint();
    this.currentPdfBook = null;

    // Auto-resume 3D visual engine if returning to Welcome/Splash view
    const appEl = document.getElementById('app');
    if (appEl && !appEl.classList.contains('workspace-mode-active')) {
      window.psios3D?.resume();
    }
  }

  setupTouchSwipeGestures() {
    if (!this.pdfViewport) return;

    // Mobile / Tablet touch events for horizontal page flipping
    this.pdfViewport.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
      this.touchStartTime = Date.now();
      this.isTouchSwiping = false;
    }, { passive: true });

    this.pdfViewport.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1 || this.touchStartX === null) return;
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const diffX = currentX - this.touchStartX;
      const diffY = currentY - this.touchStartY;

      // Discriminate between vertical scrolling and horizontal swipe
      if (!this.isTouchSwiping) {
        if (Math.abs(diffY) > Math.abs(diffX) * 1.15) {
          // Dominant vertical gesture: allow native container scroll
          return;
        }
        if (Math.abs(diffX) > 14 && Math.abs(diffX) > Math.abs(diffY) * 1.2) {
          this.isTouchSwiping = true;
          this.dismissSwipeHint();
        }
      }

      if (this.isTouchSwiping && this.pdfCanvas) {
        // Elastic resistance translation during finger drag
        const clampedX = Math.max(-90, Math.min(90, diffX * 0.45));
        this.pdfCanvas.classList.add('touch-swiping');
        this.pdfCanvas.style.transform = `translateX(${clampedX}px)`;
      }
    }, { passive: true });

    const handleTouchEnd = (e) => {
      if (this.pdfCanvas) {
        this.pdfCanvas.classList.remove('touch-swiping');
        this.pdfCanvas.style.transform = '';
      }

      if (this.isTouchSwiping && e.changedTouches && e.changedTouches.length > 0) {
        const finalX = e.changedTouches[0].clientX;
        const diffX = finalX - this.touchStartX;
        const elapsed = Math.max(1, Date.now() - this.touchStartTime);
        const velocity = Math.abs(diffX) / elapsed;

        this.dismissSwipeHint();

        // 45px drag threshold OR 25px fast flick
        if (diffX < -45 || (diffX < -25 && velocity > 0.3)) {
          // Swiped left -> Next page
          if (this.currentPage < this.totalPages) {
            this.jumpPdfToPage(this.currentPage + 1, 'next');
          }
        } else if (diffX > 45 || (diffX > 25 && velocity > 0.3)) {
          // Swiped right -> Previous page
          if (this.currentPage > 1) {
            this.jumpPdfToPage(this.currentPage - 1, 'prev');
          }
        }
      }

      this.touchStartX = null;
      this.touchStartY = null;
      this.isTouchSwiping = false;
    };

    this.pdfViewport.addEventListener('touchend', handleTouchEnd, { passive: true });
    this.pdfViewport.addEventListener('touchcancel', () => {
      if (this.pdfCanvas) {
        this.pdfCanvas.classList.remove('touch-swiping');
        this.pdfCanvas.style.transform = '';
      }
      this.touchStartX = null;
      this.touchStartY = null;
      this.isTouchSwiping = false;
    }, { passive: true });
  }

  showSwipeHint() {
    if (!this.pdfTouchHint) return;
    this.pdfTouchHint.classList.remove('fade-out');
    clearTimeout(this.swipeHintTimeout);
    this.swipeHintTimeout = setTimeout(() => {
      this.dismissSwipeHint();
    }, 4500);
  }

  dismissSwipeHint() {
    if (this.pdfTouchHint && !this.pdfTouchHint.classList.contains('fade-out')) {
      this.pdfTouchHint.classList.add('fade-out');
    }
  }

  initHarrisDigitalTest(container) {
    if (!container) return;

    // State for 26 items: { [itemId]: 'D' | 'I' | 'A' | null }
    const state = {};
    for (let i = 1; i <= 26; i++) state[i] = null;

    const optButtons = container.querySelectorAll('.harris-opt-btn');
    const noteInputs = container.querySelectorAll('.harris-item-note-input');
    const progressEl = container.querySelector('#harris-progress-label');
    const segManoGrade = container.querySelector('#harris-seg-mano-grade');
    const segManoCounts = container.querySelector('#harris-seg-mano-counts');
    const segOjoGrade = container.querySelector('#harris-seg-ojo-grade');
    const segOjoCounts = container.querySelector('#harris-seg-ojo-counts');
    const segPieGrade = container.querySelector('#harris-seg-pie-grade');
    const segPieCounts = container.querySelector('#harris-seg-pie-counts');
    const segOidoGrade = container.querySelector('#harris-seg-oido-grade');
    const segOidoCounts = container.querySelector('#harris-seg-oido-counts');
    const formulaDisplay = container.querySelector('#harris-formula-display');
    const diagBadge = container.querySelector('#harris-diag-badge');
    const diagDesc = container.querySelector('#harris-diag-desc');
    const btnCopy = container.querySelector('#btn-harris-copy-report');
    const btnReset = container.querySelector('#btn-harris-reset');
    const btnPrint = container.querySelector('#btn-harris-print');

    const updateCalculations = () => {
      const countMano = { D: 0, I: 0, A: 0, total: 0 };
      const countPie = { D: 0, I: 0, A: 0, total: 0 };
      const countOjo = { D: 0, I: 0, A: 0, total: 0 };
      const countOido = { D: 0, I: 0, A: 0, total: 0 };

      for (let i = 1; i <= 10; i++) {
        const val = state[i];
        if (val) { countMano[val]++; countMano.total++; }
      }
      for (let i = 11; i <= 20; i++) {
        const val = state[i];
        if (val) { countPie[val]++; countPie.total++; }
      }
      for (let i = 21; i <= 23; i++) {
        const val = state[i];
        if (val) { countOjo[val]++; countOjo.total++; }
      }
      for (let i = 24; i <= 26; i++) {
        const val = state[i];
        if (val) { countOido[val]++; countOido.total++; }
      }

      const totalAnswered = countMano.total + countPie.total + countOjo.total + countOido.total;

      // Calculate grades:
      // Mano (10 items): 10 D -> D; 7-9 D -> d; 10 I -> I; 7-9 I -> i; else -> A
      let gradeMano = '-';
      if (countMano.total > 0) {
        if (countMano.D === 10) gradeMano = 'D';
        else if (countMano.D >= 7) gradeMano = 'd';
        else if (countMano.I === 10) gradeMano = 'I';
        else if (countMano.I >= 7) gradeMano = 'i';
        else if (countMano.total === 10) gradeMano = 'A';
        else gradeMano = countMano.D > countMano.I ? 'd?' : (countMano.I > countMano.D ? 'i?' : 'A?');
      }

      // Pie (10 items)
      let gradePie = '-';
      if (countPie.total > 0) {
        if (countPie.D === 10) gradePie = 'D';
        else if (countPie.D >= 7) gradePie = 'd';
        else if (countPie.I === 10) gradePie = 'I';
        else if (countPie.I >= 7) gradePie = 'i';
        else if (countPie.total === 10) gradePie = 'A';
        else gradePie = countPie.D > countPie.I ? 'd?' : (countPie.I > countPie.D ? 'i?' : 'A?');
      }

      // Ojo (3 items): 3 D -> D; 2 D -> d; 3 I -> I; 2 I -> i; else -> A
      let gradeOjo = '-';
      if (countOjo.total > 0) {
        if (countOjo.D === 3) gradeOjo = 'D';
        else if (countOjo.D === 2) gradeOjo = 'd';
        else if (countOjo.I === 3) gradeOjo = 'I';
        else if (countOjo.I === 2) gradeOjo = 'i';
        else if (countOjo.total === 3) gradeOjo = 'A';
        else gradeOjo = countOjo.D > countOjo.I ? 'd?' : (countOjo.I > countOjo.D ? 'i?' : 'A?');
      }

      // Oído (3 items): 3 D -> D; 2 D -> d; 3 I -> I; 2 I -> i; else -> A
      let gradeOido = '-';
      if (countOido.total > 0) {
        if (countOido.D === 3) gradeOido = 'D';
        else if (countOido.D === 2) gradeOido = 'd';
        else if (countOido.I === 3) gradeOido = 'I';
        else if (countOido.I === 2) gradeOido = 'i';
        else if (countOido.total === 3) gradeOido = 'A';
        else gradeOido = countOido.D > countOido.I ? 'd?' : (countOido.I > countOido.D ? 'i?' : 'A?');
      }

      // Update UI
      if (progressEl) progressEl.textContent = `${totalAnswered} / 26 ítems evaluados (${Math.round((totalAnswered / 26) * 100)}%)`;
      if (segManoGrade) segManoGrade.textContent = gradeMano;
      if (segManoCounts) segManoCounts.textContent = `D: ${countMano.D} | I: ${countMano.I} | A: ${countMano.A}`;
      if (segOjoGrade) segOjoGrade.textContent = gradeOjo;
      if (segOjoCounts) segOjoCounts.textContent = `D: ${countOjo.D} | I: ${countOjo.I} | A: ${countOjo.A}`;
      if (segPieGrade) segPieGrade.textContent = gradePie;
      if (segPieCounts) segPieCounts.textContent = `D: ${countPie.D} | I: ${countPie.I} | A: ${countPie.A}`;
      if (segOidoGrade) segOidoGrade.textContent = gradeOido;
      if (segOidoCounts) segOidoCounts.textContent = `D: ${countOido.D} | I: ${countOido.I} | A: ${countOido.A}`;

      const formulaStr = `${gradeMano} . ${gradeOjo} . ${gradePie} . ${gradeOido}`;
      if (formulaDisplay) formulaDisplay.textContent = formulaStr;

      // Diagnosis logic
      if (diagBadge && diagDesc) {
        diagBadge.className = 'harris-diag-badge';
        if (totalAnswered === 0) {
          diagBadge.textContent = 'Pendiente de Evaluación';
          diagDesc.textContent = 'Seleccione las respuestas del paciente para calcular la fórmula de dominancia lateral de Harris y su perfil clínico.';
        } else if (totalAnswered < 26) {
          diagBadge.textContent = 'En Progreso';
          diagDesc.textContent = `Completados ${totalAnswered} de 26 ítems. La conclusión definitiva se consolidará al finalizar la batería.`;
        } else {
          // Completed
          const cleanM = gradeMano.replace('?', '');
          const cleanO = gradeOjo.replace('?', '');
          const cleanP = gradePie.replace('?', '');
          const cleanOi = gradeOido.replace('?', '');

          const isPureD = cleanM === 'D' && cleanO === 'D' && cleanP === 'D' && cleanOi === 'D';
          const isPureI = cleanM === 'I' && cleanO === 'I' && cleanP === 'I' && cleanOi === 'I';
          const hasLower = [cleanM, cleanO, cleanP, cleanOi].some(g => g === 'd' || g === 'i');
          const hasAmbi = [cleanM, cleanO, cleanP, cleanOi].some(g => g === 'A');

          const isCrossEyeHand = (cleanM.toUpperCase() === 'D' && cleanO.toUpperCase() === 'I') || (cleanM.toUpperCase() === 'I' && cleanO.toUpperCase() === 'D');
          const isCrossFootHand = (cleanM.toUpperCase() === 'D' && cleanP.toUpperCase() === 'I') || (cleanM.toUpperCase() === 'I' && cleanP.toUpperCase() === 'D');

          if (isPureD) {
            diagBadge.classList.add('status-diestro');
            diagBadge.textContent = 'Diestro Completo (D.D.D.D)';
            diagDesc.textContent = 'Preferencia homogénea diestra en todas las dimensiones corporales (mano, ojo, pie y oído). Adecuada integración interhemisférica sin cruces visomotores.';
          } else if (isPureI) {
            diagBadge.classList.add('status-zurdo');
            diagBadge.textContent = 'Zurdo Completo (I.I.I.I)';
            diagDesc.textContent = 'Preferencia homogénea zurda en todas las dimensiones corporales. Organización neurofuncional armónica del hemisferio derecho.';
          } else if (isCrossEyeHand) {
            diagBadge.classList.add('status-cruzada');
            diagBadge.textContent = 'Lateralidad Cruzada Ojo-Mano';
            diagDesc.textContent = 'Discrepancia entre la dominancia de la mano y del ojo director. Factor de riesgo clínico prioritario para dislexias, dificultades de lectoescritura, inversiones de grafemas y problemas visoespaciales.';
          } else if (isCrossFootHand) {
            diagBadge.classList.add('status-cruzada');
            diagBadge.textContent = 'Lateralidad Cruzada Podal-Manual';
            diagDesc.textContent = 'Discrepancia entre la extremidad superior e inferior. Puede repercutir en el esquema corporal global, equilibrio dinámico y coordinación psicomotriz gruesa.';
          } else if (hasLower) {
            diagBadge.classList.add('status-mal-afirmada');
            diagBadge.textContent = 'Lateralidad Mal Afirmada / Incompleta';
            diagDesc.textContent = 'Presencia de dominancia atenuada o fluctuante en uno o más segmentos. La lateralización se encuentra en consolidación o debilitada. Se desaconseja forzarla y se sugiere estimulación psicomotriz.';
          } else if (hasAmbi) {
            diagBadge.classList.add('status-mixta');
            diagBadge.textContent = 'Lateralidad Mixta o Ambidextrismo';
            diagDesc.textContent = 'Uso indiferenciado o mixto de ambos lados en tareas funcionales. Evaluar si existe dificultad de orientación espacial o fatiga ejecutiva.';
          } else {
            diagBadge.textContent = 'Perfil de Lateralidad Definido';
            diagDesc.textContent = `Fórmula diagnóstica: ${formulaStr}. Se aprecian particularidades en la organización neurofuncional de los segmentos corporales.`;
          }
        }
      }
    };

    // Bind option buttons
    optButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const itemNum = parseInt(btn.getAttribute('data-harris-item'), 10);
        const val = btn.getAttribute('data-val');
        const parentRow = btn.closest('.harris-item-row');

        if (state[itemNum] === val) {
          // Deselect
          state[itemNum] = null;
          btn.classList.remove('is-active-d', 'is-active-i', 'is-active-a');
          if (parentRow) parentRow.classList.remove('is-answered');
        } else {
          state[itemNum] = val;
          const siblings = parentRow ? parentRow.querySelectorAll('.harris-opt-btn') : [];
          siblings.forEach(s => s.classList.remove('is-active-d', 'is-active-i', 'is-active-a'));

          if (val === 'D') btn.classList.add('is-active-d');
          else if (val === 'I') btn.classList.add('is-active-i');
          else if (val === 'A') btn.classList.add('is-active-a');

          if (parentRow) parentRow.classList.add('is-answered');
        }

        updateCalculations();
      });
    });

    // Reset button
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (!confirm('¿Deseas reiniciar todas las respuestas del Test de Harris?')) return;
        for (let i = 1; i <= 26; i++) state[i] = null;
        optButtons.forEach(b => b.classList.remove('is-active-d', 'is-active-i', 'is-active-a'));
        noteInputs.forEach(n => { n.value = ''; });
        container.querySelectorAll('.harris-item-row').forEach(r => r.classList.remove('is-answered'));
        const patientInputs = container.querySelectorAll('.harris-patient-field input');
        patientInputs.forEach(p => { p.value = ''; });
        updateCalculations();
      });
    }

    // Print button
    if (btnPrint) {
      btnPrint.addEventListener('click', () => {
        window.print();
      });
    }

    // Copy report button
    if (btnCopy) {
      btnCopy.addEventListener('click', () => {
        const patientName = container.querySelector('#harris-patient-name')?.value || 'Sin especificar';
        const patientAge = container.querySelector('#harris-patient-age')?.value || 'Sin especificar';
        const evalDate = container.querySelector('#harris-patient-date')?.value || new Date().toLocaleDateString('es-ES');
        const examiner = container.querySelector('#harris-patient-examiner')?.value || 'PsiOS';

        const formStr = formulaDisplay ? formulaDisplay.textContent : '---';
        const diagStr = diagBadge ? diagBadge.textContent : '---';
        const descStr = diagDesc ? diagDesc.textContent : '---';

        const manoCounts = segManoCounts ? segManoCounts.textContent : '';
        const ojoCounts = segOjoCounts ? segOjoCounts.textContent : '';
        const pieCounts = segPieCounts ? segPieCounts.textContent : '';
        const oidoCounts = segOidoCounts ? segOidoCounts.textContent : '';

        const manoG = segManoGrade ? segManoGrade.textContent : '-';
        const ojoG = segOjoGrade ? segOjoGrade.textContent : '-';
        const pieG = segPieGrade ? segPieGrade.textContent : '-';
        const oidoG = segOidoGrade ? segOidoGrade.textContent : '-';

        const notesList = [];
        container.querySelectorAll('.harris-item-row').forEach(row => {
          const num = row.querySelector('.harris-item-num')?.textContent?.trim();
          const text = row.querySelector('.harris-item-text')?.textContent?.trim();
          const note = row.querySelector('.harris-item-note-input')?.value?.trim();
          const ans = state[parseInt(num, 10)] || 'No evaluado';
          if (note || ans !== 'No evaluado') {
            notesList.push(`- Ítem ${num}. ${text} [Resp: ${ans}]${note ? ` -> Nota: ${note}` : ''}`);
          }
        });

        const reportText = `========================================================
TEST DE HARRIS (OBSERVACIÓN DE LA LATERALIDAD)
INFORME DE EVALUACIÓN DIGITAL CLÍNICA - PsiOS
========================================================
PACIENTE: ${patientName}
EDAD / CURSO: ${patientAge}
FECHA DE EVALUACIÓN: ${evalDate}
EVALUADOR/A: ${examiner}

--- RESULTADOS POR DIMENSIÓN ---
1. Dominancia Manual (10 ítems):
   ${manoCounts} | Clasificación: [ ${manoG} ]

2. Dominancia Ocular (3 ítems):
   ${ojoCounts} | Clasificación: [ ${ojoG} ]

3. Dominancia Podal (10 ítems):
   ${pieCounts} | Clasificación: [ ${pieG} ]

4. Dominancia Auditiva (3 ítems):
   ${oidoCounts} | Clasificación: [ ${oidoG} ]

--- FÓRMULA DE HARRIS [ Mano . Ojo . Pie . Oído ] ---
Fórmula: [ ${formStr} ]

--- CONCLUSIÓN DIAGNÓSTICA ---
Diagnóstico: ${diagStr}
Interpretación Clínica:
${descStr}

--- REGISTRO DE ÍTEMS Y OBSERVACIONES CUALITATIVAS ---
${notesList.length > 0 ? notesList.join('\n') : '(Sin observaciones cualitativas registradas)'}
========================================================
Generado por el Sistema PsiOS - Módulo Biblioteca & Psicometría`;

        navigator.clipboard.writeText(reportText).then(() => {
          const origText = btnCopy.innerHTML;
          btnCopy.innerHTML = '<span>✓</span><span>¡Informe Copiado con Éxito!</span>';
          setTimeout(() => {
            btnCopy.innerHTML = origText;
          }, 2500);
        }).catch(err => {
          alert('No se pudo copiar automáticamente: ' + err);
        });
      });
    }

    // Open Native PDF Reader buttons
    const openHarrisPdfReader = () => {
      const book = (window.__LIBRARY_CATALOG_REF || LIBRARY_CATALOG).find(x => x.id === 'test-harris-lateralidad');
      if (book) {
        if (window.psiosLibrary) {
          window.psiosLibrary.closeModal();
          window.psiosLibrary.openPdfReader(book, 1);
        } else if (this && typeof this.openPdfReader === 'function') {
          this.closeModal();
          this.openPdfReader(book, 1);
        }
      }
    };

    const btnOpenTop = container.querySelector('#btn-harris-open-reader-top');
    if (btnOpenTop) btnOpenTop.addEventListener('click', openHarrisPdfReader);

    const btnOpenBottom = container.querySelector('#btn-harris-open-reader-bottom');
    if (btnOpenBottom) btnOpenBottom.addEventListener('click', openHarrisPdfReader);

    // Run initial calculation
    updateCalculations();
  }
}

/* ==========================================================================
   CLINICAL NOTEBOOK & WHITEBOARD ENGINE 2.0 (MODO PIZARRA / CUADERNILLO)
   Soporte avanzado para Stylus/Pen (Apple Pencil, S-Pen, Surface), Touch & Mouse
   Modo Pantalla Completa Inmersivo, Deslizamiento Fluido (Pan & Scroll) y Multi-Hoja
   ========================================================================== */
class ClinicalNotebook {
  constructor(containerEl, options = {}) {
    this.container = containerEl;
    this.canvas = containerEl ? containerEl.querySelector('#sheet-notebook-canvas') : null;
    this.paperWrapper = containerEl ? (containerEl.querySelector('#sheet-notebook-paper-wrapper') || containerEl.querySelector('.notebook-paper-wrapper')) : null;
    if (!this.canvas) return;

    this.options = options;
    this.ctx = this.canvas.getContext('2d');
    this.inkCanvas = document.createElement('canvas');
    this.inkCtx = this.inkCanvas.getContext('2d');

    // Logical dimensions for crisp, resolution-independent vector rendering
    this.logicalWidth = 1000;
    this.paperHeight = 1400; // generous vertical length for detailed notes

    // Multi-page system
    this.pages = [
      {
        id: 1,
        strokes: [],
        redoStack: [],
        paperStyle: 'ruled',
        paperHeight: 1400
      }
    ];
    this.currentPageIndex = 0;

    // Drawing state
    this.tool = 'pen'; // 'pen' | 'highlighter' | 'eraser' | 'pan'
    this.color = '#0f172a'; // clinical carbon ink
    this.size = 3; // stroke width
    this.paperStyle = 'ruled'; // 'ruled' | 'grid' | 'blank' | 'cream'
    this.currentStroke = null;
    this.isDrawing = false;
    this.isPanning = false;
    this.isFullscreen = false;

    // Multi-touch & Gesture tracking
    this.activePointers = new Map();
    this.lastMidpoint = null;

    this.init();
  }

  get strokes() {
    return this.pages[this.currentPageIndex].strokes;
  }

  set strokes(val) {
    this.pages[this.currentPageIndex].strokes = val;
  }

  get redoStack() {
    return this.pages[this.currentPageIndex].redoStack;
  }

  set redoStack(val) {
    this.pages[this.currentPageIndex].redoStack = val;
  }

  getCurrentPage() {
    return this.pages[this.currentPageIndex];
  }

  init() {
    this.bindToolbar();
    this.bindCanvasEvents();
    this.bindScrollEvents();
    this.updatePageIndicator();
    this.resize(true);

    this.resizeHandler = () => {
      this.resize(true);
    };
    window.addEventListener('resize', this.resizeHandler);

    // Fullscreen change listener to sync UI if exited via browser / ESC key
    this.fsChangeHandler = () => {
      const isFs = Boolean(document.fullscreenElement);
      if (!isFs && this.isFullscreen && this.enteredNativeFullscreen) {
        this.enteredNativeFullscreen = false;
        this.toggleFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', this.fsChangeHandler);
    document.addEventListener('webkitfullscreenchange', this.fsChangeHandler);

    this.escHandler = (e) => {
      if (e.key === 'Escape' && this.isFullscreen) {
        this.toggleFullscreen(false);
      }
    };
    window.addEventListener('keydown', this.escHandler);
  }

  destroy() {
    if (this.isFullscreen) {
      this.toggleFullscreen(false);
    }
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
    if (this.fsChangeHandler) {
      document.removeEventListener('fullscreenchange', this.fsChangeHandler);
      document.removeEventListener('webkitfullscreenchange', this.fsChangeHandler);
    }
    if (this.escHandler) {
      window.removeEventListener('keydown', this.escHandler);
    }
  }

  resize(redraw = true) {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    // Maintain aspect ratio with logical coordinates
    const scale = (rect.width || 800) / this.logicalWidth;
    const currentLogicalHeight = this.getCurrentPage().paperHeight || this.paperHeight;
    const targetHeightPx = Math.round(currentLogicalHeight * scale);

    this.canvas.style.height = `${targetHeightPx}px`;

    const targetWidth = Math.round((rect.width || 800) * dpr);
    const targetHeight = Math.round(targetHeightPx * dpr);

    if (this.canvas.width !== targetWidth || this.canvas.height !== targetHeight) {
      this.canvas.width = targetWidth;
      this.canvas.height = targetHeight;
      this.inkCanvas.width = targetWidth;
      this.inkCanvas.height = targetHeight;
    }

    if (redraw) {
      this.redraw();
    }
    this.updateScrollIndicator();
  }

  extendPaper(extraPx = 500) {
    const page = this.getCurrentPage();
    page.paperHeight = (page.paperHeight || this.paperHeight) + extraPx;
    this.paperHeight = page.paperHeight;
    this.resize(true);

    if (this.paperWrapper) {
      setTimeout(() => {
        this.paperWrapper.scrollBy({ top: extraPx, behavior: 'smooth' });
      }, 50);
    }
  }

  updateScrollIndicator() {
    if (!this.paperWrapper) return;
    const maxScroll = this.paperWrapper.scrollHeight - this.paperWrapper.clientHeight;
    let pct = 0;
    if (maxScroll > 0) {
      pct = Math.min(100, Math.max(0, Math.round((this.paperWrapper.scrollTop / maxScroll) * 100)));
    }
    const pills = this.container.querySelectorAll('#notebook-slide-pos-pill');
    pills.forEach(pill => {
      pill.textContent = `${pct}%`;
    });
  }

  updatePageIndicator() {
    const total = this.pages.length;
    const current = this.currentPageIndex + 1;
    const label = `Hoja ${current} de ${total}`;

    const indicators = this.container.querySelectorAll('#notebook-page-indicator, #fs-notebook-page-indicator');
    indicators.forEach(ind => {
      ind.textContent = label;
    });

    const prevBtns = this.container.querySelectorAll('#btn-notebook-prev-page, #btn-fs-prev-page');
    prevBtns.forEach(btn => {
      btn.disabled = this.currentPageIndex === 0;
      btn.style.opacity = this.currentPageIndex === 0 ? '0.4' : '1';
    });

    const nextBtns = this.container.querySelectorAll('#btn-notebook-next-page, #btn-fs-next-page');
    nextBtns.forEach(btn => {
      btn.disabled = this.currentPageIndex === total - 1;
      btn.style.opacity = this.currentPageIndex === total - 1 ? '0.4' : '1';
    });
  }

  addPage() {
    const newPage = {
      id: Date.now(),
      strokes: [],
      redoStack: [],
      paperStyle: this.paperStyle,
      paperHeight: this.paperHeight
    };
    this.pages.push(newPage);
    this.currentPageIndex = this.pages.length - 1;
    this.updatePageIndicator();
    this.updatePaperButtons();
    this.resize(true);
    if (this.paperWrapper) this.paperWrapper.scrollTop = 0;
  }

  prevPage() {
    if (this.currentPageIndex > 0) {
      this.currentPageIndex--;
      this.paperStyle = this.getCurrentPage().paperStyle || this.paperStyle;
      this.updatePageIndicator();
      this.updatePaperButtons();
      this.resize(true);
      if (this.paperWrapper) this.paperWrapper.scrollTop = 0;
    }
  }

  nextPage() {
    if (this.currentPageIndex < this.pages.length - 1) {
      this.currentPageIndex++;
      this.paperStyle = this.getCurrentPage().paperStyle || this.paperStyle;
      this.updatePageIndicator();
      this.updatePaperButtons();
      this.resize(true);
      if (this.paperWrapper) this.paperWrapper.scrollTop = 0;
    }
  }

  updatePaperButtons() {
    const currentPaper = this.getCurrentPage().paperStyle || this.paperStyle;
    const paperBtns = this.container.querySelectorAll('[data-notebook-paper]');
    paperBtns.forEach(b => {
      if (b.getAttribute('data-notebook-paper') === currentPaper) {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });
  }

  bindToolbar() {
    if (!this.container) return;

    // Tool switching
    const toolBtns = this.container.querySelectorAll('[data-notebook-tool]');
    toolBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        toolBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.tool = btn.getAttribute('data-notebook-tool');
        if (this.canvas) {
          if (this.tool === 'pan') {
            this.canvas.classList.add('is-panning-cursor');
          } else {
            this.canvas.classList.remove('is-panning-cursor');
            this.canvas.classList.remove('is-panning-active');
          }
        }
      });
    });

    // Inks / Colors
    const colorBtns = this.container.querySelectorAll('[data-notebook-color]');
    colorBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.color = btn.getAttribute('data-notebook-color');
        if (this.tool === 'eraser' || this.tool === 'pan') {
          const penBtn = this.container.querySelector('[data-notebook-tool="pen"]');
          if (penBtn) {
            toolBtns.forEach(b => b.classList.remove('active'));
            penBtn.classList.add('active');
            this.tool = 'pen';
            if (this.canvas) this.canvas.classList.remove('is-panning-cursor');
          }
        }
      });
    });

    // Sizes
    const sizeBtns = this.container.querySelectorAll('[data-notebook-size]');
    sizeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sizeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.size = parseFloat(btn.getAttribute('data-notebook-size')) || 3;
      });
    });

    // Paper Styles
    const paperBtns = this.container.querySelectorAll('[data-notebook-paper]');
    paperBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        paperBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.paperStyle = btn.getAttribute('data-notebook-paper');
        this.getCurrentPage().paperStyle = this.paperStyle;
        this.redraw();
      });
    });

    // Multi-Page Handlers
    const addPageBtns = this.container.querySelectorAll('#btn-notebook-add-page, #btn-fs-add-page');
    addPageBtns.forEach(btn => btn.addEventListener('click', () => this.addPage()));

    const prevPageBtns = this.container.querySelectorAll('#btn-notebook-prev-page, #btn-fs-prev-page');
    prevPageBtns.forEach(btn => btn.addEventListener('click', () => this.prevPage()));

    const nextPageBtns = this.container.querySelectorAll('#btn-notebook-next-page, #btn-fs-next-page');
    nextPageBtns.forEach(btn => btn.addEventListener('click', () => this.nextPage()));

    // Undo / Redo
    const btnUndo = this.container.querySelector('#btn-notebook-undo');
    if (btnUndo) {
      btnUndo.addEventListener('click', () => this.undo());
    }
    const btnRedo = this.container.querySelector('#btn-notebook-redo');
    if (btnRedo) {
      btnRedo.addEventListener('click', () => this.redo());
    }

    // Clear current page
    const btnClear = this.container.querySelector('#btn-notebook-clear');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        if (this.strokes.length === 0) return;
        if (confirm('¿Deseas limpiar todos los trazos de esta hoja?')) {
          this.clear();
        }
      });
    }

    // Quick Slide & Extend Floating Dock
    const btnSlideUp = this.container.querySelector('#btn-slide-up');
    if (btnSlideUp && this.paperWrapper) {
      btnSlideUp.addEventListener('click', () => {
        this.paperWrapper.scrollBy({ top: -380, behavior: 'smooth' });
      });
    }

    const btnSlideDown = this.container.querySelector('#btn-slide-down');
    if (btnSlideDown && this.paperWrapper) {
      btnSlideDown.addEventListener('click', () => {
        this.paperWrapper.scrollBy({ top: 380, behavior: 'smooth' });
      });
    }

    const btnExtendSheet = this.container.querySelector('#btn-extend-sheet');
    if (btnExtendSheet) {
      btnExtendSheet.addEventListener('click', () => {
        this.extendPaper(500);
      });
    }

    // Fullscreen Toggle
    const btnFullscreen = this.container.querySelector('#btn-notebook-fullscreen');
    const btnExitFullscreen = this.container.querySelector('#btn-notebook-exit-fullscreen');

    if (btnFullscreen) {
      btnFullscreen.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggleFullscreen();
      };
    }
    if (btnExitFullscreen) {
      btnExitFullscreen.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggleFullscreen(false);
      };
    }
  }

  toggleFullscreen(desiredState) {
    const nextState = (desiredState === undefined) ? !this.isFullscreen : Boolean(desiredState);
    if (this.isFullscreen === nextState) return;
    this.isFullscreen = nextState;

    const btnFullscreen = this.container.querySelector('#btn-notebook-fullscreen');

    if (this.isFullscreen) {
      // Create DOM placeholder to maintain exact position when minimizing
      if (!this.placeholder && this.container.parentNode) {
        this.placeholder = document.createElement('div');
        this.placeholder.id = 'sheet-notebook-dom-placeholder';
        this.placeholder.style.display = 'none';
        this.container.parentNode.insertBefore(this.placeholder, this.container);
      }
      document.body.appendChild(this.container);
      this.container.classList.add('is-fullscreen');
      document.body.classList.add('notebook-fullscreen-active');
      document.body.style.overflow = 'hidden';

      if (btnFullscreen) {
        btnFullscreen.innerHTML = '<span>🗗 Minimizar</span>';
        btnFullscreen.classList.add('active');
      }

      try {
        if (!document.fullscreenElement && this.container.requestFullscreen) {
          this.container.requestFullscreen()
            .then(() => { this.enteredNativeFullscreen = true; })
            .catch(() => {});
        }
      } catch {}
    } else {
      // Return container from body to original spot
      if (this.placeholder && this.placeholder.parentNode) {
        this.placeholder.parentNode.insertBefore(this.container, this.placeholder);
        this.placeholder.remove();
        this.placeholder = null;
      }
      this.container.classList.remove('is-fullscreen');
      document.body.classList.remove('notebook-fullscreen-active');
      document.body.style.overflow = '';

      if (btnFullscreen) {
        btnFullscreen.innerHTML = '<span>⛶ Pantalla Completa</span>';
        btnFullscreen.classList.remove('active');
      }

      try {
        if (document.fullscreenElement && document.exitFullscreen && this.enteredNativeFullscreen) {
          this.enteredNativeFullscreen = false;
          document.exitFullscreen().catch(() => {});
        }
      } catch {}
    }

    setTimeout(() => {
      this.resize(true);
      this.updateScrollIndicator();
    }, 60);
  }

  bindScrollEvents() {
    if (!this.paperWrapper) return;
    this.paperWrapper.addEventListener('scroll', () => {
      this.updateScrollIndicator();
    }, { passive: true });
  }

  bindCanvasEvents() {
    if (!this.canvas) return;

    const getLogicalPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scale = rect.width / this.logicalWidth;
      const lx = Math.max(0, Math.min(this.logicalWidth, (e.clientX - rect.left) / scale));
      const ly = Math.max(0, Math.min(this.getCurrentPage().paperHeight || this.paperHeight, (e.clientY - rect.top) / scale));
      const pressure = (e.pressure && e.pressure > 0) ? e.pressure : 0.5;
      return { lx, ly, p: pressure };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });

      // If 2 fingers touch screen: switch immediately to 2-finger pan/slide gesture
      if (this.activePointers.size >= 2) {
        if (this.isDrawing) {
          this.isDrawing = false;
          this.currentStroke = null;
          this.redraw();
        }
        this.isPanning = true;
        const pts = Array.from(this.activePointers.values());
        this.lastMidpoint = {
          x: (pts[0].x + pts[1].x) / 2,
          y: (pts[0].y + pts[1].y) / 2
        };
        return;
      }

      // Hand / Pan Tool
      if (this.tool === 'pan') {
        this.isPanning = true;
        this.panStart = { x: e.clientX, y: e.clientY };
        this.scrollStart = {
          x: this.paperWrapper ? this.paperWrapper.scrollLeft : 0,
          y: this.paperWrapper ? this.paperWrapper.scrollTop : 0
        };
        this.canvas.classList.add('is-panning-active');
        this.canvas.setPointerCapture(e.pointerId);
        return;
      }

      // Single pointer Drawing
      this.canvas.setPointerCapture(e.pointerId);
      this.isDrawing = true;

      const pt = getLogicalPos(e);
      this.currentStroke = {
        tool: this.tool,
        color: this.color,
        size: this.size,
        points: [pt]
      };

      this.drawSingleDot(pt, this.currentStroke);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (this.activePointers.has(e.pointerId)) {
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      }

      // Two-Finger Gesture Pan / Sliding
      if (this.activePointers.size >= 2 && this.paperWrapper) {
        const pts = Array.from(this.activePointers.values());
        const currentMidpoint = {
          x: (pts[0].x + pts[1].x) / 2,
          y: (pts[0].y + pts[1].y) / 2
        };
        if (this.lastMidpoint) {
          const dx = currentMidpoint.x - this.lastMidpoint.x;
          const dy = currentMidpoint.y - this.lastMidpoint.y;
          this.paperWrapper.scrollLeft -= dx;
          this.paperWrapper.scrollTop -= dy;
          this.updateScrollIndicator();
        }
        this.lastMidpoint = currentMidpoint;
        return;
      }

      // Single Pointer Pan
      if (this.isPanning && this.tool === 'pan' && this.paperWrapper) {
        const dx = e.clientX - this.panStart.x;
        const dy = e.clientY - this.panStart.y;
        this.paperWrapper.scrollLeft = this.scrollStart.x - dx;
        this.paperWrapper.scrollTop = this.scrollStart.y - dy;
        this.updateScrollIndicator();
        return;
      }

      // Drawing
      if (!this.isDrawing || !this.currentStroke) return;
      const pt = getLogicalPos(e);
      this.currentStroke.points.push(pt);
      this.drawLatestSegment(this.currentStroke);
    });

    const endPointer = (e) => {
      this.activePointers.delete(e.pointerId);
      if (this.activePointers.size < 2) {
        this.lastMidpoint = null;
      }

      if (this.isPanning && this.tool === 'pan') {
        this.isPanning = false;
        this.canvas.classList.remove('is-panning-active');
      }

      if (this.isDrawing) {
        this.isDrawing = false;
        if (this.currentStroke && this.currentStroke.points.length > 0) {
          this.strokes.push(this.currentStroke);
          this.redoStack = []; // reset redo on new stroke
          this.currentStroke = null;
          this.redraw();
        }
      }

      try {
        if (this.canvas.hasPointerCapture(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
      } catch {}
    };

    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);
  }

  drawSingleDot(pt, stroke) {
    const scale = this.canvas.width / this.logicalWidth;
    const x = pt.lx * scale;
    const y = pt.ly * scale;

    const baseSize = stroke.size * scale;
    const radius = Math.max(1, (stroke.tool === 'highlighter' ? baseSize * 3.5 : (stroke.tool === 'eraser' ? baseSize * 4.5 : baseSize * (0.6 + pt.p * 0.8))) / 2);

    this.inkCtx.save();
    if (stroke.tool === 'eraser') {
      this.inkCtx.globalCompositeOperation = 'destination-out';
      this.inkCtx.beginPath();
      this.inkCtx.arc(x, y, radius, 0, Math.PI * 2);
      this.inkCtx.fill();
    } else {
      this.inkCtx.globalCompositeOperation = 'source-over';
      this.inkCtx.fillStyle = stroke.color;
      this.inkCtx.globalAlpha = stroke.tool === 'highlighter' ? 0.35 : 1.0;
      this.inkCtx.beginPath();
      this.inkCtx.arc(x, y, radius, 0, Math.PI * 2);
      this.inkCtx.fill();
    }
    this.inkCtx.restore();

    const w = this.canvas.width;
    const h = this.canvas.height;
    this.ctx.clearRect(0, 0, w, h);
    this.drawBackground(this.ctx, w, h, this.getCurrentPage().paperStyle);
    this.ctx.drawImage(this.inkCanvas, 0, 0);
  }

  drawLatestSegment(stroke) {
    const pts = stroke.points;
    if (pts.length < 2) return;

    const scale = this.canvas.width / this.logicalWidth;
    const p1 = pts[pts.length - 2];
    const p2 = pts[pts.length - 1];

    const x1 = p1.lx * scale;
    const y1 = p1.ly * scale;
    const x2 = p2.lx * scale;
    const y2 = p2.ly * scale;

    const baseWidth = stroke.size * scale;
    const avgPressure = (p1.p + p2.p) / 2;
    const lineWidth = Math.max(1, stroke.tool === 'highlighter' ? baseWidth * 3.5 : (stroke.tool === 'eraser' ? baseWidth * 4.5 : baseWidth * (0.6 + avgPressure * 0.8)));

    this.inkCtx.save();
    this.inkCtx.lineCap = 'round';
    this.inkCtx.lineJoin = 'round';

    if (stroke.tool === 'eraser') {
      this.inkCtx.globalCompositeOperation = 'destination-out';
      this.inkCtx.lineWidth = lineWidth;
      this.inkCtx.beginPath();
      this.inkCtx.moveTo(x1, y1);
      this.inkCtx.lineTo(x2, y2);
      this.inkCtx.stroke();
    } else {
      this.inkCtx.globalCompositeOperation = 'source-over';
      this.inkCtx.strokeStyle = stroke.color;
      this.inkCtx.globalAlpha = stroke.tool === 'highlighter' ? 0.35 : 1.0;
      this.inkCtx.lineWidth = lineWidth;

      // Quadratic smoothing if at least 3 points
      if (pts.length >= 3) {
        const p0 = pts[pts.length - 3];
        const x0 = p0.lx * scale;
        const y0 = p0.ly * scale;
        const midX1 = (x0 + x1) / 2;
        const midY1 = (y0 + y1) / 2;
        const midX2 = (x1 + x2) / 2;
        const midY2 = (y1 + y2) / 2;

        this.inkCtx.beginPath();
        this.inkCtx.moveTo(midX1, midY1);
        this.inkCtx.quadraticCurveTo(x1, y1, midX2, midY2);
        this.inkCtx.stroke();
      } else {
        this.inkCtx.beginPath();
        this.inkCtx.moveTo(x1, y1);
        this.inkCtx.lineTo(x2, y2);
        this.inkCtx.stroke();
      }
    }
    this.inkCtx.restore();

    const w = this.canvas.width;
    const h = this.canvas.height;
    this.ctx.clearRect(0, 0, w, h);
    this.drawBackground(this.ctx, w, h, this.getCurrentPage().paperStyle);
    this.ctx.drawImage(this.inkCanvas, 0, 0);
  }

  drawBackground(targetCtx, w, h, style = 'ruled') {
    if (style === 'ruled') {
      targetCtx.fillStyle = '#fcfbfa';
    } else if (style === 'grid') {
      targetCtx.fillStyle = '#ffffff';
    } else if (style === 'cream') {
      targetCtx.fillStyle = '#fdfbf7';
    } else {
      targetCtx.fillStyle = '#ffffff';
    }
    targetCtx.fillRect(0, 0, w, h);

    const scale = w / this.logicalWidth;

    if (style === 'ruled') {
      targetCtx.save();
      // Red vertical margin line
      const marginX = Math.round(54 * scale);
      targetCtx.strokeStyle = 'rgba(239, 68, 68, 0.38)';
      targetCtx.lineWidth = Math.max(1, 1.5 * scale);
      targetCtx.beginPath();
      targetCtx.moveTo(marginX, 0);
      targetCtx.lineTo(marginX, h);
      targetCtx.stroke();

      // Blue horizontal ruled lines
      const lineSpacing = Math.round(32 * scale);
      targetCtx.strokeStyle = 'rgba(203, 213, 225, 0.65)';
      targetCtx.lineWidth = Math.max(1, 1 * scale);

      for (let y = lineSpacing; y < h; y += lineSpacing) {
        targetCtx.beginPath();
        targetCtx.moveTo(0, y);
        targetCtx.lineTo(w, y);
        targetCtx.stroke();
      }
      targetCtx.restore();
    } else if (style === 'grid') {
      targetCtx.save();
      const gridSize = Math.round(28 * scale);
      targetCtx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
      targetCtx.lineWidth = 1;

      for (let x = gridSize; x < w; x += gridSize) {
        targetCtx.beginPath();
        targetCtx.moveTo(x, 0);
        targetCtx.lineTo(x, h);
        targetCtx.stroke();
      }
      for (let y = gridSize; y < h; y += gridSize) {
        targetCtx.beginPath();
        targetCtx.moveTo(0, y);
        targetCtx.lineTo(w, y);
        targetCtx.stroke();
      }
      targetCtx.restore();
    } else if (style === 'cream') {
      targetCtx.save();
      const lineSpacing = Math.round(34 * scale);
      targetCtx.strokeStyle = 'rgba(217, 119, 6, 0.12)';
      targetCtx.lineWidth = Math.max(1, 1 * scale);

      for (let y = lineSpacing; y < h; y += lineSpacing) {
        targetCtx.beginPath();
        targetCtx.moveTo(0, y);
        targetCtx.lineTo(w, y);
        targetCtx.stroke();
      }
      targetCtx.restore();
    }
  }

  renderStrokesToContext(targetCtx, strokesList, w, h) {
    const scale = w / this.logicalWidth;

    for (const stroke of strokesList) {
      const pts = stroke.points;
      if (!pts || pts.length === 0) continue;

      const baseWidth = stroke.size * scale;

      targetCtx.save();
      targetCtx.lineCap = 'round';
      targetCtx.lineJoin = 'round';

      if (stroke.tool === 'eraser') {
        targetCtx.globalCompositeOperation = 'destination-out';
      } else {
        targetCtx.globalCompositeOperation = 'source-over';
        targetCtx.strokeStyle = stroke.color;
        targetCtx.fillStyle = stroke.color;
        targetCtx.globalAlpha = stroke.tool === 'highlighter' ? 0.35 : 1.0;
      }

      if (pts.length === 1) {
        const x = pts[0].lx * scale;
        const y = pts[0].ly * scale;
        const radius = Math.max(1, (stroke.tool === 'highlighter' ? baseWidth * 3.5 : (stroke.tool === 'eraser' ? baseWidth * 4.5 : baseWidth * (0.6 + pts[0].p * 0.8))) / 2);
        targetCtx.beginPath();
        targetCtx.arc(x, y, radius, 0, Math.PI * 2);
        targetCtx.fill();
      } else {
        for (let i = 0; i < pts.length - 1; i++) {
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const x1 = p1.lx * scale;
          const y1 = p1.ly * scale;
          const x2 = p2.lx * scale;
          const y2 = p2.ly * scale;
          const avgPressure = (p1.p + p2.p) / 2;
          const lineWidth = Math.max(1, stroke.tool === 'highlighter' ? baseWidth * 3.5 : (stroke.tool === 'eraser' ? baseWidth * 4.5 : baseWidth * (0.6 + avgPressure * 0.8)));

          targetCtx.lineWidth = lineWidth;
          if (i > 0) {
            const p0 = pts[i - 1];
            const x0 = p0.lx * scale;
            const y0 = p0.ly * scale;
            const midX1 = (x0 + x1) / 2;
            const midY1 = (y0 + y1) / 2;
            const midX2 = (x1 + x2) / 2;
            const midY2 = (y1 + y2) / 2;

            targetCtx.beginPath();
            targetCtx.moveTo(midX1, midY1);
            targetCtx.quadraticCurveTo(x1, y1, midX2, midY2);
            targetCtx.stroke();
          } else {
            targetCtx.beginPath();
            targetCtx.moveTo(x1, y1);
            targetCtx.lineTo(x2, y2);
            targetCtx.stroke();
          }
        }
      }
      targetCtx.restore();
    }
  }

  redraw() {
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (w === 0 || h === 0) return;

    this.inkCtx.clearRect(0, 0, w, h);
    this.renderStrokesToContext(this.inkCtx, this.strokes, w, h);

    this.ctx.clearRect(0, 0, w, h);
    this.drawBackground(this.ctx, w, h, this.getCurrentPage().paperStyle);
    this.ctx.drawImage(this.inkCanvas, 0, 0);
  }

  undo() {
    if (this.strokes.length > 0) {
      const stroke = this.strokes.pop();
      this.redoStack.push(stroke);
      this.redraw();
    }
  }

  redo() {
    if (this.redoStack.length > 0) {
      const stroke = this.redoStack.pop();
      this.strokes.push(stroke);
      this.redraw();
    }
  }

  clear() {
    this.strokes = [];
    this.redoStack = [];
    this.redraw();
  }

  hasContent() {
    return this.pages.some(p => p.strokes && p.strokes.length > 0);
  }

  exportImage() {
    const pagesWithContent = this.pages.filter(p => p.strokes && p.strokes.length > 0);
    const targetPages = pagesWithContent.length > 0 ? pagesWithContent : [this.getCurrentPage()];

    const exportW = 1080;
    const basePageLogicalH = this.paperHeight || 1400;
    const pageH = Math.round(exportW * (basePageLogicalH / this.logicalWidth));
    const totalH = pageH * targetPages.length;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = exportW;
    exportCanvas.height = totalH;
    const expCtx = exportCanvas.getContext('2d');

    targetPages.forEach((page, idx) => {
      const offsetY = idx * pageH;
      expCtx.save();
      expCtx.translate(0, offsetY);
      this.drawBackground(expCtx, exportW, pageH, page.paperStyle);
      this.renderStrokesToContext(expCtx, page.strokes, exportW, pageH);
      expCtx.restore();

      // Elegant separator between multi-page exports
      if (idx < targetPages.length - 1) {
        expCtx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        expCtx.fillRect(0, offsetY + pageH - 3, exportW, 3);
      }
    });

    try {
      const webp = exportCanvas.toDataURL('image/webp', 0.88);
      if (webp && webp.startsWith('data:image/webp')) {
        return webp;
      }
    } catch {}
    return exportCanvas.toDataURL('image/png');
  }
}

/* ==========================================================================
   7. CLINIC CONTROLLER (Pacientes, Citas, Calendario, Reloj y Sidebar)
   ========================================================================== */
class ClinicController {
  static escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  static normalizeDisorder(value) {
    if (!value) return null;
    if (typeof value === 'string') {
      const label = value.trim();
      return label ? { id: label, label, code: '', category: '' } : null;
    }
    const label = String(value.label || value.title || value.name || '').trim();
    if (!label) return null;
    return {
      id: String(value.id || label),
      label,
      code: String(value.code || ''),
      category: String(value.category || value.categoryLabel || '')
    };
  }

  static normalizePatient(patient) {
    if (!patient || typeof patient !== 'object') return patient;
    const disorders = Array.isArray(patient.disorders)
      ? patient.disorders.map(ClinicController.normalizeDisorder).filter(Boolean)
      : [];
    const known = new Set(disorders.map(d => d.id));
    if (Array.isArray(patient.assessments)) {
      patient.assessments = patient.assessments.filter(a => a && typeof a === 'object');
    } else {
      patient.assessments = [];
    }
    patient.disorders = disorders.filter(d => !known.has(d.id) || (known.delete(d.id), true));
    if (!patient.updatedAt) patient.updatedAt = patient.createdAt ? new Date(patient.createdAt).toISOString() : new Date().toISOString();
    return patient;
  }

  /** Etiquetas clínicas orientativas + fichas clínicas reales del catálogo PsiOS. */
  getClinicalDisorderOptions() {
    const all = [
      ...CLINICAL_PROBLEM_OPTIONS,
      ...(Array.isArray(LIBRARY_CATALOG) ? LIBRARY_CATALOG : []),
      ...(Array.isArray(ADDITIONAL_CLINICAL_CATALOG) ? ADDITIONAL_CLINICAL_CATALOG : [])
    ];
    const seen = new Set();
    return all
      .filter(item => item && item.isClinicalEntity && !item.isEvaluationProtocol && (item.title || item.label))
      .map(item => ({
        id: item.id,
        label: item.label || item.title,
        code: item.code || '',
        category: item.categoryLabel || item.category || '',
        aliases: Array.isArray(item.aliases) ? item.aliases : []
      }))
      .filter(item => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      })
      .sort((a, b) => a.label.localeCompare(b.label, 'es', { sensitivity: 'base' }));
  }

  constructor() {
    this.patients = this.loadPatients();
    this.appointments = this.loadAppointments();

    this.titleEl = document.getElementById('clinic-title');
    this.sidebar = document.getElementById('clinic-sidebar');
    this.btnSidebarCollapse = document.getElementById('btn-sidebar-collapse');
    this.btnToggleSidebar = document.getElementById('btn-toggle-sidebar');

    // Sidebar navigation tabs
    this.sidebarTabs = document.querySelectorAll('.sidebar-nav-tab');
    this.subviews = {
      dashboard: document.getElementById('tab-clinic-dashboard'),
      patients: document.getElementById('tab-clinic-patients'),
      appointments: document.getElementById('tab-clinic-appointments')
    };

    // Live clock elements
    this.clockTimeEl = document.getElementById('clock-live-time');
    this.clockDateEl = document.getElementById('clock-live-date');
    this.clockInterval = null;

    // Doctor profile elements
    this.sidebarDocName = document.getElementById('sidebar-doctor-name');
    this.sidebarDocAvatar = document.getElementById('sidebar-doctor-avatar');

    // Patient modal elements
    this.patientModal = document.getElementById('modal-patient-backdrop');
    this.patientForm = document.getElementById('form-add-patient');
    this.patientNameInput = document.getElementById('patient-input-name');
    this.patientBirthInput = document.getElementById('patient-input-birthdate');
    this.patientAgeVal = document.getElementById('patient-age-val');
    this.patientPhoneInput = document.getElementById('patient-input-phone');
    this.patientNotesInput = document.getElementById('patient-input-notes');
    this.patientDisordersSearch = document.getElementById('patient-disorders-search');
    this.patientDisordersResults = document.getElementById('patient-disorders-results');
    this.patientDisordersSelected = document.getElementById('patient-disorders-selected');
    this.patientDisordersDraft = [];
    this.errPatientName = document.getElementById('err-patient-name');
    this.errPatientBirth = document.getElementById('err-patient-birthdate');
    this.btnClosePatient = document.getElementById('btn-close-patient-modal');
    this.btnCancelPatient = document.getElementById('btn-cancel-patient-modal');

    // Patient Sheet Modal (Ficha Clínica Expandida)
    this.sheetModal = document.getElementById('modal-patient-sheet-backdrop');
    this.sheetAvatar = document.getElementById('sheet-avatar');
    this.sheetName = document.getElementById('sheet-name');
    this.sheetDemographics = document.getElementById('sheet-demographics');
    this.sheetStatusTag = document.getElementById('sheet-status-tag');
    this.sheetCodeTag = document.getElementById('sheet-code-tag');
    this.sheetContent = document.getElementById('patient-sheet-content');
    this.btnCloseSheet = document.getElementById('btn-close-patient-sheet');
    this.btnCloseSheetFooter = document.getElementById('btn-close-patient-sheet-footer');
    this.btnSheetNewAppt = document.getElementById('btn-sheet-new-appt');
    this.btnSheetPrint = document.getElementById('btn-sheet-print');
    this.btnSheetEditDisorders = document.getElementById('btn-sheet-edit-disorders');
    this.sheetDisorderEditorOpen = false;
    this.sheetDisorderDraft = [];
    this.activeSheetPatientId = null;

    // Lightbox modal for handwritten notes (Modo Pizarra)
    this.viewerModal = document.getElementById('modal-drawing-viewer');
    this.viewerImg = document.getElementById('drawing-viewer-img');
    this.viewerTitle = document.getElementById('drawing-viewer-title');
    this.viewerDate = document.getElementById('drawing-viewer-date');
    this.btnCloseViewer = document.getElementById('btn-close-drawing-viewer');
    this.btnCloseViewerFooter = document.getElementById('btn-close-drawing-viewer-footer');
    this.btnDownloadViewer = document.getElementById('btn-drawing-viewer-download');
    this.activeViewerNote = null;
    this.activeNotebook = null;

    // Appointment modal elements
    this.apptModal = document.getElementById('modal-appointment-backdrop');
    this.apptForm = document.getElementById('form-add-appointment');
    this.apptTitleInput = document.getElementById('appt-input-title');
    this.apptDateInput = document.getElementById('appt-input-date');
    this.apptTimeInput = document.getElementById('appt-input-time');
    this.apptPatientSelect = document.getElementById('appt-select-patient');
    this.apptTypeSelect = document.getElementById('appt-input-type');
    this.apptNotesInput = document.getElementById('appt-input-notes');
    this.errApptTitle = document.getElementById('err-appt-title');
    this.errApptDate = document.getElementById('err-appt-date');
    this.errApptTime = document.getElementById('err-appt-time');
    this.btnCloseAppt = document.getElementById('btn-close-appointment-modal');
    this.btnCancelAppt = document.getElementById('btn-cancel-appointment-modal');

    // Interactive Triggers
    this.btnSidebarNewPatient = document.getElementById('btn-sidebar-new-patient');
    this.btnSidebarNewAppt = document.getElementById('btn-sidebar-new-appointment');
    this.btnDashNewPatient = document.getElementById('btn-dash-new-patient');
    this.btnDashNewAppt = document.getElementById('btn-dash-new-appointment');
    this.btnOpenPatientModal = document.getElementById('btn-open-patient-modal');
    this.btnOpenApptModal = document.getElementById('btn-open-appointment-modal');

    // Search and counters
    this.patientsSearchBox = document.getElementById('patients-search-box');
    this.patientsContainer = document.getElementById('patients-data-container');
    this.patientsCountPill = document.getElementById('patients-list-count');
    this.sidebarPatientCounter = document.getElementById('sidebar-patient-counter');
    this.sidebarApptCounter = document.getElementById('sidebar-appointment-counter');

    // Encrypted Export & Import Modals
    this.modalExport = document.getElementById('modal-export-patients-backdrop');
    this.modalImport = document.getElementById('modal-import-patients-backdrop');
    this.btnOpenExport = document.getElementById('btn-open-export-patients');
    this.btnOpenImport = document.getElementById('btn-open-import-patients');
    this.btnSheetExport = document.getElementById('btn-sheet-export-encrypted');
    this.btnCloseExport = document.getElementById('btn-close-export-modal');
    this.btnCancelExport = document.getElementById('btn-cancel-export-modal');
    this.btnCloseImport = document.getElementById('btn-close-import-modal');
    this.btnCancelImport = document.getElementById('btn-cancel-import-modal');
    this.formExport = document.getElementById('form-export-patients');
    this.formImport = document.getElementById('form-import-patients');
    this.importDropzone = document.getElementById('import-dropzone');
    this.inputImportFile = document.getElementById('input-import-file');
    this.importFileInput = this.inputImportFile;
    this.importSelectedFile = null;
    this.selectedImportFile = null;
    this.exportScopeAll = document.getElementById('export-scope-all');
    this.exportScopeSingle = document.getElementById('export-scope-single');
    this.exportSingleSelectWrap = document.getElementById('export-single-select-wrap');
    this.exportPatientSelect = document.getElementById('export-patient-select');
    this.exportPasswordInput = document.getElementById('export-password-input');
    this.exportPasswordConfirm = document.getElementById('export-password-confirm');
    this.errExportPwd = document.getElementById('err-export-pwd');
    this.errExportPwdConfirm = document.getElementById('err-export-pwd-confirm');
    this.importPasswordInput = document.getElementById('import-password-input');
    this.errImportFile = document.getElementById('err-import-file');
    this.errImportPwd = document.getElementById('err-import-pwd');
    this.btnSubmitExport = document.getElementById('btn-submit-export-patients');
    this.btnSubmitImport = document.getElementById('btn-submit-import-patients');
    this.exportPassInput = this.exportPasswordInput;
    this.importPassInput = this.importPasswordInput;
    this.exportErrorHint = this.errExportPwd;
    this.importErrorHint = this.errImportPwd;
    this.exportScopeSingleDesc = document.getElementById('export-scope-single-desc');
    this.importDoctorBadge = document.getElementById('import-doctor-badge');

    // Dashboard metrics & lists
    this.metricTodayCount = document.getElementById('metric-today-count');
    this.metricTodayCaption = document.getElementById('metric-today-caption');
    this.metricPatientsCount = document.getElementById('metric-patients-count');
    this.metricNextTime = document.getElementById('metric-next-appt-time');
    this.metricNextPatient = document.getElementById('metric-next-appt-patient');
    this.dashTodayList = document.getElementById('dash-today-appointments-list');
    this.dashRecentList = document.getElementById('dash-recent-patients-list');
    this.dashRecentCount = document.getElementById('dash-recent-patients-count');
    this.dashTodayIndicator = document.getElementById('dashboard-today-indicator');

    // Calendars
    this.dashMiniCal = document.getElementById('dash-mini-calendar');
    this.dashCalMonthLabel = document.getElementById('dash-cal-month-label');
    this.btnDashCalPrev = document.getElementById('btn-dash-cal-prev');
    this.btnDashCalNext = document.getElementById('btn-dash-cal-next');

    this.fullCalCanvas = document.getElementById('full-calendar-canvas');
    this.fullCalHeading = document.getElementById('full-cal-heading');
    this.btnFullCalPrev = document.getElementById('btn-full-cal-prev');
    this.btnFullCalNext = document.getElementById('btn-full-cal-next');
    this.btnFullCalToday = document.getElementById('btn-full-cal-today');
    this.agendaFeedList = document.getElementById('agenda-feed-list');
    this.agendaFeedTitle = document.getElementById('agenda-feed-title');
    this.agendaFeedCounter = document.getElementById('agenda-feed-counter');

    // State
    const now = new Date();
    this.viewYear = now.getFullYear();
    this.viewMonth = now.getMonth();
    this.selectedCalFilterDate = null; // null means all or today

    this.initClock();
    this.initSyncIndicator();
    this.bindEvents();
    this.renderAll();
    this.syncCloudData(false);

    // Sincronización automática periódica y al enfocar ventana para reflejar cambios en todos los equipos
    window.addEventListener('focus', () => {
      this.syncCloudData(false);
    });
    setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        const app = document.getElementById('app');
        if (app && app.classList.contains('workspace-mode-active')) {
          this.syncCloudData(false);
        }
      }
    }, 30000);
  }

  // --- PERSISTENCE ---
  loadPatients() {
    try {
      const data = localStorage.getItem('psios_patients_v1');
      if (data) {
        const parsed = JSON.parse(data);
        return parsed.map(p => ClinicController.normalizePatient({
          ...p,
          evolutionNotes: Array.isArray(p.evolutionNotes) ? p.evolutionNotes : []
        }));
      }
    } catch (e) {
      console.warn('Error loading patients from localStorage:', e);
    }

    // Si la estación ya está licenciada o activándose, no sembrar pacientes de prueba para no ensuciar la nube
    if (licenseService.isActivated()) {
      return [];
    }

    // Default seeded psychological patients for brand new users
    const initial = [
      {
        id: 'pat-1',
        name: 'Sofía Elena Mendoza',
        birthdate: '1998-04-12',
        age: this.calculateAge('1998-04-12'),
        gender: 'female',
        phone: '+54 9 11 5544-2211',
        notes: 'Derivada por cuadro ansioso generalizado y dificultades en conciliación de sueño.',
        evolutionNotes: [
          {
            id: 'ev-1',
            timestamp: Date.now() - 86400000 * 4,
            dateStr: '10 Oct 2026, 11:30',
            text: 'Primera sesión de encuadre. Se explora el disparador de ansiedad laboral y sintomatología somática (taquicardia, tensión cervical). Se acuerda autorregistro de pensamientos automáticos.'
          },
          {
            id: 'ev-2',
            timestamp: Date.now() - 86400000 * 2,
            dateStr: '12 Oct 2026, 10:30',
            text: 'Revisión de autorregistro. Identificación de distorsiones: catastrofismo y sobregeneralización. Se introduce técnica de respiración diafragmática con adecuada adherencia.'
          }
        ],
        createdAt: Date.now() - 86400000 * 5
      },
      {
        id: 'pat-2',
        name: 'Alejandro Tomás Silva',
        birthdate: '1989-11-23',
        age: this.calculateAge('1989-11-23'),
        gender: 'male',
        phone: '+54 9 11 6789-1234',
        notes: 'Seguimiento por episodio depresivo moderado. Buena respuesta a reestructuración cognitiva.',
        evolutionNotes: [
          {
            id: 'ev-3',
            timestamp: Date.now() - 86400000 * 3,
            dateStr: '11 Oct 2026, 16:00',
            text: 'Evaluación psicodiagnóstica de seguimiento con BDI-II. Puntuación en descenso de 28 a 16 (remisión clínica parcial). Se activa plan de activación conductual semanal.'
          }
        ],
        createdAt: Date.now() - 86400000 * 3
      },
      {
        id: 'pat-3',
        name: 'Valentina Rocío Torres',
        birthdate: '2005-08-15',
        age: this.calculateAge('2005-08-15'),
        gender: 'female',
        phone: '+54 9 11 4321-9876',
        notes: 'Evaluación vocacional y manejo de perfeccionismo desadaptativo en etapa universitaria.',
        evolutionNotes: [
          {
            id: 'ev-4',
            timestamp: Date.now() - 86400000 * 1,
            dateStr: '13 Oct 2026, 15:00',
            text: 'Apertura de historia clínica y evaluación vocacional preliminar. Manifiesta alta autoexigencia académica y temor desproporcionado al fracaso evaluativo.'
          }
        ],
        createdAt: Date.now() - 86400000 * 1
      }
    ];
    // Retornar pacientes de demostración sin persistir en disco para permitir sincronización limpia desde la nube
    return initial.map(p => ClinicController.normalizePatient(p));
  }

  savePatients(list, syncItem = null) {
    const normalized = (Array.isArray(list) ? list : []).map(p => ClinicController.normalizePatient(p));
    this.patients = normalized;
    let target = null;
    if (syncItem && syncItem.id) {
      target = normalized.find(p => p.id === syncItem.id);
      if (target) target.updatedAt = new Date().toISOString();
    }
    this.lastLocalUpdate = Date.now();
    try {
      localStorage.setItem('psios_patients_v1', JSON.stringify(normalized));
      localStorage.setItem('psios_clinic_local_updated_at', this.lastLocalUpdate.toString());
    } catch (e) {
      console.warn('Error saving patients:', e);
    }
    if (target) {
      clinicSyncService.syncPatient(target);
    } else if (normalized.length > 0) {
      clinicSyncService.syncPatient(normalized[0]);
    }
    // Sincronización automática con Cloudflare KV (Escritorio <-> Web)
    this.pushToCloudflare();
  }

  loadAppointments() {
    try {
      const data = localStorage.getItem('psios_appointments_v1');
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Error loading appointments from localStorage:', e);
    }

    // Si la estación ya está licenciada o activándose, no sembrar citas de prueba para no ensuciar la nube
    if (licenseService.isActivated()) {
      return [];
    }

    const todayStr = this.getTodayDateString();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = this.formatDateIso(tomorrow);

    const initial = [
      {
        id: 'appt-1',
        title: 'Sesión de Psicoterapia Cognitivo-Conductual',
        date: todayStr,
        time: '10:30',
        patientId: 'pat-1',
        patientName: 'Sofía Elena Mendoza',
        modality: 'presencial',
        notes: 'Revisión de autorregistro cognitivo y técnicas de respiración diafragmática.'
      },
      {
        id: 'appt-2',
        title: 'Supervisión de Casos Clínicos y Ateneo',
        date: todayStr,
        time: '14:00',
        patientId: 'none',
        patientName: 'Ninguno (Reunión / Supervisión)',
        modality: 'online',
        notes: 'Discusión con equipo interdisciplinario sobre abordaje de desregulación emocional.'
      },
      {
        id: 'appt-3',
        title: 'Evaluación Psicodiagnóstica e Informe BDI-II',
        date: todayStr,
        time: '16:45',
        patientId: 'pat-2',
        patientName: 'Alejandro Tomás Silva',
        modality: 'evaluacion',
        notes: 'Explicación del perfil psicométrico y metas de tratamiento.'
      },
      {
        id: 'appt-4',
        title: 'Entrevista Clínica de Admisión',
        date: tomorrowStr,
        time: '11:15',
        patientId: 'pat-3',
        patientName: 'Valentina Rocío Torres',
        modality: 'presencial',
        notes: 'Apertura de historia clínica y anamnesis general.'
      }
    ];
    // Retornar citas de demostración sin persistir en disco para permitir sincronización limpia desde la nube
    return initial;
  }

  saveAppointments(list, syncItem = null) {
    this.appointments = list;
    this.lastLocalUpdate = Date.now();
    try {
      localStorage.setItem('psios_appointments_v1', JSON.stringify(list));
      localStorage.setItem('psios_clinic_local_updated_at', this.lastLocalUpdate.toString());
    } catch (e) {
      console.warn('Error saving appointments:', e);
    }
    if (syncItem) {
      clinicSyncService.syncAppointment(syncItem);
    } else if (Array.isArray(list) && list.length > 0) {
      clinicSyncService.syncAppointment(list[0]);
    }
    // Sincronización automática con Cloudflare KV (Escritorio <-> Web)
    this.pushToCloudflare();
  }

  getLicenseKey() {
    const creds = licenseService.getSavedCredentials() || {};
    let key = creds.licenseKey || licenseService.getLicenseInfo()?.licenseKey;
    if (!key) {
      try {
        const lic = JSON.parse(localStorage.getItem('psios_license_v2') || localStorage.getItem('psios_license_v1') || '{}');
        key = lic.licenseKey;
      } catch {}
    }
    if (!key) {
      try {
        const sc = JSON.parse(localStorage.getItem('psios_saved_credentials_v2') || '{}');
        key = sc.licenseKey;
      } catch {}
    }
    return (key || '').trim().toUpperCase();
  }

  async pushToCloudflare() {
    try {
      const creds = licenseService.getSavedCredentials() || {};
      const licenseKey = this.getLicenseKey();
      let pwd = '';
      try {
        const b64 = localStorage.getItem('psios_user_pwd_hash');
        if (b64) pwd = atob(b64);
      } catch {}
      const username = creds.username || 'Profesional';
      const nowTime = this.lastLocalUpdate || Date.now();
      const isoTime = new Date(nowTime).toISOString();

      if (licenseKey) {
        const ok = await clinicSyncService.syncToCloudflare(this.patients, this.appointments, licenseKey, username, pwd, isoTime);
        if (ok) {
          localStorage.setItem('psios_clinic_remote_synced_at', nowTime.toString());
        }
      }
    } catch (e) {
      console.warn('Error enviando datos a Cloudflare KV:', e);
    }
  }

  initSyncIndicator() {
    const dot = document.getElementById('clinic-sync-dot');
    const text = document.getElementById('clinic-sync-text');
    if (!dot || !text) return;

    clinicSyncService.onStatusChange((status) => {
      dot.className = `sync-status-dot dot-${status}`;
      if (status === 'synced') {
        text.textContent = 'Cloudflare Sync';
      } else if (status === 'syncing') {
        text.textContent = 'Sincronizando...';
      } else if (status === 'offline') {
        text.textContent = 'Modo Offline';
      } else {
        text.textContent = 'Guardado Local';
      }
    });
  }

  async syncCloudData(isManual = false, forceRemote = false) {
    const syncBtn = document.getElementById('btn-clinic-manual-sync');
    if (syncBtn && isManual) {
      syncBtn.classList.add('syncing');
      const span = syncBtn.querySelector('span:last-child');
      if (span) span.textContent = 'Sincronizando...';
    }

    try {
      const creds = licenseService.getSavedCredentials() || {};
      const licenseKey = this.getLicenseKey();
      let pwd = '';
      try {
        const b64 = localStorage.getItem('psios_user_pwd_hash');
        if (b64) pwd = atob(b64);
      } catch {}
      const username = creds.username || 'Profesional';

      // 1. Restaurar y sincronizar datos desde Cloudflare KV (Multidispositivo)
      if (licenseKey) {
        const remote = await clinicSyncService.pullFromCloudflare(licenseKey, pwd);
        if (remote) {
          const remoteUpdatedAtStr = remote.updatedAt;
          const remoteTime = remoteUpdatedAtStr ? new Date(remoteUpdatedAtStr).getTime() : 0;
          const lastLocalTime = parseInt(localStorage.getItem('psios_clinic_local_updated_at') || '0', 10);
          const hasLocalData = localStorage.getItem('psios_patients_v1') !== null;

          const isRemoteNewer = remoteTime > lastLocalTime;
          const isFirstSync = !hasLocalData || lastLocalTime === 0;

          if (isRemoteNewer || isFirstSync || forceRemote) {
            // Adoptar exactamente la lista remota de pacientes y citas (incluyendo adiciones y eliminaciones)
            if (Array.isArray(remote.patients)) {
              this.patients = remote.patients.map(p => ClinicController.normalizePatient({
                ...p,
                evolutionNotes: Array.isArray(p.evolutionNotes) ? p.evolutionNotes : []
              }));
              try {
                localStorage.setItem('psios_patients_v1', JSON.stringify(this.patients));
              } catch {}
            }

            if (Array.isArray(remote.appointments)) {
              this.appointments = remote.appointments;
              try {
                localStorage.setItem('psios_appointments_v1', JSON.stringify(this.appointments));
              } catch {}
            }

            // Registrar exactamente la marca de tiempo remota para coherencia distributiva entre computadoras
            const markTime = remoteTime > 0 ? remoteTime : Date.now();
            this.lastLocalUpdate = markTime;
            localStorage.setItem('psios_clinic_local_updated_at', markTime.toString());
            localStorage.setItem('psios_clinic_remote_synced_at', markTime.toString());
            this.renderAll();
          } else if (lastLocalTime > remoteTime) {
            // Este equipo tiene cambios locales más recientes que la nube: sincronizar hacia Cloudflare
            await this.pushToCloudflare();
          }
        }
      }

      // 2. Respaldo complementario en Firestore si está configurado
      try {
        const merged = await clinicSyncService.pullPatientsFromCloud(this.patients);
        if (merged && merged.length > 0) {
          this.patients = merged.map(p => ClinicController.normalizePatient(p));
          try {
            localStorage.setItem('psios_patients_v1', JSON.stringify(this.patients));
          } catch {}
          this.renderAll();
        }
      } catch {}

      if (isManual) {
        const text = document.getElementById('clinic-sync-text');
        if (text) text.textContent = '¡Sincronizado!';
        setTimeout(() => {
          if (text) text.textContent = 'Cloudflare Sync';
        }, 3000);
      }
    } catch (err) {
      console.warn('Error al sincronizar datos clínicos con Cloudflare:', err);
    } finally {
      if (syncBtn && isManual) {
        syncBtn.classList.remove('syncing');
        const span = syncBtn.querySelector('span:last-child');
        if (span) span.textContent = 'Sincronizar';
      }
    }
  }

  // --- AUTOMATIC AGE CALCULATION ---
  calculateAge(birthdateStr) {
    if (!birthdateStr) return null;
    const parts = birthdateStr.split('-');
    if (parts.length !== 3) return null;
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const birth = new Date(y, m, d);
    if (isNaN(birth.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age >= 0 ? age : 0;
  }

  getTodayDateString() {
    return this.formatDateIso(new Date());
  }

  formatDateIso(dateObj) {
    const y = dateObj.getFullYear();
    const m = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const d = dateObj.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // --- CLOCK & DATE REAL-TIME ENGINE ---
  initClock() {
    const update = () => {
      if (typeof document !== 'undefined') {
        if (document.hidden) return;
        const clinicView = document.getElementById('view-clinic');
        if (!clinicView || !clinicView.classList.contains('active')) return;
      }
      const now = new Date();
      if (this.clockTimeEl) {
        const hh = now.getHours().toString().padStart(2, '0');
        const mm = now.getMinutes().toString().padStart(2, '0');
        const ss = now.getSeconds().toString().padStart(2, '0');
        this.clockTimeEl.textContent = `${hh}:${mm}:${ss}`;
      }
      if (this.clockDateEl) {
        const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const dayName = days[now.getDay()];
        const dayNum = now.getDate();
        const monthName = months[now.getMonth()];
        const year = now.getFullYear();
        this.clockDateEl.textContent = `${dayName}, ${dayNum} ${monthName} ${year}`;
      }
    };
    this._clockUpdateFn = update;
    update();
    this.clockInterval = setInterval(update, 1000);
  }

  // --- BIND EVENTS ---
  bindEvents() {
    // 1. Collapsible Sidebar toggle
    const setSidebarCollapsed = (collapsed) => {
      if (!this.sidebar) return;
      if (collapsed) {
        this.sidebar.classList.add('is-collapsed');
        if (this.btnToggleSidebar) {
          this.btnToggleSidebar.classList.add('is-collapsed-state');
          this.btnToggleSidebar.setAttribute('title', 'Desplegar barra lateral');
        }
      } else {
        this.sidebar.classList.remove('is-collapsed');
        if (this.btnToggleSidebar) {
          this.btnToggleSidebar.classList.remove('is-collapsed-state');
          this.btnToggleSidebar.setAttribute('title', 'Minimizar barra lateral');
        }
      }
    };

    if (this.btnSidebarCollapse) {
      this.btnSidebarCollapse.addEventListener('click', () => {
        setSidebarCollapsed(true);
      });
    }

    if (this.btnToggleSidebar) {
      this.btnToggleSidebar.addEventListener('click', () => {
        const isCollapsed = this.sidebar && this.sidebar.classList.contains('is-collapsed');
        setSidebarCollapsed(!isCollapsed);
      });
    }

    // 2. Sidebar Navigation Tabs
    this.sidebarTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;
        this.switchTab(targetTab);
        if (window.innerWidth <= 1024) {
          setSidebarCollapsed(true);
        }
      });
    });

    // Auto-close sidebar drawer on outside tap for mobile / tablet screens
    document.addEventListener('pointerdown', (e) => {
      if (window.innerWidth <= 1024 && this.sidebar && !this.sidebar.classList.contains('is-collapsed')) {
        const isClickInsideSidebar = this.sidebar.contains(e.target);
        const isClickToggle = this.btnToggleSidebar && this.btnToggleSidebar.contains(e.target);
        if (!isClickInsideSidebar && !isClickToggle) {
          setSidebarCollapsed(true);
        }
      }
    });

    // Default to collapsed sidebar on initial mobile load
    if (window.innerWidth <= 1024) {
      setSidebarCollapsed(true);
    }

    // 3. Modals open triggers
    const patientOpeners = [this.btnSidebarNewPatient, this.btnDashNewPatient, this.btnOpenPatientModal];
    patientOpeners.forEach(btn => {
      if (btn) btn.addEventListener('click', () => this.openPatientModal());
    });

    const apptOpeners = [this.btnSidebarNewAppt, this.btnDashNewAppt, this.btnOpenApptModal];
    apptOpeners.forEach(btn => {
      if (btn) btn.addEventListener('click', () => this.openApptModal());
    });

    // 4. Patient modal close & form
    if (this.btnClosePatient) this.btnClosePatient.addEventListener('click', () => this.closePatientModal());
    if (this.btnCancelPatient) this.btnCancelPatient.addEventListener('click', () => this.closePatientModal());
    if (this.patientModal) {
      this.patientModal.addEventListener('click', (e) => {
        if (e.target === this.patientModal) this.closePatientModal();
      });
    }

    // Live automatic age calculation on birthdate change
    if (this.patientBirthInput) {
      const handleAgeCalc = () => {
        const val = this.patientBirthInput.value;
        const age = this.calculateAge(val);
        if (this.errPatientBirth) this.errPatientBirth.classList.remove('visible');
        if (age !== null) {
          this.patientAgeVal.textContent = `${age} ${age === 1 ? 'año' : 'años'}`;
          this.patientAgeVal.classList.add('calculated');
        } else {
          this.patientAgeVal.textContent = '-- años';
          this.patientAgeVal.classList.remove('calculated');
        }
      };
      this.patientBirthInput.addEventListener('input', handleAgeCalc);
      this.patientBirthInput.addEventListener('change', handleAgeCalc);
    }

    if (this.patientNameInput) {
      this.patientNameInput.addEventListener('input', () => {
        if (this.errPatientName) this.errPatientName.classList.remove('visible');
      });
    }

    if (this.patientForm) {
      this.patientForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handlePatientSubmit();
      });
    }

    this.bindDisorderPicker(
      this.patientDisordersSearch,
      this.patientDisordersResults,
      this.patientDisordersSelected,
      () => this.patientDisordersDraft,
      () => {}
    );

    // 5. Appointment modal close & form
    if (this.btnCloseAppt) this.btnCloseAppt.addEventListener('click', () => this.closeApptModal());
    if (this.btnCancelAppt) this.btnCancelAppt.addEventListener('click', () => this.closeApptModal());
    if (this.apptModal) {
      this.apptModal.addEventListener('click', (e) => {
        if (e.target === this.apptModal) this.closeApptModal();
      });
    }

    if (this.apptTitleInput) {
      this.apptTitleInput.addEventListener('input', () => {
        if (this.errApptTitle) this.errApptTitle.classList.remove('visible');
      });
    }
    if (this.apptDateInput) {
      this.apptDateInput.addEventListener('input', () => {
        if (this.errApptDate) this.errApptDate.classList.remove('visible');
      });
    }
    if (this.apptTimeInput) {
      this.apptTimeInput.addEventListener('input', () => {
        if (this.errApptTime) this.errApptTime.classList.remove('visible');
      });
    }

    if (this.apptForm) {
      this.apptForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleApptSubmit();
      });
    }

    // 6. Patient search in Patients Tab (with RAF debouncing)
    if (this.patientsSearchBox) {
      let patSearchRaf = null;
      this.patientsSearchBox.addEventListener('input', () => {
        if (patSearchRaf) cancelAnimationFrame(patSearchRaf);
        patSearchRaf = requestAnimationFrame(() => {
          this.renderPatientsTable();
        });
      });
    }

    // 6.1 Delegated click listener for Patients Directory Table
    if (this.patientsContainer) {
      this.patientsContainer.addEventListener('click', (e) => {
        const sheetBtn = e.target.closest('[data-open-sheet-btn]');
        if (sheetBtn) {
          e.stopPropagation();
          const patId = sheetBtn.getAttribute('data-open-sheet-btn');
          if (patId) this.openPatientSheet(patId);
          return;
        }

        const exportBtn = e.target.closest('[data-export-patient]');
        if (exportBtn) {
          e.stopPropagation();
          const patId = exportBtn.getAttribute('data-export-patient');
          if (patId) this.openExportModal(patId);
          return;
        }

        const apptBtn = e.target.closest('[data-appt-for-patient]');
        if (apptBtn) {
          e.stopPropagation();
          const patId = apptBtn.getAttribute('data-appt-for-patient');
          this.openApptModal();
          if (this.apptPatientSelect) {
            this.apptPatientSelect.value = patId;
          }
          return;
        }

        const deleteBtn = e.target.closest('[data-delete-patient]');
        if (deleteBtn) {
          e.stopPropagation();
          const patId = deleteBtn.getAttribute('data-delete-patient');
          const pat = this.patients.find(x => x.id === patId);
          if (pat && confirm(`¿Deseas eliminar a ${pat.name} del directorio clínico?`)) {
            const updated = this.patients.filter(x => x.id !== patId);
            this.savePatients(updated);
            clinicSyncService.deletePatientFromCloud(patId);
            this.renderAll();
          }
          return;
        }

        const row = e.target.closest('.patient-table-row:not(.patient-table-header)');
        if (row) {
          const patId = row.getAttribute('data-table-patient-id');
          if (patId) this.openPatientSheet(patId);
        }
      });
    }

    // 6.2 Delegated click listener for Agenda Feed
    if (this.agendaFeedList) {
      this.agendaFeedList.addEventListener('click', (e) => {
        const link = e.target.closest('[data-open-patient-id]');
        if (link) {
          e.stopPropagation();
          const patId = link.getAttribute('data-open-patient-id');
          if (patId) this.openPatientSheet(patId);
          return;
        }

        const deleteBtn = e.target.closest('[data-delete-appt]');
        if (deleteBtn) {
          e.stopPropagation();
          const apptId = deleteBtn.getAttribute('data-delete-appt');
          if (confirm('¿Deseas cancelar y eliminar esta cita de la agenda?')) {
            const updated = this.appointments.filter(x => x.id !== apptId);
            this.saveAppointments(updated);
            clinicSyncService.deleteAppointmentFromCloud(apptId);
            this.renderAll();
          }
        }
      });
    }

    // 6.3 Delegated click listeners for Dashboard Lists
    if (this.dashTodayList) {
      this.dashTodayList.addEventListener('click', (e) => {
        const link = e.target.closest('[data-open-patient-id]');
        if (link) {
          e.stopPropagation();
          const patId = link.getAttribute('data-open-patient-id');
          if (patId) this.openPatientSheet(patId);
        }
      });
    }
    if (this.dashRecentList) {
      this.dashRecentList.addEventListener('click', (e) => {
        const card = e.target.closest('.recent-patient-card, [data-card-patient-id], [data-view-patient-id]');
        if (card) {
          const pid = card.getAttribute('data-card-patient-id') || card.getAttribute('data-view-patient-id');
          if (pid) this.openPatientSheet(pid);
        }
      });
    }

    // 7. Calendar month navigation controls
    if (this.btnDashCalPrev) {
      this.btnDashCalPrev.addEventListener('click', () => {
        this.changeMonth(-1);
      });
    }
    if (this.btnDashCalNext) {
      this.btnDashCalNext.addEventListener('click', () => {
        this.changeMonth(1);
      });
    }
    if (this.btnFullCalPrev) {
      this.btnFullCalPrev.addEventListener('click', () => {
        this.changeMonth(-1);
      });
    }
    if (this.btnFullCalNext) {
      this.btnFullCalNext.addEventListener('click', () => {
        this.changeMonth(1);
      });
    }
    if (this.btnFullCalToday) {
      this.btnFullCalToday.addEventListener('click', () => {
        const now = new Date();
        this.viewYear = now.getFullYear();
        this.viewMonth = now.getMonth();
        this.selectedCalFilterDate = this.getTodayDateString();
        this.renderCalendars();
        this.renderAppointmentsAgenda();
      });
    }

    // 8. Patient Sheet Modal (Ficha Clínica Expandida)
    if (this.btnCloseSheet) {
      this.btnCloseSheet.addEventListener('click', () => this.closePatientSheet());
    }
    if (this.btnCloseSheetFooter) {
      this.btnCloseSheetFooter.addEventListener('click', () => this.closePatientSheet());
    }
    if (this.sheetModal) {
      this.sheetModal.addEventListener('click', (e) => {
        if (e.target === this.sheetModal) this.closePatientSheet();
      });
    }
    if (this.btnSheetNewAppt) {
      this.btnSheetNewAppt.addEventListener('click', () => {
        const patId = this.activeSheetPatientId;
        this.closePatientSheet();
        this.openApptModal();
        if (this.apptPatientSelect && patId) {
          this.apptPatientSelect.value = patId;
        }
      });
    }
    if (this.btnSheetPrint) {
      this.btnSheetPrint.addEventListener('click', () => {
        window.print();
      });
    }
    if (this.btnSheetEditDisorders) {
      this.btnSheetEditDisorders.addEventListener('click', () => this.openSheetDisorderEditor(true));
    }

    // Manual Cloudflare Sync Button
    const btnManualSync = document.getElementById('btn-clinic-manual-sync');
    if (btnManualSync) {
      btnManualSync.addEventListener('click', () => {
        this.syncCloudData(true);
      });
    }

    // Drawing Viewer (Lightbox) Events
    if (this.btnCloseViewer) this.btnCloseViewer.addEventListener('click', () => this.closeDrawingViewer());
    if (this.btnCloseViewerFooter) this.btnCloseViewerFooter.addEventListener('click', () => this.closeDrawingViewer());
    if (this.viewerModal) {
      this.viewerModal.addEventListener('click', (e) => {
        if (e.target === this.viewerModal) this.closeDrawingViewer();
      });
    }
    if (this.btnDownloadViewer) {
      this.btnDownloadViewer.addEventListener('click', () => {
        if (this.activeViewerNote && this.activeViewerNote.drawing) {
          const dateSafe = (this.activeViewerNote.dateStr || 'apunte').replace(/[^a-zA-Z0-9]/g, '_');
          this.downloadDrawing(this.activeViewerNote.drawing, `Apunte_${dateSafe}.png`);
        }
      });
    }

    // Global Escape Key to close open modals
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (this.modalExport && this.modalExport.classList.contains('active')) {
          this.closeExportModal();
        } else if (this.modalImport && this.modalImport.classList.contains('active')) {
          this.closeImportModal();
        } else if (this.viewerModal && this.viewerModal.classList.contains('active')) {
          this.closeDrawingViewer();
        } else if (this.activeNotebook && this.activeNotebook.isFullscreen) {
          this.activeNotebook.toggleFullscreen();
        } else if (this.sheetModal && this.sheetModal.classList.contains('active')) {
          this.closePatientSheet();
        } else if (this.patientModal && this.patientModal.classList.contains('active')) {
          this.closePatientModal();
        } else if (this.apptModal && this.apptModal.classList.contains('active')) {
          this.closeApptModal();
        }
      }
    });

    this.bindCryptoModals();
  }

  openDrawingViewer(note, patientName = '') {
    if (!this.viewerModal) return;
    this.activeViewerNote = note;
    if (this.viewerImg) this.viewerImg.src = note.drawing || '';
    if (this.viewerTitle) this.viewerTitle.textContent = note.text || 'Apunte Clínico Manuscrito';
    if (this.viewerDate) this.viewerDate.textContent = `📅 Sesión: ${note.dateStr} ${patientName ? `• Paciente: ${patientName}` : ''}`;
    this.viewerModal.classList.add('active');
    this.viewerModal.setAttribute('aria-hidden', 'false');
  }

  closeDrawingViewer() {
    if (!this.viewerModal) return;
    this.viewerModal.classList.remove('active');
    this.viewerModal.setAttribute('aria-hidden', 'true');
    this.activeViewerNote = null;
  }

  downloadDrawing(dataUrl, filename = 'apunte_clinico.png') {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  onActivated() {
    triggerKineticTitleAnimation(this.titleEl);
    if (this._clockUpdateFn) this._clockUpdateFn();
    this.syncDoctorProfile();
    this.renderAll();
    this.syncCloudData(false);
  }

  getCurrentDoctor() {
    let doctorName = 'Profesional Clínico';
    let doctorId = 'doc_default';
    const licenseKey = this.getLicenseKey();

    try {
      const userRaw = localStorage.getItem('psios_user_profile');
      if (userRaw) {
        const user = JSON.parse(userRaw);
        if (user.doctorFullName) {
          doctorName = user.doctorFullName;
        } else if (user.rawName) {
          doctorName = `${user.displayTitle || user.title || 'Dr.'} ${user.rawName}`.trim();
        }

        if (user.doctorId) {
          doctorId = user.doctorId;
        } else if (user.uid) {
          doctorId = user.uid;
        } else if (user.doctorFullName) {
          doctorId = 'doc_' + user.doctorFullName.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
        } else if (user.rawName) {
          doctorId = 'doc_' + user.rawName.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
        }
      }
    } catch {}

    const authUser = authService.getCurrentUser();
    if (authUser) {
      if (!doctorId || doctorId === 'doc_default') doctorId = authUser.uid;
      if (!doctorName || doctorName === 'Profesional Clínico') doctorName = authUser.displayName;
    }

    if (!doctorId || doctorId === 'doc_default') {
      if (licenseKey) doctorId = 'doc_lic_' + licenseKey.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
    }

    return { doctorId, doctorName, licenseKey };
  }

  getDoctorPatients() {
    const doc = this.getCurrentDoctor();
    let hasUnassigned = false;

    // Filter patients belonging to current doctor
    // (If a legacy patient has no doctorId, claim it for this active doctor so no data is lost)
    this.patients.forEach(p => {
      if (!p.doctorId) {
        p.doctorId = doc.doctorId;
        p.doctorName = doc.doctorName;
        hasUnassigned = true;
      }
    });

    if (hasUnassigned) {
      try {
        localStorage.setItem('psios_patients_v1', JSON.stringify(this.patients));
      } catch {}
    }

    return this.patients.filter(p => p.doctorId === doc.doctorId);
  }

  getDoctorAppointments() {
    const doc = this.getCurrentDoctor();
    const docPatientIds = new Set(this.getDoctorPatients().map(p => p.id));
    let hasUnassigned = false;

    this.appointments.forEach(a => {
      if (!a.doctorId) {
        if (a.patientId && docPatientIds.has(a.patientId)) {
          a.doctorId = doc.doctorId;
          hasUnassigned = true;
        }
      }
    });

    if (hasUnassigned) {
      try {
        localStorage.setItem('psios_appointments_v1', JSON.stringify(this.appointments));
      } catch {}
    }

    return this.appointments.filter(a => {
      if (a.doctorId) return a.doctorId === doc.doctorId;
      if (a.patientId && docPatientIds.has(a.patientId)) return true;
      return false;
    });
  }

  syncDoctorProfile() {
    try {
      const doc = this.getCurrentDoctor();
      const userRaw = localStorage.getItem('psios_user_profile');
      let title = 'Dr.';
      let firstName = 'Profesional';
      let gender = 'male';

      if (userRaw) {
        const user = JSON.parse(userRaw);
        title = user.displayTitle || user.title || 'Dr.';
        firstName = user.firstName || user.rawName || 'Profesional';
        gender = user.gender || 'male';
      }

      const docDisplay = `${title} ${firstName}`;

      if (this.sidebarDocName) {
        this.sidebarDocName.textContent = docDisplay;
      }
      if (this.sidebarDocAvatar) {
        if (gender === 'female') this.sidebarDocAvatar.textContent = '👩‍⚕️';
        else if (gender === 'male') this.sidebarDocAvatar.textContent = '👨‍⚕️';
        else this.sidebarDocAvatar.textContent = '🧠';
      }

      const headerDocName = document.getElementById('clinic-header-doc-name');
      if (headerDocName) headerDocName.textContent = doc.doctorName || docDisplay;

      const headerDocAvatar = document.getElementById('clinic-header-doc-avatar');
      if (headerDocAvatar) {
        if (gender === 'female') headerDocAvatar.textContent = '👩‍⚕️';
        else if (gender === 'male') headerDocAvatar.textContent = '👨‍⚕️';
        else headerDocAvatar.textContent = '🧠';
      }

      const importDocBadge = document.getElementById('import-doc-name-badge');
      if (importDocBadge) importDocBadge.textContent = doc.doctorName || docDisplay;
    } catch (e) {
      console.warn('Could not sync doctor profile:', e);
    }
  }

  switchTab(targetTab) {
    this.sidebarTabs.forEach(t => {
      const isTarget = t.dataset.tab === targetTab;
      t.classList.toggle('active', isTarget);
      t.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    Object.keys(this.subviews).forEach(key => {
      const el = this.subviews[key];
      if (el) {
        el.classList.toggle('active', key === targetTab);
      }
    });

    // Re-render relevant data surfaces
    if (targetTab === 'dashboard') {
      this.renderDashboard();
    } else if (targetTab === 'patients') {
      this.renderPatientsTable();
    } else if (targetTab === 'appointments') {
      this.renderCalendars();
      this.renderAppointmentsAgenda();
    }
  }

  changeMonth(delta) {
    this.viewMonth += delta;
    if (this.viewMonth < 0) {
      this.viewMonth = 11;
      this.viewYear--;
    } else if (this.viewMonth > 11) {
      this.viewMonth = 0;
      this.viewYear++;
    }
    this.renderCalendars();
  }

  // --- SELECCIÓN DE PROBLEMAS / TRASTORNOS POR PACIENTE ---
  renderDisorderResults(query, resultsEl, selectedEl, draft, onChange) {
    if (!resultsEl || !selectedEl) return;
    const norm = ClinicController.escapeHtml(query || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const selectedIds = new Set((draft || []).map(d => d.id));
    const matches = this.getClinicalDisorderOptions()
      .filter(d => !selectedIds.has(d.id))
      .filter(d => !norm || `${d.label} ${d.code} ${d.category} ${(d.aliases || []).join(' ')}`
        .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(norm))
      .slice(0, 12);

    resultsEl.innerHTML = matches.length
      ? matches.map(d => `
          <button type="button" class="psios-disorder-option" data-disorder-id="${ClinicController.escapeHtml(d.id)}">
            <span class="psios-disorder-option-label">${ClinicController.escapeHtml(d.label)}</span>
            <span class="psios-disorder-option-meta">${ClinicController.escapeHtml([d.code, d.category].filter(Boolean).join(' · '))}</span>
          </button>`).join('')
      : `<span class="psios-disorder-empty">Sin coincidencias en el catálogo clínico.</span>`;

    selectedEl.innerHTML = (draft || []).map(d => `
      <span class="psios-disorder-chip">
        ${ClinicController.escapeHtml(d.label)}
        <button type="button" class="psios-disorder-remove" data-remove-disorder="${ClinicController.escapeHtml(d.id)}" title="Quitar ${ClinicController.escapeHtml(d.label)}">✕</button>
      </span>`).join('') || `<span class="psios-disorder-empty">Sin trastornos seleccionados.</span>`;

    resultsEl.querySelectorAll('[data-disorder-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const option = this.getClinicalDisorderOptions().find(d => d.id === btn.getAttribute('data-disorder-id'));
        if (option && !(draft || []).some(d => d.id === option.id)) draft.push(option);
        if (onChange) onChange(draft);
        this.renderDisorderResults('', resultsEl, selectedEl, draft, onChange);
      });
    });
    selectedEl.querySelectorAll('[data-remove-disorder]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-remove-disorder');
        const index = draft.findIndex(d => d.id === id);
        if (index >= 0) draft.splice(index, 1);
        if (onChange) onChange(draft);
        this.renderDisorderResults('', resultsEl, selectedEl, draft, onChange);
      });
    });
  }

  bindDisorderPicker(searchEl, resultsEl, selectedEl, getDraft, onChange) {
    if (!searchEl || !resultsEl || !selectedEl) return;
    searchEl.addEventListener('input', () => {
      this.renderDisorderResults(searchEl.value, resultsEl, selectedEl, getDraft(), onChange);
    });
    searchEl.addEventListener('focus', () => {
      this.renderDisorderResults(searchEl.value, resultsEl, selectedEl, getDraft(), onChange);
    });
  }

  openSheetDisorderEditor(open = true) {
    const editor = document.getElementById('sheet-disorder-editor');
    if (!editor || !this.activeSheetPatientId) return;
    editor.hidden = !open;
    if (open) {
      const patient = this.patients.find(p => p.id === this.activeSheetPatientId);
      if (patient) this.sheetDisorderDraft = (patient.disorders || []).map(d => ({ ...d }));
      this.renderDisorderResults(
        document.getElementById('sheet-disorders-search')?.value || '',
        document.getElementById('sheet-disorders-results'),
        document.getElementById('sheet-disorders-selected'),
        this.sheetDisorderDraft,
        () => {}
      );
      setTimeout(() => document.getElementById('sheet-disorders-search')?.focus(), 50);
    }
  }

  saveSheetDisorders() {
    const patient = this.patients.find(p => p.id === this.activeSheetPatientId);
    if (!patient) return;
    patient.disorders = (this.sheetDisorderDraft || []).map(d => ({ ...d }));
    patient.updatedAt = new Date().toISOString();
    this.savePatients(this.patients, patient);
    const patientId = patient.id;
    this.openPatientSheet(patientId);
    this.renderAll();
  }

  // --- MODAL: AGREGAR PACIENTE ---
  openPatientModal() {
    if (!this.patientModal) return;
    if (this.patientForm) this.patientForm.reset();
    this.patientDisordersDraft = [];
    this.renderDisorderResults('', this.patientDisordersResults, this.patientDisordersSelected, this.patientDisordersDraft, () => {});
    if (this.patientAgeVal) {
      this.patientAgeVal.textContent = '-- años';
      this.patientAgeVal.classList.remove('calculated');
    }
    if (this.errPatientName) this.errPatientName.classList.remove('visible');
    if (this.errPatientBirth) this.errPatientBirth.classList.remove('visible');

    this.patientModal.classList.add('active');
    this.patientModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      if (this.patientNameInput) this.patientNameInput.focus();
    }, 200);
  }

  closePatientModal() {
    if (!this.patientModal) return;
    this.patientModal.classList.remove('active');
    this.patientModal.setAttribute('aria-hidden', 'true');
  }

  handlePatientSubmit() {
    const name = (this.patientNameInput?.value || '').trim();
    const birthdate = this.patientBirthInput?.value || '';

    let hasError = false;
    if (!name) {
      if (this.errPatientName) this.errPatientName.classList.add('visible');
      hasError = true;
    }
    if (!birthdate) {
      if (this.errPatientBirth) this.errPatientBirth.classList.add('visible');
      hasError = true;
    }

    if (hasError) return;

    const age = this.calculateAge(birthdate);
    const genderEl = this.patientForm.querySelector('input[name="patient_gender"]:checked');
    const gender = genderEl ? genderEl.value : 'other';
    const phone = (this.patientPhoneInput?.value || '').trim();
    const notes = (this.patientNotesInput?.value || '').trim();
    const currentDoc = this.getCurrentDoctor();

    const newPatient = {
      id: `pat-${Date.now()}`,
      name,
      birthdate,
      age: age !== null ? age : 0,
      gender,
      phone: phone || 'No informado',
      notes: notes || 'Sin notas clínicas preliminares.',
      doctorId: currentDoc.doctorId,
      doctorName: currentDoc.doctorName,
      evolutionNotes: [],
      disorders: (this.patientDisordersDraft || []).map(d => ({ ...d })),
      assessments: [],
      createdAt: Date.now(),
      updatedAt: new Date().toISOString()
    };

    const updated = [newPatient, ...this.patients];
    this.savePatients(updated);

    this.closePatientModal();
    this.renderAll();
  }

  /** Guarda un resultado de evaluación en la ficha clínica del paciente. */
  savePatientAssessment(assessmentId, result, patientId) {
    const patient = this.patients.find(p => p.id === patientId);
    if (!patient || !result) return false;
    if (!Array.isArray(patient.assessments)) patient.assessments = [];
    patient.assessments.unshift({
      id: `ass-${Date.now()}`,
      assessmentId,
      ...result
    });
    patient.updatedAt = new Date().toISOString();
    this.savePatients(this.patients, patient);
    this.renderAll();
    if (this.sheetModal?.classList.contains('active') && this.activeSheetPatientId === patientId) {
      this.openPatientSheet(patientId);
    }
    return true;
  }

  /** Sugerencias dinámicas derivadas de la edad, notas y trastornos del paciente. */
  getPatientResourceSuggestions(patient) {
    const text = [patient.notes, ...(patient.disorders || []).map(d => d.label)]
      .join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const rules = [
      { test: /suicid|autolesion|ideacion/, ids: ['evaluacion-riesgo-suicida'] },
      { test: /ansiedad|ansios|panico|fobia|estres|obses|compuls/, ids: ['evaluacion-ansiedad-panico', 'evaluacion-fobias-ansiedad-social', 'evaluacion-sintomas-obsesivos-ybocs'] },
      { test: /depres|animo|triste|desesperanza|duelo/, ids: ['evaluacion-afectividad-animo'] },
      { test: /alcohol|sustancia|drog|consumo|adiccion/, ids: ['evaluacion-consumo-alcohol-cage'] },
      { test: /memoria|demencia|delir|conciencia|glasgow|cognit|alzheimer/, ids: ['evaluacion-examen-estado-mental-global', 'evaluacion-conciencia-delirium-cam', 'evaluacion-conciencia-glasgow'] },
      { test: /personalidad|rasgo|limitrofe/, ids: ['evaluacion-trastornos-personalidad'] },
      { test: /insomnio|sueno|dormir| pesadilla|sonambul/, ids: ['evaluacion-examen-estado-mental-global'] },
      { test: /psicometr|test|barem|medicion|confiabilidad/, ids: ['introduccion-psicometria-tornimbeni', 'tests-psicologicos-anastasi-urbina', 'confiabilidad-error-estandar-medicion'] },
      { test: /desarrollo|infantil|lactante|neurodesarrollo|lateralidad|escolar/, ids: ['eedp-desarrollo-psicomotor', 'nelson-ortiz-escala-abreviada', 'test-harris-lateralidad'] }
    ];
    if (patient.age !== undefined && patient.age !== null && patient.age <= 6) {
      rules.push({ test: /.*/, ids: ['eedp-desarrollo-psicomotor', 'nelson-ortiz-escala-abreviada'] });
    }
    const pool = [
      ...(Array.isArray(LIBRARY_CATALOG) ? LIBRARY_CATALOG : []),
      ...(Array.isArray(ADDITIONAL_CLINICAL_CATALOG) ? ADDITIONAL_CLINICAL_CATALOG : [])
    ];
    const seen = new Set();
    const suggestions = [];
    rules.forEach(rule => {
      if (!rule.test.test(text)) return;
      rule.ids.forEach(id => {
        if (seen.has(id)) return;
        const item = pool.find(x => x && x.id === id);
        if (!item) return;
        seen.add(id);
        suggestions.push(item);
      });
    });
    if (suggestions.length === 0) {
      ['tests-psicologicos-anastasi-urbina', 'introduccion-psicometria-tornimbeni'].forEach(id => {
        const item = pool.find(x => x && x.id === id);
        if (item && !seen.has(id)) { seen.add(id); suggestions.push(item); }
      });
    }
    return suggestions.slice(0, 4);
  }

  // --- MODAL: FICHA CLÍNICA EXPANDIDA (HOJA COMPLETA DE PACIENTE) ---
  openPatientSheet(patientId) {
    if (!this.sheetModal) return;
    const currentDoc = this.getCurrentDoctor();
    const patient = this.patients.find(p => p.id === patientId);
    if (!patient) return;

    // Security check: Verify doctor ownership
    if (patient.doctorId && patient.doctorId !== currentDoc.doctorId) {
      alert(`🔒 Acceso Denegado: Esta historia clínica es privada y pertenece al profesional ${patient.doctorName || 'asignado'}. No está disponible para tu cuenta.`);
      return;
    }

    // Auto-claim unassigned legacy patient
    if (!patient.doctorId) {
      patient.doctorId = currentDoc.doctorId;
      patient.doctorName = currentDoc.doctorName;
      this.savePatients(this.patients, patient);
    }

    this.activeSheetPatientId = patientId;
    if (!Array.isArray(patient.evolutionNotes)) {
      patient.evolutionNotes = [];
    }
    this.sheetDisorderEditorOpen = false;
    this.sheetDisorderDraft = (patient.disorders || []).map(d => ({ ...d }));

    const escape = ClinicController.escapeHtml;
    const disordersHtml = (patient.disorders || []).length
      ? patient.disorders.map(d => `<span class="psios-disorder-chip">${escape(d.label)}${d.code ? ` <small>${escape(d.code)}</small>` : ''}</span>`).join('')
      : '<span class="psios-disorder-empty">Sin trastornos registrados. Usa «Editar trastornos» para seleccionarlos del catálogo.</span>';

    const suggestions = this.getPatientResourceSuggestions(patient);
    const suggestionsHtml = suggestions.map(item => `
      <button type="button" class="psios-suggestion-card" data-suggestion-id="${escape(item.id)}">
        <span class="psios-suggestion-icon">${escape(item.icon || '📘')}</span>
        <span class="psios-suggestion-body">
          <strong>${escape(item.title)}</strong>
          <small>${escape(item.categoryLabel || item.category || 'Recurso de la biblioteca')}</small>
        </span>
        <span class="psios-suggestion-arrow">→</span>
      </button>`).join('');

    const assessmentsHtml = (patient.assessments || []).length
      ? patient.assessments.slice(0, 5).map(a => `
          <div class="psios-assessment-history-item">
            <strong>${escape(a.title || a.assessmentId)}</strong>
            <span>${escape(a.score ?? '—')}${a.max ? ` / ${escape(a.max)}` : ''} · ${escape(a.date || '')}</span>
            <small>${escape(a.interpretation || '')}</small>
          </div>`).join('')
      : '<span class="psios-disorder-empty">Aún no hay evaluaciones puntuables guardadas para este paciente.</span>';

    const avatar = patient.gender === 'female' ? '👩' : (patient.gender === 'male' ? '👨' : '🧑');
    const genderLabels = {
      female: 'Femenino',
      male: 'Masculino',
      other: 'No binario / No especificado'
    };
    const genderText = genderLabels[patient.gender] || 'No especificado';

    // Header updates
    if (this.sheetAvatar) this.sheetAvatar.textContent = avatar;
    if (this.sheetName) this.sheetName.textContent = patient.name;
    if (this.sheetDemographics) {
      this.sheetDemographics.textContent = `${patient.age} años • Género ${genderText} • F. Nac: ${patient.birthdate}`;
    }
    if (this.sheetCodeTag) {
      const cleanId = patient.id.replace(/^pat-/, '');
      this.sheetCodeTag.textContent = `HC-${cleanId.substring(0, 8).toUpperCase()}`;
    }
    if (this.sheetStatusTag) {
      this.sheetStatusTag.textContent = `Paciente Activo • ${patient.doctorName || currentDoc.doctorName}`;
    }

    // Filter appointments for this patient
    const patientAppts = this.appointments
      .filter(a => a.patientId === patientId)
      .sort((a, b) => {
        const cmp = b.date.localeCompare(a.date);
        return cmp !== 0 ? cmp : b.time.localeCompare(a.time);
      });

    const renderEvolutionList = () => {
      const historyEl = document.getElementById('sheet-evolution-history-list');
      if (!historyEl) return;
      if (!patient.evolutionNotes || patient.evolutionNotes.length === 0) {
        historyEl.innerHTML = `
          <div style="padding: 1.25rem; text-align: center; color: var(--text-tertiary); font-size: 0.82rem; background: rgba(0,0,0,0.015); border-radius: 12px; border: 1px dashed rgba(0,0,0,0.08);">
            Sin notas de evolución registradas aún. Ingresa un apunte de texto o manuscrito arriba.
          </div>
        `;
        return;
      }
      historyEl.innerHTML = patient.evolutionNotes.map(n => {
        const isDrawing = Boolean(n.drawing);
        if (isDrawing) {
          return `
            <div class="sheet-evolution-item sheet-evolution-drawing-item" data-note-item-id="${n.id}">
              <div class="sheet-evolution-header-row">
                <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                  <span class="sheet-evolution-date">📅 ${n.dateStr}</span>
                  <span class="sheet-note-type-pill">✍️ Apunte de Pizarra</span>
                </div>
                <div class="sheet-evolution-item-actions">
                  <button type="button" class="btn-note-action" data-zoom-drawing-id="${n.id}" title="Ver apunte a pantalla completa">🔍 Ampliar</button>
                  <button type="button" class="btn-note-action" data-dl-drawing-id="${n.id}" title="Descargar imagen">📥 Descargar</button>
                  <button type="button" class="btn-note-action" data-delete-ev-id="${n.id}" title="Eliminar nota" style="color: #b91c1c;">🗑️</button>
                </div>
              </div>
              ${n.text ? `<p class="sheet-drawing-caption">${n.text}</p>` : ''}
              <div class="sheet-drawing-card-wrapper" data-zoom-drawing-id="${n.id}" title="Click para ver en tamaño completo">
                <img src="${n.drawing}" class="sheet-drawing-img-preview" alt="Apunte clínico manuscrito" loading="lazy" />
                <div class="sheet-drawing-hover-overlay">
                  <span>🔍 Click para ampliar</span>
                </div>
              </div>
            </div>
          `;
        }

        return `
          <div class="sheet-evolution-item" data-note-item-id="${n.id}">
            <div class="sheet-evolution-header-row">
              <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
                <span class="sheet-evolution-date">📅 ${n.dateStr}</span>
                <span class="sheet-note-type-pill text-pill">⌨️ Nota de Texto</span>
              </div>
              <div class="sheet-evolution-item-actions">
                <button type="button" class="btn-note-action" data-delete-ev-id="${n.id}" title="Eliminar nota" style="color: #b91c1c;">🗑️</button>
              </div>
            </div>
            <p style="margin: 0; white-space: pre-wrap;">${n.text}</p>
          </div>
        `;
      }).join('');

      // Wire zoom listeners
      const zoomBtns = historyEl.querySelectorAll('[data-zoom-drawing-id]');
      zoomBtns.forEach(el => {
        el.addEventListener('click', () => {
          const noteId = el.getAttribute('data-zoom-drawing-id');
          const note = patient.evolutionNotes.find(x => x.id === noteId);
          if (note) this.openDrawingViewer(note, patient.name);
        });
      });

      // Wire download listeners
      const dlBtns = historyEl.querySelectorAll('[data-dl-drawing-id]');
      dlBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const noteId = btn.getAttribute('data-dl-drawing-id');
          const note = patient.evolutionNotes.find(x => x.id === noteId);
          if (note && note.drawing) {
            this.downloadDrawing(note.drawing, `Apunte_${patient.name.replace(/\s+/g, '_')}_${note.id}.png`);
          }
        });
      });

      // Wire delete listeners
      const deleteBtns = historyEl.querySelectorAll('[data-delete-ev-id]');
      deleteBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const noteId = btn.getAttribute('data-delete-ev-id');
          if (confirm('¿Deseas eliminar esta nota de la historia clínica?')) {
            patient.evolutionNotes = patient.evolutionNotes.filter(x => x.id !== noteId);
            this.savePatients(this.patients);
            renderEvolutionList();
          }
        });
      });
    };

    // Render body content
    if (this.sheetContent) {
      this.sheetContent.innerHTML = `
        <!-- Demographic summary tiles -->
        <div class="sheet-demographics-grid">
          <div class="sheet-tile">
            <span class="sheet-tile-label">Edad Cronológica</span>
            <span class="sheet-tile-val">${patient.age} años</span>
            <span class="sheet-tile-sub">Nacimiento: ${patient.birthdate}</span>
          </div>
          <div class="sheet-tile">
            <span class="sheet-tile-label">Identidad de Género</span>
            <span class="sheet-tile-val">${genderText}</span>
            <span class="sheet-tile-sub">Registro clínico</span>
          </div>
          <div class="sheet-tile">
            <span class="sheet-tile-label">Contacto Primario</span>
            <span class="sheet-tile-val" style="font-size: 0.9rem;">${patient.phone || 'No registrado'}</span>
            <span class="sheet-tile-sub">Vía telefónica / WhatsApp</span>
          </div>
          <div class="sheet-tile">
            <span class="sheet-tile-label">Consultas Agendadas</span>
            <span class="sheet-tile-val">${patientAppts.length} ${patientAppts.length === 1 ? 'sesión' : 'sesiones'}</span>
            <span class="sheet-tile-sub">${patientAppts.length > 0 ? 'En curso' : 'Sin citas agendadas'}</span>
          </div>
        </div>

        <!-- Anamnesis / Motivo de Consulta -->
        <div class="sheet-section-card">
          <div class="sheet-section-header">
            <h3 class="sheet-section-heading">📝 Motivo de Consulta e Historia Clínica</h3>
            <span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">Ingreso Inicial</span>
          </div>
          <p class="sheet-notes-paragraph">${patient.notes || 'Sin antecedentes ni notas clínicas preliminares cargadas.'}</p>
        </div>

        <!-- Timeline of Appointments -->
        <div class="sheet-section-card">
          <div class="sheet-section-header">
            <h3 class="sheet-section-heading">📅 Sesiones y Citas del Paciente (${patientAppts.length})</h3>
            <button type="button" class="btn-row-action" id="btn-sheet-inline-new-appt" style="font-size: 0.76rem;">+ Nueva Cita</button>
          </div>
          <div class="sheet-appts-timeline">
            ${patientAppts.length === 0 ? `
              <div style="padding: 1.25rem; text-align: center; color: var(--text-secondary); background: rgba(0,0,0,0.015); border-radius: 12px; font-size: 0.82rem;">
                No hay sesiones agendadas para este paciente todavía.
              </div>
            ` : patientAppts.map(appt => {
              const modLabels = {
                presencial: 'Presencial',
                online: 'Online',
                evaluacion: 'Evaluación',
                devolucion: 'Devolución',
                supervision: 'Supervisión'
              };
              const label = modLabels[appt.modality] || 'Consulta';
              return `
                <div class="sheet-appt-row">
                  <div style="display: flex; align-items: center; gap: 0.85rem;">
                    <span class="appt-time-pill" style="min-width: 58px; text-align: center;">${appt.time}</span>
                    <div>
                      <strong style="font-size: 0.88rem; color: var(--text-primary); display: block;">${appt.title}</strong>
                      <span style="font-size: 0.75rem; color: var(--text-tertiary);">Fecha: ${appt.date} • ${appt.notes}</span>
                    </div>
                  </div>
                  <span class="appt-badge">${label}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Problemas / trastornos seleccionados para este paciente -->
        <div class="sheet-section-card" id="sheet-disorders-section">
          <div class="sheet-section-header">
            <h3 class="sheet-section-heading">🏷️ Problemas / Trastornos del Paciente</h3>
            <button type="button" class="btn-row-action" id="btn-sheet-edit-disorders-inline" style="font-size: 0.76rem;">Editar trastornos</button>
          </div>
          <div class="psios-disorder-selected" id="sheet-disorders-display">${disordersHtml}</div>
          <div class="psios-sheet-disorder-editor" id="sheet-disorder-editor" hidden>
            <input type="text" id="sheet-disorders-search" class="modal-text-input" placeholder="Buscar trastorno, síndrome o cuadro clínico..." autocomplete="off" />
            <div id="sheet-disorders-results" class="psios-disorder-results"></div>
            <div id="sheet-disorders-selected" class="psios-disorder-selected"></div>
            <p class="psios-assess-disclaimer">${escape(CLINICAL_PROBLEM_DISCLAIMER)}</p>
            <div class="psios-sheet-disorder-actions">
              <button type="button" class="modal-btn-cancel" id="btn-sheet-disorders-cancel">Cancelar</button>
              <button type="button" class="modal-btn-submit" id="btn-sheet-disorders-save">Guardar trastornos</button>
            </div>
          </div>
        </div>

        <!-- Resultados de evaluaciones guardadas -->
        <div class="sheet-section-card">
          <div class="sheet-section-header">
            <h3 class="sheet-section-heading">📊 Evaluaciones Registradas</h3>
            <span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">Resultados guardados</span>
          </div>
          <div class="psios-assessment-history">${assessmentsHtml}</div>
        </div>

        <!-- Sugerencias dinámicas desde catálogo real -->
        <div class="sheet-section-card">
          <div class="sheet-section-header">
            <h3 class="sheet-section-heading">🧠 Recursos Sugeridos Según Este Perfil</h3>
            <span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">Biblioteca PsiOS</span>
          </div>
          <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 0 0 0.5rem 0;">
            Sugerencias calculadas desde la edad, el motivo de consulta y los trastornos seleccionados. No constituyen un diagnóstico.
          </p>
          <div class="psios-suggestion-grid">${suggestionsHtml}</div>
        </div>

        <!-- Evolution Notes Section -->
        <div class="sheet-section-card">
          <div class="sheet-section-header">
            <h3 class="sheet-section-heading">📋 Evolución Clínica y Notas de Sesión</h3>
            <span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">Confidencial</span>
          </div>

          <!-- Mode Switcher (Texto vs Cuadernillo / Pizarra) -->
          <div class="sheet-evolution-mode-bar">
            <div class="sheet-mode-tabs">
              <button type="button" class="sheet-mode-tab-btn active" id="tab-btn-evolution-text">
                <span>⌨️ Modo Texto</span>
              </button>
              <button type="button" class="sheet-mode-tab-btn" id="tab-btn-evolution-notebook">
                <span>✍️ Modo Cuadernillo / Pizarra</span>
                <span class="sheet-mode-tab-badge">Pen / Stylus</span>
              </button>
            </div>
            <span style="font-size: 0.73rem; color: var(--text-secondary); display: flex; align-items: center; gap: 0.35rem;">
              <span>🖊️</span> Apto para tablet, lápiz óptico y touch
            </span>
          </div>

          <!-- 1. Text Editor Mode -->
          <div class="sheet-evolution-editor" id="sheet-text-editor-container">
            <div class="text-editor-fullscreen-header" id="text-editor-fs-header">
              <div class="notebook-fs-title-box">
                <span style="font-size: 1.25rem;">⌨️</span>
                <strong>Evolución Clínica — Redacción de Sesión</strong>
                <span class="notebook-fs-badge">${patient.name}</span>
              </div>
              <div class="notebook-fs-actions">
                <button type="button" class="notebook-btn" id="btn-fs-save-evolution" style="background: #047857; color: #ffffff; border-color: #047857;">💾 Guardar Nota</button>
                <button type="button" class="notebook-btn" id="btn-text-exit-fullscreen" title="Salir de Pantalla Completa">✕ Salir</button>
              </div>
            </div>
            <textarea
              class="sheet-evolution-textarea"
              id="sheet-evolution-input"
              rows="3"
              placeholder="Ingresa los hallazgos de la sesión, intervenciones aplicadas, acuerdos y tareas para la próxima consulta..."
            ></textarea>
            <div class="sheet-evolution-bottom-row" style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="notebook-btn" id="btn-text-evolution-fullscreen" title="Redactar nota a pantalla completa">
                <span>⛶ Pantalla Completa</span>
              </button>
              <button type="button" class="primary-gradient-btn" id="btn-sheet-save-evolution" style="padding: 0.55rem 1.15rem; font-size: 0.82rem;">
                💾 Guardar Nota de Evolución
              </button>
            </div>
          </div>

          <!-- 2. Whiteboard / Notebook Mode -->
          <div class="sheet-notebook-container" id="sheet-notebook-container">
            <div class="notebook-fullscreen-header">
              <div class="notebook-fs-title-box">
                <span style="font-size: 1.25rem;">✍️</span>
                <strong>Cuadernillo Clínico de Notas</strong>
                <span class="notebook-fs-badge">${patient.name}</span>
              </div>
              <div class="notebook-fs-actions">
                <div class="notebook-page-controls">
                  <button type="button" class="notebook-btn" id="btn-fs-prev-page" title="Hoja anterior">‹</button>
                  <span class="notebook-page-indicator" id="fs-notebook-page-indicator">Hoja 1 de 1</span>
                  <button type="button" class="notebook-btn" id="btn-fs-next-page" title="Siguiente hoja">›</button>
                  <button type="button" class="notebook-btn" id="btn-fs-add-page" title="Agregar nueva hoja">+ Hoja</button>
                </div>
                <button type="button" class="notebook-btn" id="btn-fs-download" title="Descargar apunte en PNG">📥 Descargar</button>
                <button type="button" class="notebook-btn" id="btn-fs-quick-save" style="background: #047857; color: #ffffff; border-color: #047857;" title="Guardar nota manuscrita en historia">💾 Guardar</button>
                <button type="button" class="notebook-btn" id="btn-notebook-exit-fullscreen" title="Salir de Pantalla Completa">✕ Salir</button>
              </div>
            </div>

            <div class="notebook-toolbar">
              <!-- Tools -->
              <div class="notebook-tool-group">
                <button type="button" class="notebook-btn active" data-notebook-tool="pen" title="Pluma / Bolígrafo clínico">
                  <span>🖊️ Pluma</span>
                </button>
                <button type="button" class="notebook-btn" data-notebook-tool="highlighter" title="Resaltador clínico">
                  <span>🖍️ Resaltador</span>
                </button>
                <button type="button" class="notebook-btn" data-notebook-tool="eraser" title="Borrador de trazos">
                  <span>🧹 Borrador</span>
                </button>
                <button type="button" class="notebook-btn" data-notebook-tool="pan" title="Mano / Desplazar hoja (también puedes usar 2 dedos)">
                  <span>🖐️ Desplazar</span>
                </button>
              </div>

              <div class="notebook-divider"></div>

              <!-- Sizes -->
              <div class="notebook-tool-group">
                <span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">Trazo:</span>
                <button type="button" class="notebook-btn notebook-size-pill active" data-notebook-size="2" title="Trazo fino (2px)">Fino</button>
                <button type="button" class="notebook-btn notebook-size-pill" data-notebook-size="4" title="Trazo medio (4px)">Medio</button>
                <button type="button" class="notebook-btn notebook-size-pill" data-notebook-size="8" title="Trazo grueso (8px)">Grueso</button>
              </div>

              <div class="notebook-divider"></div>

              <!-- Clinical Inks -->
              <div class="notebook-tool-group">
                <span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">Tinta:</span>
                <button type="button" class="notebook-color-btn active" data-notebook-color="#0f172a" style="background: #0f172a;" title="Negro Carbón"></button>
                <button type="button" class="notebook-color-btn" data-notebook-color="#1d4ed8" style="background: #1d4ed8;" title="Azul Tinta"></button>
                <button type="button" class="notebook-color-btn" data-notebook-color="#dc2626" style="background: #dc2626;" title="Rojo Clínico"></button>
                <button type="button" class="notebook-color-btn" data-notebook-color="#16a34a" style="background: #16a34a;" title="Verde"></button>
                <button type="button" class="notebook-color-btn" data-notebook-color="#facc15" style="background: #facc15;" title="Amarillo Marcador"></button>
                <button type="button" class="notebook-color-btn" data-notebook-color="#7c3aed" style="background: #7c3aed;" title="Violeta"></button>
              </div>

              <div class="notebook-divider"></div>

              <!-- Paper Styles -->
              <div class="notebook-tool-group">
                <span style="font-size: 0.72rem; color: var(--text-tertiary); font-weight: 600;">Papel:</span>
                <button type="button" class="notebook-btn active" data-notebook-paper="ruled" title="Cuaderno rayado">📜 Rayado</button>
                <button type="button" class="notebook-btn" data-notebook-paper="grid" title="Cuaderno cuadriculado">📐 Cuadrícula</button>
                <button type="button" class="notebook-btn" data-notebook-paper="cream" title="Papel crema descansador de vista">📄 Crema</button>
                <button type="button" class="notebook-btn" data-notebook-paper="blank" title="Pizarra blanca lisa">📋 Blanca</button>
              </div>

              <div class="notebook-divider"></div>

              <!-- Multi-Page Controls in toolbar -->
              <div class="notebook-tool-group">
                <div class="notebook-page-controls">
                  <button type="button" class="notebook-btn" id="btn-notebook-prev-page" title="Hoja anterior">‹</button>
                  <span class="notebook-page-indicator" id="notebook-page-indicator">Hoja 1 de 1</span>
                  <button type="button" class="notebook-btn" id="btn-notebook-next-page" title="Siguiente hoja">›</button>
                  <button type="button" class="notebook-btn" id="btn-notebook-add-page" title="Agregar nueva hoja">+ Hoja</button>
                </div>
              </div>

              <div class="notebook-divider"></div>

              <!-- Actions -->
              <div class="notebook-tool-group">
                <button type="button" class="notebook-btn" id="btn-notebook-undo" title="Deshacer trazo anterior">
                  <span>↩️ Deshacer</span>
                </button>
                <button type="button" class="notebook-btn" id="btn-notebook-redo" title="Rehacer trazo">
                  <span>↪️ Rehacer</span>
                </button>
                <button type="button" class="notebook-btn" id="btn-notebook-clear" title="Limpiar hoja actual">
                  <span>🗑️ Limpiar</span>
                </button>
                <button type="button" class="notebook-btn" id="btn-notebook-fullscreen" title="Expandir a pantalla completa inmersiva">
                  <span>⛶ Pantalla Completa</span>
                </button>
              </div>
            </div>

            <!-- Canvas wrapper (Scrollable & Pannable Paper) -->
            <div class="notebook-paper-wrapper" id="sheet-notebook-paper-wrapper">
              <canvas id="sheet-notebook-canvas" class="sheet-notebook-canvas"></canvas>
              <div class="notebook-floating-slide-dock" id="notebook-slide-dock">
                <button type="button" class="notebook-slide-btn" id="btn-slide-up" title="Deslizar arriba">⬆️</button>
                <span class="notebook-slide-pos-pill" id="notebook-slide-pos-pill" title="Posición en hoja">0%</span>
                <button type="button" class="notebook-slide-btn" id="btn-slide-down" title="Deslizar abajo">⬇️</button>
                <button type="button" class="notebook-slide-btn btn-extend-sheet" id="btn-extend-sheet" title="Extender más espacio hacia abajo (+500px)">➕ Espacio</button>
              </div>
            </div>

            <!-- Notebook footer -->
            <div class="notebook-footer">
              <input
                type="text"
                class="notebook-caption-input"
                id="sheet-notebook-caption"
                placeholder="Título o tema del apunte (ej: Esquema cognitivo, Genograma, Síntomas, Acuerdos)..."
              />
              <div style="display: flex; gap: 0.5rem; align-items: center;">
                <button type="button" class="sheet-action-secondary" id="btn-notebook-download" title="Descargar como imagen PNG" style="font-size: 0.8rem; padding: 0.55rem 0.85rem;">
                  📥 Descargar PNG
                </button>
                <button type="button" class="primary-gradient-btn" id="btn-sheet-save-notebook" style="padding: 0.55rem 1.15rem; font-size: 0.82rem;">
                  💾 Guardar Apunte Manuscrito
                </button>
              </div>
            </div>
          </div>

          <div class="sheet-evolution-history" id="sheet-evolution-history-list">
            <!-- Populated via renderEvolutionList -->
          </div>
        </div>
      `;

      const inlineEditDisorders = document.getElementById('btn-sheet-edit-disorders-inline');
      if (inlineEditDisorders) inlineEditDisorders.addEventListener('click', () => this.openSheetDisorderEditor(true));
      this.bindDisorderPicker(
        document.getElementById('sheet-disorders-search'),
        document.getElementById('sheet-disorders-results'),
        document.getElementById('sheet-disorders-selected'),
        () => this.sheetDisorderDraft,
        () => {}
      );
      const cancelDisorders = document.getElementById('btn-sheet-disorders-cancel');
      if (cancelDisorders) cancelDisorders.addEventListener('click', () => this.openSheetDisorderEditor(false));
      const saveDisorders = document.getElementById('btn-sheet-disorders-save');
      if (saveDisorders) saveDisorders.addEventListener('click', () => this.saveSheetDisorders());
      this.sheetContent.querySelectorAll('[data-suggestion-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = [...(LIBRARY_CATALOG || []), ...(ADDITIONAL_CLINICAL_CATALOG || [])].find(x => x.id === btn.getAttribute('data-suggestion-id'));
          if (!item) return;
          this.closePatientSheet();
          this.openResourceModal(item.id);
        });
      });

      // Render existing evolution notes
      renderEvolutionList();

      // Initialize Clinical Notebook instance
      const notebookContainer = document.getElementById('sheet-notebook-container');
      const textEditorContainer = document.getElementById('sheet-text-editor-container');
      const tabText = document.getElementById('tab-btn-evolution-text');
      const tabNotebook = document.getElementById('tab-btn-evolution-notebook');

      if (this.activeNotebook) {
        this.activeNotebook.destroy();
        this.activeNotebook = null;
      }
      if (notebookContainer) {
        this.activeNotebook = new ClinicalNotebook(notebookContainer);
      }

      // Text Editor Fullscreen controls
      const btnTextFs = document.getElementById('btn-text-evolution-fullscreen');
      const btnTextExitFs = document.getElementById('btn-text-exit-fullscreen');
      const btnFsSaveEvolution = document.getElementById('btn-fs-save-evolution');
      const btnSaveEvolution = document.getElementById('btn-sheet-save-evolution');
      let isTextEditorFs = false;

      const toggleTextEditorFs = (forceState) => {
        if (!textEditorContainer) return;
        isTextEditorFs = (forceState === undefined) ? !isTextEditorFs : Boolean(forceState);
        if (isTextEditorFs) {
          textEditorContainer.classList.add('is-fullscreen');
          document.body.classList.add('text-fullscreen-active');
          document.body.style.overflow = 'hidden';
          if (btnTextFs) btnTextFs.innerHTML = '<span>🗗 Minimizar</span>';
        } else {
          textEditorContainer.classList.remove('is-fullscreen');
          document.body.classList.remove('text-fullscreen-active');
          document.body.style.overflow = '';
          if (btnTextFs) btnTextFs.innerHTML = '<span>⛶ Pantalla Completa</span>';
        }
      };

      if (btnTextFs) {
        btnTextFs.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleTextEditorFs();
        };
      }
      if (btnTextExitFs) {
        btnTextExitFs.onclick = (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleTextEditorFs(false);
        };
      }
      if (btnFsSaveEvolution && btnSaveEvolution) {
        btnFsSaveEvolution.onclick = () => {
          btnSaveEvolution.click();
          toggleTextEditorFs(false);
        };
      }

      // Mode switching
      if (tabText && tabNotebook && textEditorContainer && notebookContainer) {
        tabText.addEventListener('click', () => {
          tabText.classList.add('active');
          tabNotebook.classList.remove('active');
          textEditorContainer.style.display = 'flex';
          notebookContainer.classList.remove('active');
          if (this.activeNotebook && this.activeNotebook.isFullscreen) {
            this.activeNotebook.toggleFullscreen(false);
          }
        });

        tabNotebook.addEventListener('click', () => {
          tabNotebook.classList.add('active');
          tabText.classList.remove('active');
          textEditorContainer.style.display = 'none';
          notebookContainer.classList.add('active');
          toggleTextEditorFs(false);
          if (this.activeNotebook) {
            setTimeout(() => this.activeNotebook.resize(true), 50);
          }
        });
      }

      // Save Handwritten Note & Download handlers
      const btnSaveNotebook = document.getElementById('btn-sheet-save-notebook');
      const btnFsQuickSave = document.getElementById('btn-fs-quick-save');
      const inputNotebookCaption = document.getElementById('sheet-notebook-caption');
      const btnNotebookDownload = document.getElementById('btn-notebook-download');
      const btnFsDownload = document.getElementById('btn-fs-download');

      const performDownloadNotebook = () => {
        if (!this.activeNotebook || !this.activeNotebook.hasContent()) {
          alert('Realiza algún trazo en la pizarra antes de descargar.');
          return;
        }
        const dataUrl = this.activeNotebook.exportImage();
        this.downloadDrawing(dataUrl, `Cuadernillo_${patient.name.replace(/\s+/g, '_')}_${Date.now()}.png`);
      };

      const performSaveNotebook = () => {
        if (!this.activeNotebook || !this.activeNotebook.hasContent()) {
          alert('Por favor realiza tus anotaciones o dibujos en la pizarra antes de guardar.');
          return;
        }

        const now = new Date();
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const day = now.getDate().toString().padStart(2, '0');
        const month = months[now.getMonth()];
        const year = now.getFullYear();
        const hh = now.getHours().toString().padStart(2, '0');
        const mm = now.getMinutes().toString().padStart(2, '0');
        const dateStr = `${day} ${month} ${year}, ${hh}:${mm}`;

        const caption = inputNotebookCaption ? inputNotebookCaption.value.trim() : '';
        const dataUrl = this.activeNotebook.exportImage();

        const newNote = {
          id: `ev-${Date.now()}`,
          timestamp: Date.now(),
          dateStr,
          type: 'drawing',
          text: caption || 'Apunte clínico manuscrito / Esquema',
          drawing: dataUrl
        };

        if (!Array.isArray(patient.evolutionNotes)) patient.evolutionNotes = [];
        patient.evolutionNotes.unshift(newNote);

        this.savePatients(this.patients);
        this.activeNotebook.clear();
        if (inputNotebookCaption) inputNotebookCaption.value = '';
        renderEvolutionList();

        if (this.activeNotebook.isFullscreen) {
          this.activeNotebook.toggleFullscreen(false);
        }
      };

      if (btnNotebookDownload) btnNotebookDownload.addEventListener('click', performDownloadNotebook);
      if (btnFsDownload) btnFsDownload.addEventListener('click', performDownloadNotebook);
      if (btnSaveNotebook) btnSaveNotebook.addEventListener('click', performSaveNotebook);
      if (btnFsQuickSave) btnFsQuickSave.addEventListener('click', performSaveNotebook);

      // Inline new appointment button inside sheet
      const btnInlineAppt = document.getElementById('btn-sheet-inline-new-appt');
      if (btnInlineAppt) {
        btnInlineAppt.addEventListener('click', () => {
          this.closePatientSheet();
          this.openApptModal();
          if (this.apptPatientSelect) {
            this.apptPatientSelect.value = patientId;
          }
        });
      }

      // Save Evolution Note handler
      const inputEvolution = document.getElementById('sheet-evolution-input');
      if (btnSaveEvolution && inputEvolution) {
        btnSaveEvolution.addEventListener('click', () => {
          const text = inputEvolution.value.trim();
          if (!text) {
            inputEvolution.focus();
            inputEvolution.style.borderColor = '#b91c1c';
            setTimeout(() => { inputEvolution.style.borderColor = ''; }, 1500);
            return;
          }

          const now = new Date();
          const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
          const day = now.getDate().toString().padStart(2, '0');
          const month = months[now.getMonth()];
          const year = now.getFullYear();
          const hh = now.getHours().toString().padStart(2, '0');
          const mm = now.getMinutes().toString().padStart(2, '0');
          const dateStr = `${day} ${month} ${year}, ${hh}:${mm}`;

          const newNote = {
            id: `ev-${Date.now()}`,
            timestamp: Date.now(),
            dateStr,
            type: 'text',
            text
          };

          if (!Array.isArray(patient.evolutionNotes)) patient.evolutionNotes = [];
          patient.evolutionNotes.unshift(newNote);

          // Update state and persist
          this.savePatients(this.patients);
          inputEvolution.value = '';
          renderEvolutionList();
        });
      }
    }

    // Wire modal fullscreen button
    const btnSheetFs = document.getElementById('btn-patient-sheet-fullscreen');
    if (btnSheetFs) {
      btnSheetFs.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const card = this.sheetModal ? this.sheetModal.querySelector('.patient-sheet-modal-card') : null;
        if (card) {
          const isFs = card.classList.toggle('is-fullscreen');
          btnSheetFs.textContent = isFs ? '🗗' : '⛶';
          btnSheetFs.title = isFs ? 'Salir de pantalla completa' : 'Pantalla completa de ficha clínica';
        }
      };
    }

    this.sheetModal.classList.add('active');
    this.sheetModal.setAttribute('aria-hidden', 'false');
  }

  closePatientSheet() {
    if (!this.sheetModal) return;
    if (this.activeNotebook) {
      this.activeNotebook.destroy();
      this.activeNotebook = null;
    }
    const sheetCard = this.sheetModal.querySelector('.patient-sheet-modal-card');
    if (sheetCard) sheetCard.classList.remove('is-fullscreen');
    const btnSheetFs = document.getElementById('btn-patient-sheet-fullscreen');
    if (btnSheetFs) btnSheetFs.textContent = '⛶';

    this.sheetModal.classList.remove('active');
    this.sheetModal.setAttribute('aria-hidden', 'true');
    this.activeSheetPatientId = null;
  }

  downloadDrawing(dataUrl, filename = 'apunte_clinico.png') {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  openDrawingViewer(note, patientName = '') {
    if (!note || !note.drawing) return;
    let viewer = document.getElementById('psios-drawing-viewer-modal');
    if (!viewer) {
      viewer = document.createElement('div');
      viewer.id = 'psios-drawing-viewer-modal';
      viewer.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 250000;
        background: rgba(10, 15, 29, 0.94);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 1.25rem;
        box-sizing: border-box;
      `;
      document.body.appendChild(viewer);
    }

    viewer.innerHTML = `
      <div style="position: absolute; top: max(1rem, env(safe-area-inset-top)); left: 1.25rem; right: 1.25rem; display: flex; justify-content: space-between; align-items: center; z-index: 10;">
        <div style="color: #ffffff; display: flex; align-items: center; gap: 0.6rem;">
          <span style="font-size: 1.35rem;">✍️</span>
          <div>
            <strong style="font-size: 0.95rem; display: block; color: #f8fafc;">${note.text || 'Apunte Manuscrito'}</strong>
            <span style="font-size: 0.75rem; color: #94a3b8;">${patientName ? `${patientName} • ` : ''}${note.dateStr || ''}</span>
          </div>
        </div>
        <div style="display: flex; gap: 0.5rem; align-items: center;">
          <button type="button" id="btn-viewer-download" class="notebook-btn" style="background: #1d4ed8; color: #fff; border: none; font-size: 0.8rem; height: 36px; padding: 0 0.85rem; border-radius: 8px; cursor: pointer;">📥 Descargar</button>
          <button type="button" id="btn-viewer-close" class="notebook-btn" style="background: rgba(255,255,255,0.15); color: #fff; border: 1px solid rgba(255,255,255,0.2); font-size: 0.8rem; height: 36px; padding: 0 0.85rem; border-radius: 8px; cursor: pointer;">✕ Cerrar</button>
        </div>
      </div>
      <div style="flex: 1; width: 100%; max-width: 1020px; max-height: calc(100vh - 120px); max-height: calc(100dvh - 120px); margin-top: 3.5rem; display: flex; align-items: center; justify-content: center; overflow: auto; -webkit-overflow-scrolling: touch; padding: 0.5rem;">
        <img src="${note.drawing}" alt="Apunte Clínico" style="max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 12px; box-shadow: 0 25px 60px rgba(0,0,0,0.65); background: #ffffff;" />
      </div>
    `;
    viewer.style.display = 'flex';

    const closeBtn = viewer.querySelector('#btn-viewer-close');
    const dlBtn = viewer.querySelector('#btn-viewer-download');
    const handleClose = () => {
      viewer.style.display = 'none';
    };
    if (closeBtn) closeBtn.onclick = handleClose;
    viewer.onclick = (e) => {
      if (e.target === viewer) handleClose();
    };
    if (dlBtn) {
      dlBtn.onclick = () => {
        this.downloadDrawing(note.drawing, `Apunte_${(patientName || 'clinico').replace(/\s+/g, '_')}_${note.id}.png`);
      };
    }
  }

  // --- MODAL: PROGRAMAR CITA ---
  openApptModal() {
    if (!this.apptModal) return;
    if (this.apptForm) this.apptForm.reset();
    if (this.errApptTitle) this.errApptTitle.classList.remove('visible');
    if (this.errApptDate) this.errApptDate.classList.remove('visible');
    if (this.errApptTime) this.errApptTime.classList.remove('visible');

    // Default to today and nearest round hour
    if (this.apptDateInput) {
      this.apptDateInput.value = this.getTodayDateString();
    }
    if (this.apptTimeInput) {
      const d = new Date();
      const nextHour = (d.getHours() + 1).toString().padStart(2, '0');
      this.apptTimeInput.value = `${nextHour}:00`;
    }

    // Populate patient selector with "Ninguno" first, then registered patients of current doctor
    if (this.apptPatientSelect) {
      const myPatients = this.getDoctorPatients();
      const sortedPatients = [...myPatients].sort((a, b) => a.name.localeCompare(b.name));
      const options = [
        '<option value="none">Ninguno (Reunión / Supervisión / Sin paciente asociado)</option>',
        ...sortedPatients.map(p => `<option value="${p.id}">${p.name} (${p.age} años)</option>`)
      ];
      this.apptPatientSelect.innerHTML = options.join('');
    }

    this.apptModal.classList.add('active');
    this.apptModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      if (this.apptTitleInput) this.apptTitleInput.focus();
    }, 200);
  }

  closeApptModal() {
    if (!this.apptModal) return;
    this.apptModal.classList.remove('active');
    this.apptModal.setAttribute('aria-hidden', 'true');
  }

  handleApptSubmit() {
    const title = (this.apptTitleInput?.value || '').trim();
    const date = this.apptDateInput?.value || '';
    const time = this.apptTimeInput?.value || '';
    const patientVal = this.apptPatientSelect?.value || 'none';
    const modality = this.apptTypeSelect?.value || 'presencial';
    const notes = (this.apptNotesInput?.value || '').trim();

    let hasError = false;
    if (!title) {
      if (this.errApptTitle) this.errApptTitle.classList.add('visible');
      hasError = true;
    }
    if (!date) {
      if (this.errApptDate) this.errApptDate.classList.add('visible');
      hasError = true;
    }
    if (!time) {
      if (this.errApptTime) this.errApptTime.classList.add('visible');
      hasError = true;
    }

    if (hasError) return;

    let patientName = 'Ninguno';
    if (patientVal !== 'none') {
      const found = this.patients.find(p => p.id === patientVal);
      if (found) patientName = found.name;
    }

    const currentDoc = this.getCurrentDoctor();
    const newAppt = {
      id: `appt-${Date.now()}`,
      title,
      date,
      time,
      patientId: patientVal,
      patientName,
      modality,
      notes: notes || 'Sin notas adicionales.',
      doctorId: currentDoc.doctorId,
      createdAt: Date.now()
    };

    const updated = [newAppt, ...this.appointments];
    this.saveAppointments(updated);

    this.closeApptModal();
    this.renderAll();
  }

  // --- RENDERING PIPELINE ---
  renderAll() {
    this.updateCounters();
    this.renderDashboard();
    this.renderPatientsTable();
    this.renderCalendars();
    this.renderAppointmentsAgenda();
  }

  updateCounters() {
    const myPatients = this.getDoctorPatients();
    const myAppts = this.getDoctorAppointments();
    const totalPatients = myPatients.length;
    const totalAppts = myAppts.length;
    const todayStr = this.getTodayDateString();
    const todayAppts = myAppts.filter(a => a.date === todayStr);

    if (this.sidebarPatientCounter) this.sidebarPatientCounter.textContent = totalPatients.toString();
    if (this.sidebarApptCounter) this.sidebarApptCounter.textContent = todayAppts.length.toString();
    if (this.metricPatientsCount) this.metricPatientsCount.textContent = totalPatients.toString();
    if (this.metricTodayCount) this.metricTodayCount.textContent = todayAppts.length.toString();
    if (this.metricTodayCaption) {
      this.metricTodayCaption.textContent = todayAppts.length === 1 ? 'Consulta en agenda' : 'Consultas en agenda';
    }

    // Determine next appointment
    if (todayAppts.length > 0) {
      const sorted = [...todayAppts].sort((a, b) => a.time.localeCompare(b.time));
      const next = sorted[0];
      if (this.metricNextTime) this.metricNextTime.textContent = next.time;
      if (this.metricNextPatient) {
        this.metricNextPatient.textContent = next.patientId === 'none' ? next.title : next.patientName;
      }
    } else {
      if (this.metricNextTime) this.metricNextTime.textContent = 'Sin citas hoy';
      if (this.metricNextPatient) this.metricNextPatient.textContent = 'Horario libre disponible';
    }
  }

  // --- PANTALLA PRINCIPAL DE CLÍNICA (RESUMEN GENERAL) ---
  renderDashboard() {
    const todayStr = this.getTodayDateString();
    const myPatients = this.getDoctorPatients();
    const myAppts = this.getDoctorAppointments();
    const todayAppts = myAppts
      .filter(a => a.date === todayStr)
      .sort((a, b) => a.time.localeCompare(b.time));

    // 1. Resumen de Citas de Hoy
    if (this.dashTodayList) {
      if (todayAppts.length === 0) {
        this.dashTodayList.innerHTML = `
          <div style="padding: clamp(1.2rem, 4vw, 2rem) 0.85rem; text-align: center; color: var(--text-secondary); background: rgba(255,255,255,0.6); border-radius: 16px; border: 1px dashed rgba(0,0,0,0.08); width: 100%; max-width: 100%; box-sizing: border-box; word-break: break-word;">
            <span style="font-size: 1.8rem; display: block; margin-bottom: 0.4rem;">☀️</span>
            <strong style="color: var(--text-primary); font-size: 0.95rem; display: block; word-break: break-word;">No hay citas agendadas para hoy</strong>
            <p style="font-size: 0.8rem; margin: 0.25rem 0 0.85rem 0; word-break: break-word; line-height: 1.4;">Puedes programar una sesión con un paciente o un ateneo clínico.</p>
            <button type="button" class="btn-row-action" id="btn-dash-empty-appt" style="max-width: 100%; white-space: normal;">+ Programar Cita</button>
          </div>
        `;
        const btnEmptyAppt = document.getElementById('btn-dash-empty-appt');
        if (btnEmptyAppt) btnEmptyAppt.addEventListener('click', () => this.openApptModal());
      } else {
        this.dashTodayList.innerHTML = todayAppts.map(appt => {
          const modalityLabels = {
            presencial: 'Presencial',
            online: 'Online',
            evaluacion: 'Evaluación',
            devolucion: 'Devolución',
            supervision: 'Supervisión'
          };
          const modLabel = modalityLabels[appt.modality] || 'Consulta';
          const patientLabel = appt.patientId === 'none' ? 'Sin paciente directo (Reunión / Supervisión)' : `Paciente: ${appt.patientName}`;

          return `
            <div class="appt-item-row">
              <span class="appt-time-pill">${appt.time}</span>
              <div class="appt-details">
                <strong class="appt-title">${appt.title}</strong>
                <span class="appt-patient-name" ${appt.patientId !== 'none' ? `data-open-patient-id="${appt.patientId}" style="cursor: pointer;" title="Abrir ficha clínica de ${appt.patientName}"` : ''}>${patientLabel}</span>
              </div>
              <span class="appt-badge">${modLabel}</span>
            </div>
          `;
        }).join('');
      }
    }

    // 2. Pequeña Lista de Pacientes Recientes
    if (this.dashRecentList) {
      const recentPatients = [...myPatients].slice(0, 4);
      if (this.dashRecentCount) {
        this.dashRecentCount.textContent = `${myPatients.length} total`;
      }

      if (recentPatients.length === 0) {
        this.dashRecentList.innerHTML = `
          <div style="padding: 1.25rem 0.85rem; text-align: center; color: var(--text-secondary); background: rgba(255,255,255,0.6); border-radius: 14px; width: 100%; max-width: 100%; box-sizing: border-box; word-break: break-word;">
            <p style="font-size: 0.82rem; margin: 0;">No hay pacientes en tu lista privada aún.</p>
          </div>
        `;
      } else {
        this.dashRecentList.innerHTML = recentPatients.map(p => {
          const avatar = p.gender === 'female' ? '👩' : (p.gender === 'male' ? '👨' : '🧑');
          const genderText = p.gender === 'female' ? 'Femenino' : (p.gender === 'male' ? 'Masculino' : 'No especificado');
          return `
            <div class="recent-patient-card" data-card-patient-id="${p.id}" style="cursor: pointer;" title="Abrir ficha clínica de ${p.name}">
              <span class="patient-avatar-badge">${avatar}</span>
              <div class="patient-meta-box">
                <strong class="patient-full-name">${p.name}</strong>
                <span class="patient-age-gender">${p.age} años • ${genderText} • ${p.phone}</span>
              </div>
              <button type="button" class="btn-row-action" data-view-patient-id="${p.id}" title="Ver ficha clínica completa">Ver Ficha</button>
            </div>
          `;
        }).join('');
      }
    }
  }

  // --- DIRECTORIO DE PACIENTES (PESTAÑA PACIENTES) ---
  renderPatientsTable() {
    if (!this.patientsContainer) return;

    const myPatients = this.getDoctorPatients();
    const currentDoc = this.getCurrentDoctor();
    const query = (this.patientsSearchBox?.value || '').trim().toLowerCase();
    const filtered = myPatients.filter(p => {
      if (!query) return true;
      const haystack = `${p.name} ${p.notes} ${p.phone} ${(p.disorders || []).map(d => d.label).join(' ')} ${(p.assessments || []).map(a => a.title).join(' ')}`.toLowerCase();
      return haystack.includes(query);
    });

    if (this.patientsCountPill) {
      this.patientsCountPill.textContent = `Total: ${filtered.length} ${filtered.length === 1 ? 'paciente' : 'pacientes'}`;
    }

    if (filtered.length === 0) {
      this.patientsContainer.innerHTML = `
        <div style="padding: 3rem 1.5rem; text-align: center; color: var(--text-secondary);">
          <span style="font-size: 2.2rem; display: block; margin-bottom: 0.5rem;">👥</span>
          <strong style="color: var(--text-primary); font-size: 1.05rem; display: block; margin-bottom: 0.25rem;">No se encontraron pacientes en tu lista privada</strong>
          <p style="font-size: 0.85rem; margin: 0 0 1.25rem 0;">No hay pacientes registrados para el Dr./Dra. ${currentDoc.doctorName} o que coincidan con la búsqueda.</p>
          <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
            <button type="button" class="primary-gradient-btn" id="btn-table-new-patient">+ Registrar Nuevo Paciente</button>
            <button type="button" class="secondary-glass-btn" id="btn-table-empty-import">📥 Importar Cifrado (.psios)</button>
          </div>
        </div>
      `;
      const btn = document.getElementById('btn-table-new-patient');
      if (btn) btn.addEventListener('click', () => this.openPatientModal());
      const btnImp = document.getElementById('btn-table-empty-import');
      if (btnImp) btnImp.addEventListener('click', () => this.openImportModal());
      return;
    }

    this.patientsContainer.innerHTML = `
      <div class="patients-grid-list">
        <div class="patient-table-row patient-table-header">
          <span>Paciente / Historia</span>
          <span>Nacimiento y Edad</span>
          <span>Género</span>
          <span>Contacto / Teléfono</span>
          <span style="text-align: right;">Acciones</span>
        </div>
        ${filtered.map(p => {
          const avatar = p.gender === 'female' ? '👩' : (p.gender === 'male' ? '👨' : '🧑');
          const genderBadge = p.gender === 'female' ? 'Mujer' : (p.gender === 'male' ? 'Hombre' : 'Neutro');
          const docBadge = p.doctorName || currentDoc.doctorName;
          const disorderChips = (p.disorders || []).slice(0, 3).map(d => `<span class="psios-disorder-chip compact">${ClinicController.escapeHtml(d.label)}</span>`).join('');
          const assessmentBadge = (p.assessments || []).length ? `<span class="psios-assessment-count">${p.assessments.length} evaluación${p.assessments.length === 1 ? '' : 'es'}</span>` : '';
          return `
            <div class="patient-table-row" data-table-patient-id="${p.id}" style="cursor: pointer;" title="Abrir ficha clínica de ${p.name}">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <span style="font-size: 1.35rem; width: 34px; height: 34px; border-radius: 50%; background: rgba(0,0,0,0.04); display: flex; align-items: center; justify-content: center;">${avatar}</span>
                <div>
                  <strong style="color: var(--text-primary); font-size: 0.92rem; display: block;">${p.name}</strong>
                  <div style="display: flex; align-items: center; gap: 0.4rem; margin-top: 0.15rem; flex-wrap: wrap;">
                    <span style="font-size: 0.7rem; color: #047857; font-weight: 600; display: inline-flex; align-items: center; gap: 0.2rem; background: rgba(16, 185, 129, 0.08); padding: 0.1rem 0.45rem; border-radius: 9999px;">🔒 ${docBadge}</span>
                    <span style="color: var(--text-tertiary); font-size: 0.75rem;">${ClinicController.escapeHtml((p.notes || '').substring(0, 32))}${(p.notes || '').length > 32 ? '...' : ''}</span>
                    ${disorderChips}
                    ${assessmentBadge}
                  </div>
                </div>
              </div>

              <div>
                <strong style="color: var(--text-primary); font-size: 0.88rem; font-weight: 700;">${p.age} años</strong>
                <span style="display: block; color: var(--text-tertiary); font-size: 0.74rem;">F. Nac: ${p.birthdate}</span>
              </div>

              <div>
                <span style="font-size: 0.75rem; font-weight: 600; padding: 0.2rem 0.6rem; border-radius: 9999px; background: rgba(0,0,0,0.04); color: var(--text-secondary);">${genderBadge}</span>
              </div>

              <div>
                <span style="font-size: 0.82rem; color: var(--text-primary); font-weight: 500;">${p.phone}</span>
              </div>

              <div style="display: flex; gap: 0.4rem; justify-content: flex-end;" onclick="event.stopPropagation();">
                <button type="button" class="btn-row-action" data-open-sheet-btn="${p.id}" title="Ver hoja completa del paciente" style="font-weight: 600; color: #1d4ed8;">Ver Ficha</button>
                <button type="button" class="btn-row-action" data-export-patient="${p.id}" title="Exportar este paciente en paquete cifrado .psios" style="color: #047857; font-weight: 600;">🔒 Exportar</button>
                <button type="button" class="btn-row-action" data-appt-for-patient="${p.id}" title="Agendar cita con este paciente">+ Cita</button>
                <button type="button" class="btn-row-action" data-delete-patient="${p.id}" title="Eliminar paciente" style="color: #b91c1c;">✕</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // --- CALENDARIOS INTERACTIVOS (MINI Y MASTER) ---
  renderCalendars() {
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const monthTitle = `${monthNames[this.viewMonth]} ${this.viewYear}`;

    if (this.dashCalMonthLabel) this.dashCalMonthLabel.textContent = monthTitle;
    if (this.fullCalHeading) this.fullCalHeading.textContent = `Agenda de ${monthTitle}`;

    const daysOfWeek = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === this.viewYear && today.getMonth() === this.viewMonth;
    const todayDay = isCurrentMonth ? today.getDate() : -1;

    // First day of month (0 = Sun, 1 = Mon ... 6 = Sat) -> map to Monday=0
    const firstDayIndex = new Date(this.viewYear, this.viewMonth, 1).getDay();
    const startOffset = (firstDayIndex + 6) % 7; // Monday as first column

    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();

    // Map appointments for this month (scoped to current doctor)
    const myAppts = this.getDoctorAppointments();
    const apptDateSet = new Set(myAppts.map(a => a.date));

    const buildCalendarHtml = (isCompact = false) => {
      let html = daysOfWeek.map(d => `<div class="cal-weekday">${d}</div>`).join('');

      // Empty offset cells
      for (let i = 0; i < startOffset; i++) {
        html += `<div class="cal-day-cell empty"></div>`;
      }

      // Days of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const monthPad = (this.viewMonth + 1).toString().padStart(2, '0');
        const dayPad = day.toString().padStart(2, '0');
        const dateStr = `${this.viewYear}-${monthPad}-${dayPad}`;

        const isToday = day === todayDay;
        const hasAppts = apptDateSet.has(dateStr);
        const isSelected = this.selectedCalFilterDate === dateStr;

        let classes = 'cal-day-cell';
        if (isToday) classes += ' is-today';
        if (hasAppts) classes += ' has-appointments';
        if (isSelected && !isToday) classes += ' is-selected-filter';

        html += `<div class="${classes}" data-cal-date="${dateStr}">${day}</div>`;
      }

      return html;
    };

    if (this.dashMiniCal) {
      this.dashMiniCal.innerHTML = buildCalendarHtml(true);
      const cells = this.dashMiniCal.querySelectorAll('.cal-day-cell:not(.empty)');
      cells.forEach(cell => {
        cell.addEventListener('click', () => {
          const date = cell.getAttribute('data-cal-date');
          this.selectedCalFilterDate = (this.selectedCalFilterDate === date) ? null : date;
          this.switchTab('appointments');
        });
      });
    }

    if (this.fullCalCanvas) {
      this.fullCalCanvas.innerHTML = buildCalendarHtml(false);
      const cells = this.fullCalCanvas.querySelectorAll('.cal-day-cell:not(.empty)');
      cells.forEach(cell => {
        cell.addEventListener('click', () => {
          const date = cell.getAttribute('data-cal-date');
          this.selectedCalFilterDate = (this.selectedCalFilterDate === date) ? null : date;
          this.renderCalendars();
          this.renderAppointmentsAgenda();
        });
      });
    }
  }

  // --- AGENDA FEED DE CITAS ---
  renderAppointmentsAgenda() {
    if (!this.agendaFeedList) return;

    let filtered = [...this.getDoctorAppointments()];
    if (this.selectedCalFilterDate) {
      filtered = filtered.filter(a => a.date === this.selectedCalFilterDate);
      if (this.agendaFeedTitle) {
        this.agendaFeedTitle.textContent = `Citas del ${this.selectedCalFilterDate}`;
      }
    } else {
      if (this.agendaFeedTitle) {
        this.agendaFeedTitle.textContent = 'Todas las Citas Programadas';
      }
    }

    // Sort by date then time
    filtered.sort((a, b) => {
      const cmp = a.date.localeCompare(b.date);
      return cmp !== 0 ? cmp : a.time.localeCompare(b.time);
    });

    if (this.agendaFeedCounter) {
      this.agendaFeedCounter.textContent = `${filtered.length} ${filtered.length === 1 ? 'cita' : 'citas'}`;
    }

    if (filtered.length === 0) {
      this.agendaFeedList.innerHTML = `
        <div style="padding: clamp(1.5rem, 5vw, 2.5rem) 0.85rem; text-align: center; color: var(--text-secondary); background: rgba(255,255,255,0.6); border-radius: 18px; border: 1px dashed rgba(0,0,0,0.08); width: 100%; max-width: 100%; box-sizing: border-box; word-break: break-word;">
          <span style="font-size: 2rem; display: block; margin-bottom: 0.5rem;">📅</span>
          <strong style="color: var(--text-primary); font-size: 0.95rem; display: block; margin-bottom: 0.25rem; word-break: break-word;">No hay citas para esta fecha</strong>
          <p style="font-size: 0.8rem; margin: 0 0 1rem 0; word-break: break-word; line-height: 1.4;">Puedes agendar una nueva consulta con o sin paciente asociado.</p>
          <button type="button" class="primary-gradient-btn" id="btn-agenda-new-appt" style="max-width: 100%; white-space: normal;">+ Programar Cita</button>
        </div>
      `;
      const btn = document.getElementById('btn-agenda-new-appt');
      if (btn) btn.addEventListener('click', () => this.openApptModal());
      return;
    }

    const todayStr = this.getTodayDateString();

    this.agendaFeedList.innerHTML = filtered.map(a => {
      const isToday = a.date === todayStr;
      const patientDisplay = a.patientId === 'none' ? 'Sin paciente directo (Supervisión / Reunión)' : `Paciente: ${a.patientName}`;
      const modalityLabels = {
        presencial: 'Presencial',
        online: 'Online',
        evaluacion: 'Evaluación',
        devolucion: 'Devolución',
        supervision: 'Supervisión'
      };
      const modLabel = modalityLabels[a.modality] || 'Consulta';

      return `
        <div class="appt-item-row" style="background: ${isToday ? 'rgba(59, 130, 246, 0.04)' : 'rgba(255, 255, 255, 0.8)'}; border-left: 3px solid ${isToday ? '#3b82f6' : 'rgba(0,0,0,0.1)'};">
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 65px;">
            <span class="appt-time-pill">${a.time}</span>
            <small style="font-size: 0.68rem; color: var(--text-tertiary); margin-top: 0.25rem; font-weight: 600;">${a.date}</small>
          </div>
          
          <div class="appt-details">
            <strong class="appt-title">${a.title}</strong>
            <span class="appt-patient-name" ${a.patientId !== 'none' ? `data-open-patient-id="${a.patientId}" style="cursor: pointer;" title="Abrir ficha clínica de ${a.patientName}"` : ''}>${patientDisplay}</span>
            <small style="font-size: 0.72rem; color: var(--text-tertiary); margin-top: 0.2rem;">${a.notes}</small>
          </div>

          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.4rem;">
            <span class="appt-badge">${modLabel}</span>
            <button type="button" class="btn-row-action" data-delete-appt="${a.id}" title="Eliminar cita" style="padding: 0.2rem 0.5rem; font-size: 0.7rem; color: #b91c1c;">✕</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // --- EXPORTACIÓN E IMPORTACIÓN CIFRADA DE PACIENTES ---
  bindCryptoModals() {
    // Open Export triggers
    if (this.btnOpenExport) {
      this.btnOpenExport.addEventListener('click', () => this.openExportModal());
    }
    if (this.btnSheetExport) {
      this.btnSheetExport.addEventListener('click', () => {
        if (this.activeSheetPatientId) {
          this.openExportModal(this.activeSheetPatientId);
        }
      });
    }

    // Open Import triggers
    if (this.btnOpenImport) {
      this.btnOpenImport.addEventListener('click', () => this.openImportModal());
    }

    // Close Export triggers
    if (this.btnCloseExport) this.btnCloseExport.addEventListener('click', () => this.closeExportModal());
    if (this.btnCancelExport) this.btnCancelExport.addEventListener('click', () => this.closeExportModal());
    if (this.modalExport) {
      this.modalExport.addEventListener('click', (e) => {
        if (e.target === this.modalExport) this.closeExportModal();
      });
    }

    // Close Import triggers
    if (this.btnCloseImport) this.btnCloseImport.addEventListener('click', () => this.closeImportModal());
    if (this.btnCancelImport) this.btnCancelImport.addEventListener('click', () => this.closeImportModal());
    if (this.modalImport) {
      this.modalImport.addEventListener('click', (e) => {
        if (e.target === this.modalImport) this.closeImportModal();
      });
    }

    // Export Submit
    if (this.btnSubmitExport) {
      this.btnSubmitExport.addEventListener('click', () => this.handleExportPatientsSubmit());
    }

    // Import Submit
    if (this.btnSubmitImport) {
      this.btnSubmitImport.addEventListener('click', () => this.handleImportPatientsSubmit());
    }

    // Import Dropzone & File Input
    if (this.importDropzone && this.importFileInput) {
      this.importDropzone.addEventListener('click', () => this.importFileInput.click());
      this.importFileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this.handleImportFileSelected(e.target.files[0]);
        }
      });

      this.importDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        this.importDropzone.style.borderColor = '#047857';
        this.importDropzone.style.background = 'rgba(16, 185, 129, 0.08)';
      });

      this.importDropzone.addEventListener('dragleave', () => {
        this.importDropzone.style.borderColor = '';
        this.importDropzone.style.background = '';
      });

      this.importDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        this.importDropzone.style.borderColor = '';
        this.importDropzone.style.background = '';
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          this.handleImportFileSelected(e.dataTransfer.files[0]);
        }
      });
    }

    // Export radio scope change
    if (this.exportScopeAll && this.exportScopeSingle) {
      const updateScopeVisibility = () => {
        if (this.exportScopeSingle.checked && !this.pendingExportPatientId) {
          const docPatients = this.getDoctorPatients();
          if (docPatients.length > 0) {
            this.pendingExportPatientId = docPatients[0].id;
            if (this.exportScopeSingleDesc) {
              this.exportScopeSingleDesc.textContent = `Ficha clínica seleccionada: "${docPatients[0].name}"`;
            }
          }
        }
      };
      this.exportScopeAll.addEventListener('change', updateScopeVisibility);
      this.exportScopeSingle.addEventListener('change', updateScopeVisibility);
    }
  }

  openExportModal(targetPatientId = null) {
    if (!this.modalExport) return;
    const doc = this.getCurrentDoctor();
    const docPatients = this.getDoctorPatients();

    if (this.exportDoctorBadge) {
      this.exportDoctorBadge.textContent = doc.doctorName || 'Doctor';
    }

    this.pendingExportPatientId = targetPatientId;

    if (targetPatientId) {
      const pat = docPatients.find(p => p.id === targetPatientId);
      if (this.exportScopeSingle) this.exportScopeSingle.checked = true;
      if (this.exportScopeSingleDesc) {
        this.exportScopeSingleDesc.textContent = pat ? `Ficha clínica seleccionada: "${pat.name}"` : 'Paciente seleccionado';
      }
    } else {
      if (this.exportScopeAll) this.exportScopeAll.checked = true;
      if (this.exportScopeSingleDesc) {
        this.exportScopeSingleDesc.textContent = 'Solo el paciente activo en la ficha';
      }
    }

    if (this.exportPassInput) this.exportPassInput.value = '';
    if (this.exportPassConfirm) this.exportPassConfirm.value = '';
    if (this.exportErrorHint) {
      this.exportErrorHint.textContent = '';
      this.exportErrorHint.style.display = 'none';
    }

    this.modalExport.classList.add('active');
    this.modalExport.setAttribute('aria-hidden', 'false');
  }

  closeExportModal() {
    if (!this.modalExport) return;
    this.modalExport.classList.remove('active');
    this.modalExport.setAttribute('aria-hidden', 'true');
    this.pendingExportPatientId = null;
  }

  openImportModal() {
    if (!this.modalImport) return;
    const doc = this.getCurrentDoctor();
    if (this.importDoctorBadge) {
      this.importDoctorBadge.textContent = doc.doctorName || 'Doctor';
    }

    this.selectedImportFile = null;
    if (this.importFileInput) this.importFileInput.value = '';
    if (this.importPassInput) this.importPassInput.value = '';
    if (this.importDropzone) {
      const label = this.importDropzone.querySelector('strong');
      if (label) label.textContent = 'Selecciona o arrastra el archivo cifrado (.psios)';
    }
    if (this.importErrorHint) {
      this.importErrorHint.textContent = '';
      this.importErrorHint.style.display = 'none';
    }

    this.modalImport.classList.add('active');
    this.modalImport.setAttribute('aria-hidden', 'false');
  }

  closeImportModal() {
    if (!this.modalImport) return;
    this.modalImport.classList.remove('active');
    this.modalImport.setAttribute('aria-hidden', 'true');
    this.selectedImportFile = null;
  }

  handleImportFileSelected(file) {
    if (!file) return;
    this.selectedImportFile = file;
    if (this.importDropzone) {
      const label = this.importDropzone.querySelector('strong');
      if (label) {
        label.textContent = `📄 ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      }
    }
    if (this.importErrorHint) {
      this.importErrorHint.style.display = 'none';
    }
  }

  async handleExportPatientsSubmit() {
    const doc = this.getCurrentDoctor();
    const docPatients = this.getDoctorPatients();
    const pass = (this.exportPassInput?.value || '');
    const confirmPass = (this.exportPassConfirm?.value || '');

    const showError = (msg) => {
      if (this.exportErrorHint) {
        this.exportErrorHint.textContent = msg;
        this.exportErrorHint.style.display = 'block';
      } else {
        alert(msg);
      }
    };

    if (!pass || pass.length < 6) {
      showError('La contraseña de cifrado debe tener al menos 6 caracteres para proteger los datos médicos.');
      if (this.exportPassInput) this.exportPassInput.focus();
      return;
    }

    if (pass !== confirmPass) {
      showError('Las contraseñas de cifrado no coinciden. Por favor verifícalas cuidadosamente.');
      if (this.exportPassConfirm) this.exportPassConfirm.focus();
      return;
    }

    const isSingle = this.exportScopeSingle && this.exportScopeSingle.checked;
    let toExport = [];

    if (isSingle && this.pendingExportPatientId) {
      const p = docPatients.find(x => x.id === this.pendingExportPatientId);
      if (p) toExport = [p];
    } else {
      toExport = docPatients;
    }

    if (toExport.length === 0) {
      showError('No hay pacientes disponibles para exportar en tu lista privada.');
      return;
    }

    const originalBtnText = this.btnSubmitExport ? this.btnSubmitExport.textContent : '';
    if (this.btnSubmitExport) {
      this.btnSubmitExport.disabled = true;
      this.btnSubmitExport.textContent = '🔒 Cifrando paquete AES-256...';
    }

    try {
      const encryptedJson = await patientCryptoService.encryptPatientsPackage(toExport, pass, {
        doctorId: doc.doctorId,
        doctorName: doc.doctorName
      });

      const dateStr = new Date().toISOString().slice(0, 10);
      let filename = '';
      if (isSingle && toExport[0]) {
        const safeName = toExport[0].name.toLowerCase().replace(/[^a-z0-9]/g, '_');
        filename = `paciente_${safeName}_${dateStr}.psios`;
      } else {
        const safeDoc = (doc.doctorName || 'doctor').toLowerCase().replace(/[^a-z0-9]/g, '_');
        filename = `pacientes_${safeDoc}_${dateStr}.psios`;
      }

      patientCryptoService.downloadEncryptedFile(filename, encryptedJson);
      this.closeExportModal();

      alert(`✅ Exportación Cifrada Completada\n\nSe han cifrado y descargado ${toExport.length} paciente(s) en el archivo:\n${filename}\n\n⚠️ Guarda la contraseña de cifrado en un lugar seguro. Solo quien tenga esta clave podrá descifrar o importar los pacientes.`);
    } catch (err) {
      console.error('Error al exportar pacientes:', err);
      showError(`Error durante el cifrado: ${err.message || 'Error desconocido'}`);
    } finally {
      if (this.btnSubmitExport) {
        this.btnSubmitExport.disabled = false;
        this.btnSubmitExport.textContent = originalBtnText;
      }
    }
  }

  async handleImportPatientsSubmit() {
    const showError = (msg) => {
      if (this.importErrorHint) {
        this.importErrorHint.textContent = msg;
        this.importErrorHint.style.display = 'block';
      } else {
        alert(msg);
      }
    };

    if (!this.selectedImportFile) {
      showError('Por favor selecciona o arrastra primero un archivo cifrado .psios.');
      return;
    }

    const pass = (this.importPassInput?.value || '');
    if (!pass) {
      showError('Ingresa la contraseña de descifrado del paquete clínico.');
      if (this.importPassInput) this.importPassInput.focus();
      return;
    }

    const originalBtnText = this.btnSubmitImport ? this.btnSubmitImport.textContent : '';
    if (this.btnSubmitImport) {
      this.btnSubmitImport.disabled = true;
      this.btnSubmitImport.textContent = '🔓 Descifrando y validando...';
    }

    try {
      const fileText = await this.selectedImportFile.text();
      const decryptedData = await patientCryptoService.decryptPatientsPackage(fileText, pass);

      const currentDoc = this.getCurrentDoctor();
      const rawPatients = decryptedData.patients || [];

      if (!Array.isArray(rawPatients) || rawPatients.length === 0) {
        throw new Error('El archivo no contiene registros de pacientes válidos.');
      }

      // Reassign imported patients exclusively to the importing doctor and normalize clinical fields
      const importedPatients = rawPatients.map(p => ClinicController.normalizePatient({
        ...p,
        doctorId: currentDoc.doctorId,
        doctorName: currentDoc.doctorName,
        importedAt: Date.now(),
        updatedAt: new Date().toISOString()
      }));

      // Merge into local patient registry (replace matching IDs or append new ones)
      const patientMap = new Map(this.patients.map(p => [p.id, p]));
      importedPatients.forEach(p => patientMap.set(p.id, p));

      const updatedList = Array.from(patientMap.values());
      this.savePatients(updatedList, importedPatients[0]);
      this.renderAll();
      this.closeImportModal();

      alert(`✅ Importación Exitosa\n\nSe han incorporado ${importedPatients.length} paciente(s) a tu directorio privado del ${currentDoc.doctorName}.\nToda la información clínica, evoluciones y apuntes ya están disponibles.`);
    } catch (err) {
      console.error('Error al importar pacientes:', err);
      showError(`Error al descifrar: ${err.message || 'Contraseña incorrecta o archivo incompatible.'}`);
    } finally {
      if (this.btnSubmitImport) {
        this.btnSubmitImport.disabled = false;
        this.btnSubmitImport.textContent = originalBtnText;
      }
    }
  }
}

/* ==========================================================================
   8. CLOUDFLARE PRODUCT LICENSE MODAL CONTROLLER
   ========================================================================== */
class LicenseModalController {
  constructor() {
    this.modal = document.getElementById('modal-license-activation');
    this.btnClose = document.getElementById('btn-close-license-modal');
    this.btnCloseFooter = document.getElementById('btn-close-license-footer');
    this.keyInput = document.getElementById('input-license-key');
    this.btnPaste = document.getElementById('btn-paste-license');
    this.stationIdEl = document.getElementById('license-station-id');
    this.btnCopyStation = document.getElementById('btn-copy-station-id');
    this.demoChips = document.querySelectorAll('.demo-key-chip');
    this.workerUrlInput = document.getElementById('input-cf-worker-url');
    this.btnActivate = document.getElementById('btn-submit-license-activate');
    this.btnDeactivate = document.getElementById('btn-license-deactivate');
    this.feedbackHint = document.getElementById('license-feedback-hint');
    this.statusBanner = document.getElementById('license-status-banner');
    this.bannerTitle = document.getElementById('license-banner-title');
    this.bannerMeta = document.getElementById('license-banner-meta');
    this.bannerTag = document.getElementById('license-banner-tag');

    // Header buttons
    this.btnWelcomeLic = document.getElementById('btn-welcome-license');
    this.btnLibLic = document.getElementById('btn-lib-license-modal');
    this.welcomeLicText = document.getElementById('welcome-lic-text');
    this.libLicLabel = document.getElementById('lib-license-label');
    this.libLicDot = document.getElementById('lib-license-dot');

    this.init();
  }

  init() {
    if (this.stationIdEl) {
      this.stationIdEl.textContent = licenseService.deviceId;
    }
    if (this.workerUrlInput) {
      this.workerUrlInput.value = licenseService.getWorkerUrl();
      this.workerUrlInput.addEventListener('change', () => {
        licenseService.setWorkerUrl(this.workerUrlInput.value);
      });
    }

    this.bindEvents();
    this.updateUI();
  }

  bindEvents() {
    // Open modal triggers
    if (this.btnWelcomeLic) {
      this.btnWelcomeLic.addEventListener('click', (e) => {
        e.stopPropagation();
        this.open();
      });
    }
    if (this.btnLibLic) {
      this.btnLibLic.addEventListener('click', (e) => {
        e.stopPropagation();
        this.open();
      });
    }

    // Close triggers
    if (this.btnClose) this.btnClose.addEventListener('click', () => this.close());
    if (this.btnCloseFooter) this.btnCloseFooter.addEventListener('click', () => this.close());
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && this.modal.classList.contains('active')) {
        this.close();
      }
    });

    // Formatting key input (auto dash & uppercase)
    if (this.keyInput) {
      this.keyInput.addEventListener('input', (e) => {
        let val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (val.startsWith('PSIOS')) {
          val = val.substring(5);
        }
        let parts = ['PSIOS'];
        for (let i = 0; i < val.length && i < 15; i += 5) {
          parts.push(val.substring(i, i + 5));
        }
        e.target.value = parts.join('-');
      });
    }

    // Paste button
    if (this.btnPaste) {
      this.btnPaste.addEventListener('click', async () => {
        try {
          const text = await navigator.clipboard.readText();
          if (text && this.keyInput) {
            this.keyInput.value = text.trim().toUpperCase();
            this.keyInput.dispatchEvent(new Event('input'));
          }
        } catch {
          if (this.feedbackHint) this.feedbackHint.textContent = 'Usa Ctrl+V para pegar la clave.';
        }
      });
    }

    // Copy station ID
    if (this.btnCopyStation) {
      this.btnCopyStation.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(licenseService.deviceId);
          const orig = this.btnCopyStation.textContent;
          this.btnCopyStation.textContent = '¡Copiado!';
          setTimeout(() => { if (this.btnCopyStation) this.btnCopyStation.textContent = orig; }, 1800);
        } catch {
          // fallback
        }
      });
    }

    // Demo key chips
    this.demoChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const key = chip.getAttribute('data-key');
        if (key && this.keyInput) {
          this.keyInput.value = key;
          if (this.feedbackHint) {
            this.feedbackHint.textContent = `Clave seleccionada: ${key}`;
          }
        }
      });
    });

    // Activate button
    if (this.btnActivate) {
      this.btnActivate.addEventListener('click', () => this.handleActivate());
    }

    // Deactivate button
    if (this.btnDeactivate) {
      this.btnDeactivate.addEventListener('click', () => {
        if (confirm('¿Deseas revocar la activación actual de esta estación?')) {
          licenseService.deactivate();
          this.updateUI();
          if (this.feedbackHint) {
            this.feedbackHint.textContent = 'Licencia desactivada. Puedes ingresar una nueva clave.';
          }
        }
      });
    }
  }

  async handleActivate() {
    const key = this.keyInput ? this.keyInput.value.trim() : '';
    if (!key) {
      if (this.feedbackHint) {
        this.feedbackHint.textContent = 'Por favor ingresa una clave de producto.';
        this.feedbackHint.style.color = '#b91c1c';
      }
      return;
    }

    if (this.btnActivate) {
      this.btnActivate.disabled = true;
      this.btnActivate.innerHTML = '<span>Verificando con Cloudflare...</span>';
    }

    try {
      if (this.workerUrlInput) {
        licenseService.setWorkerUrl(this.workerUrlInput.value);
      }
      const lic = await licenseService.activate(key, 'Profesional Clínico');
      this.updateUI();
      if (this.feedbackHint) {
        this.feedbackHint.textContent = `✓ Activada con éxito: ${lic.plan}. Garantía offline permanente.`;
        this.feedbackHint.style.color = '#047857';
      }
    } catch (err) {
      if (this.feedbackHint) {
        this.feedbackHint.textContent = `Error: ${err.message}`;
        this.feedbackHint.style.color = '#b91c1c';
      }
    } finally {
      if (this.btnActivate) {
        this.btnActivate.disabled = false;
        this.btnActivate.innerHTML = '<span>🛡️ Activar Estación</span>';
      }
    }
  }

  updateUI() {
    const lic = licenseService.getLicenseInfo();
    const isAct = licenseService.isActivated();

    if (isAct && lic) {
      if (this.bannerTitle) this.bannerTitle.textContent = `${lic.plan} — Licencia Activa`;
      if (this.bannerMeta) {
        this.bannerMeta.textContent = lic.isPerpetual
          ? 'Autorización permanente de por vida • 0 consultas a la nube requeridas'
          : `Válida hasta: ${new Date(lic.expiresAt).toLocaleDateString()}`;
      }
      if (this.bannerTag) {
        this.bannerTag.textContent = lic.tier ? lic.tier.toUpperCase() : 'ACTIVA';
      }
      if (this.welcomeLicText) this.welcomeLicText.textContent = lic.tier === 'enterprise' ? 'Enterprise' : 'Licencia Pro';
      if (this.libLicLabel) this.libLicLabel.textContent = `Licencia: ${lic.tier === 'enterprise' ? 'Enterprise' : 'Activa'}`;
      if (this.libLicDot) this.libLicDot.className = 'status-pill-dot dot-active';
      if (this.btnDeactivate) this.btnDeactivate.style.display = 'inline-block';
      if (this.keyInput && !this.keyInput.value) this.keyInput.value = lic.licenseKey;
    } else {
      if (this.bannerTitle) this.bannerTitle.textContent = 'Modo de Evaluación — Sin Licencia';
      if (this.bannerMeta) this.bannerMeta.textContent = 'Ingresa una clave para desbloquear todas las funciones sin restricciones.';
      if (this.bannerTag) this.bannerTag.textContent = 'EVALUACIÓN';
      if (this.welcomeLicText) this.welcomeLicText.textContent = 'Activar';
      if (this.libLicLabel) this.libLicLabel.textContent = 'Activar PsiOS';
      if (this.libLicDot) this.libLicDot.className = 'status-pill-dot dot-offline';
      if (this.btnDeactivate) this.btnDeactivate.style.display = 'none';
    }
  }

  open() {
    if (!this.modal) return;
    this.updateUI();
    this.modal.classList.add('active');
    this.modal.setAttribute('aria-hidden', 'false');
  }

  close() {
    if (!this.modal) return;
    this.modal.classList.remove('active');
    this.modal.setAttribute('aria-hidden', 'true');
  }
}

/* ==========================================================================
   9. FIREBASE CLINICAL AUTH & SYNC MODAL CONTROLLER
   ========================================================================== */
class CloudAuthModalController {
  constructor(clinicController) {
    this.clinic = clinicController;
    this.modal = document.getElementById('modal-clinical-auth');
    this.btnClose = document.getElementById('btn-close-auth-modal');
    this.btnCloseFooter = document.getElementById('btn-close-auth-footer');

    // Header buttons
    this.btnLibCloud = document.getElementById('btn-lib-cloud-modal');
    this.btnClinicCloud = document.getElementById('btn-clinic-cloud-modal');
    this.libCloudLabel = document.getElementById('lib-cloud-label');
    this.libCloudDot = document.getElementById('lib-cloud-dot');
    this.clinicDocAvatar = document.getElementById('clinic-header-doc-avatar');
    this.clinicDocName = document.getElementById('clinic-header-doc-name');

    // Tabs
    this.tabs = document.querySelectorAll('.auth-tab-btn');
    this.panes = {
      login: document.getElementById('auth-pane-login'),
      register: document.getElementById('auth-pane-register'),
      config: document.getElementById('auth-pane-config')
    };

    // Active User Banner
    this.bannerAvatar = document.getElementById('auth-banner-avatar');
    this.bannerName = document.getElementById('auth-banner-name');
    this.bannerBadge = document.getElementById('auth-banner-badge');
    this.bannerEmail = document.getElementById('auth-banner-email');
    this.btnLogout = document.getElementById('btn-auth-logout');

    // Login Pane
    this.loginEmail = document.getElementById('auth-login-email');
    this.loginPass = document.getElementById('auth-login-password');
    this.btnLogin = document.getElementById('btn-do-login');
    this.loginFeedback = document.getElementById('auth-login-feedback');

    // Register Pane
    this.regName = document.getElementById('auth-reg-name');
    this.regSpecialty = document.getElementById('auth-reg-specialty');
    this.regEmail = document.getElementById('auth-reg-email');
    this.regPass = document.getElementById('auth-reg-password');
    this.btnRegister = document.getElementById('btn-do-register');
    this.regFeedback = document.getElementById('auth-register-feedback');

    // Config Pane
    this.cfgApiKey = document.getElementById('cfg-api-key');
    this.cfgProjectId = document.getElementById('cfg-project-id');
    this.cfgBucket = document.getElementById('cfg-storage-bucket');
    this.btnSaveCfg = document.getElementById('btn-save-firebase-config');
    this.btnResetCfg = document.getElementById('btn-reset-firebase-config');
    this.cfgFeedback = document.getElementById('auth-config-feedback');

    this.init();
  }

  init() {
    this.bindEvents();
    this.loadCurrentConfig();
    authService.onAuthChange((user) => this.handleUserChange(user));
  }

  bindEvents() {
    // Open triggers
    if (this.btnLibCloud) {
      this.btnLibCloud.addEventListener('click', (e) => {
        e.stopPropagation();
        this.open();
      });
    }
    if (this.btnClinicCloud) {
      this.btnClinicCloud.addEventListener('click', (e) => {
        e.stopPropagation();
        this.open();
      });
    }

    // Close triggers
    if (this.btnClose) this.btnClose.addEventListener('click', () => this.close());
    if (this.btnCloseFooter) this.btnCloseFooter.addEventListener('click', () => this.close());
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.close();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && this.modal.classList.contains('active')) {
        this.close();
      }
    });

    // Tab switching
    this.tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-tab');
        this.switchTab(target);
      });
    });

    // Login action
    if (this.btnLogin) {
      this.btnLogin.addEventListener('click', () => this.handleLogin());
    }

    // Register action
    if (this.btnRegister) {
      this.btnRegister.addEventListener('click', () => this.handleRegister());
    }

    // Logout action
    if (this.btnLogout) {
      this.btnLogout.addEventListener('click', async () => {
        await authService.logout();
        this.showFeedback(this.loginFeedback, 'Sesión cerrada.', 'success');
      });
    }

    // Config save action
    if (this.btnSaveCfg) {
      this.btnSaveCfg.addEventListener('click', () => this.handleSaveConfig());
    }
    if (this.btnResetCfg) {
      this.btnResetCfg.addEventListener('click', () => {
        setStoredFirebaseConfig(null);
        this.loadCurrentConfig();
        this.showFeedback(this.cfgFeedback, 'Configuración restablecida a valores por defecto.', 'success');
      });
    }
  }

  switchTab(tabId) {
    this.tabs.forEach(t => {
      const isTarget = t.getAttribute('data-tab') === tabId;
      t.classList.toggle('active', isTarget);
      t.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    Object.entries(this.panes).forEach(([key, pane]) => {
      if (pane) {
        pane.style.display = key === tabId ? 'block' : 'none';
      }
    });
  }

  handleUserChange(user) {
    if (!user) return;
    if (this.bannerName) this.bannerName.textContent = user.displayName || 'Profesional Clínico';
    if (this.bannerEmail) this.bannerEmail.textContent = user.email || 'clinico@psios.local';
    if (this.bannerBadge) {
      this.bannerBadge.textContent = user.isCloudUser ? 'Nube Conectada' : 'Modo Autónomo Local';
      this.bannerBadge.className = `auth-mode-badge ${user.isCloudUser ? 'cloud' : ''}`;
    }

    // Update clinic header
    if (this.clinicDocName) this.clinicDocName.textContent = user.displayName || 'Profesional Clínico';
    const welcomeName = document.getElementById('welcome-user-fullname');
    if (welcomeName) welcomeName.textContent = user.displayName || 'Profesional Clínico';

    if (this.libCloudLabel) {
      this.libCloudLabel.textContent = user.isCloudUser ? 'Nube Sincronizada' : 'Modo Local';
    }
    if (this.libCloudDot) {
      this.libCloudDot.className = `status-pill-dot ${user.isCloudUser ? 'dot-cloud' : 'dot-offline'}`;
    }

    // Trigger clinic data pull if cloud user
    if (user.isCloudUser && this.clinic) {
      this.clinic.syncCloudData();
    }
  }

  async handleLogin() {
    const email = this.loginEmail?.value.trim();
    const pass = this.loginPass?.value;

    if (!email || !pass) {
      this.showFeedback(this.loginFeedback, 'Por favor completa todos los campos.', 'error');
      return;
    }

    try {
      this.btnLogin.disabled = true;
      this.btnLogin.innerHTML = '<span>Verificando credenciales...</span>';
      const user = await authService.login(email, pass);
      this.showFeedback(this.loginFeedback, `✓ Bienvenido, ${user.displayName}. Sesión activa.`, 'success');
      setTimeout(() => this.close(), 1200);
    } catch (err) {
      this.showFeedback(this.loginFeedback, err.message, 'error');
    } finally {
      this.btnLogin.disabled = false;
      this.btnLogin.innerHTML = '<span>☁️ Iniciar Sesión en la Nube</span>';
    }
  }

  async handleRegister() {
    const name = this.regName?.value.trim();
    const spec = this.regSpecialty?.value.trim();
    const email = this.regEmail?.value.trim();
    const pass = this.regPass?.value;

    if (!email || !pass || !name) {
      this.showFeedback(this.regFeedback, 'Por favor completa nombre, correo y contraseña.', 'error');
      return;
    }

    try {
      this.btnRegister.disabled = true;
      this.btnRegister.innerHTML = '<span>Creando cuenta clínica...</span>';
      const user = await authService.register(email, pass, name, spec);
      this.showFeedback(this.regFeedback, `✓ Cuenta creada con éxito para ${user.displayName}.`, 'success');
      setTimeout(() => this.close(), 1200);
    } catch (err) {
      this.showFeedback(this.regFeedback, err.message, 'error');
    } finally {
      this.btnRegister.disabled = false;
      this.btnRegister.innerHTML = '<span>✨ Crear Cuenta y Conectar Nube</span>';
    }
  }

  loadCurrentConfig() {
    const cfg = getStoredFirebaseConfig();
    if (cfg) {
      if (this.cfgApiKey) this.cfgApiKey.value = cfg.apiKey || '';
      if (this.cfgProjectId) this.cfgProjectId.value = cfg.projectId || '';
      if (this.cfgBucket) this.cfgBucket.value = cfg.storageBucket || '';
    }
  }

  handleSaveConfig() {
    const apiKey = this.cfgApiKey?.value.trim();
    const projectId = this.cfgProjectId?.value.trim();
    const storageBucket = this.cfgBucket?.value.trim();

    if (!apiKey || !projectId) {
      this.showFeedback(this.cfgFeedback, 'Se requiere al menos apiKey y projectId.', 'error');
      return;
    }

    const cfg = {
      apiKey,
      projectId,
      storageBucket: storageBucket || `${projectId}.firebasestorage.app`,
      authDomain: `${projectId}.firebaseapp.com`
    };

    setStoredFirebaseConfig(cfg);
    if (storageBucket) {
      LibraryAssetResolver.setRemoteBucketUrl(`https://firebasestorage.googleapis.com/v0/b/${storageBucket}/o`);
    }
    this.showFeedback(this.cfgFeedback, '✓ Credenciales guardadas. Conexión configurada.', 'success');
  }

  showFeedback(el, msg, type) {
    if (!el) return;
    el.style.display = 'block';
    el.className = `auth-feedback-box ${type}`;
    el.textContent = msg;
  }

  open() {
    if (!this.modal) return;
    this.modal.classList.add('active');
    this.modal.setAttribute('aria-hidden', 'false');
  }

  close() {
    if (!this.modal) return;
    this.modal.classList.remove('active');
    this.modal.setAttribute('aria-hidden', 'true');
  }
}

/* ==========================================================================
   10. APP NAVIGATION & USER REGISTRATION CONTROLLER
   ========================================================================== */
class AppNavigationController {
  constructor(kineticTypography, libraryController, clinicController) {
    this.kinetic = kineticTypography;
    this.library = libraryController;
    this.clinic = clinicController;
    this.currentViewId = 'view-splash';

    // Buttons & Elements
    this.btnIngresar = document.getElementById('btn-ingresar');
    this.btnContinuar = document.getElementById('btn-continuar');
    this.btnResetUser = document.getElementById('btn-reset-user');
    this.footerStatus = document.getElementById('footer-status-label');

    // Portal Action Buttons in Welcome Screen
    this.btnPortalLibrary = document.getElementById('btn-portal-library');
    this.btnPortalClinic = document.getElementById('btn-portal-clinic');

    // Cross Navigation & Return Home Buttons
    this.btnLibraryHome = document.getElementById('btn-library-home');
    this.btnClinicHome = document.getElementById('btn-clinic-home');
    this.btnLibraryGotoClinic = document.getElementById('btn-library-goto-clinic');
    this.btnClinicGotoLibrary = document.getElementById('btn-clinic-goto-library');

    // Form elements
    this.courtesySelect = document.getElementById('courtesy-title');
    this.nameInput = document.getElementById('user-name-input');
    this.nameError = document.getElementById('name-error-hint');
    this.genderButtons = document.querySelectorAll('.gender-option-btn');
    this.selectedGender = 'male';

    // Password & Privacy elements (Beta 0.0.2)
    this.userPasswordInput = document.getElementById('user-password-input');
    this.passwordError = document.getElementById('password-error-hint');
    this.btnToggleRegisterPwd = document.getElementById('btn-toggle-register-pwd');

    // Welcome elements
    this.welcomeHeroText = document.getElementById('welcome-hero-text');
    this.welcomeSecondaryPrompt = document.getElementById('welcome-secondary-prompt');
    this.welcomeFullname = document.getElementById('welcome-user-fullname');
    this.welcomeAvatar = document.getElementById('welcome-avatar-icon');
    this.welcomeTopUserPill = document.getElementById('welcome-top-user-pill');

    // Registration 2-Step Elements (Beta 0.0.2)
    this.regStepLicense = document.getElementById('register-step-license');
    this.regStepProfile = document.getElementById('register-step-profile');
    this.regLicenseInput = document.getElementById('reg-license-input');
    this.regLicenseError = document.getElementById('reg-license-error');
    this.btnRegDemoChip = document.getElementById('btn-reg-demo-chip');
    this.btnRegAdminChip = document.getElementById('btn-reg-admin-chip');
    this.btnVerifyLicense = document.getElementById('btn-verify-license');

    // Returning User Login Elements (Beta 0.0.3 - Solo Contraseña)
    this.regStepLogin = document.getElementById('register-step-login');
    this.loginUserName = document.getElementById('login-user-name');
    this.loginAvatarCircle = document.getElementById('login-avatar-circle');
    this.loginPasswordInput = document.getElementById('login-password-input');
    this.loginPasswordError = document.getElementById('login-password-error');
    this.btnToggleLoginPwd = document.getElementById('btn-toggle-login-pwd');
    this.btnSubmitLogin = document.getElementById('btn-submit-login');
    this.btnSwitchAccount = document.getElementById('btn-switch-account');

    // Admin Panel Elements (Beta 0.0.3 - Acceso Maestro)
    this.viewAdmin = document.getElementById('view-admin');
    this.btnAdminRefresh = document.getElementById('btn-admin-refresh-keys');
    this.btnAdminLogout = document.getElementById('btn-admin-logout');
    this.btnAdminGenerateKey = document.getElementById('btn-admin-generate-key');
    this.adminKeyPlanSelect = document.getElementById('admin-key-plan-select');
    this.adminKeyCustomNote = document.getElementById('admin-key-custom-note');
    this.adminKeyDurationSelect = document.getElementById('admin-key-duration-select');
    this.adminKeyMaxDevices = document.getElementById('admin-key-max-devices');
    this.adminKeyCustomDateWrap = document.getElementById('admin-key-custom-date-wrap');
    this.adminKeyCustomDate = document.getElementById('admin-key-custom-date');
    this.adminGenBox = document.getElementById('admin-generated-key-box');
    this.adminGenOutput = document.getElementById('admin-generated-key-output');
    this.btnCopyGenKey = document.getElementById('btn-copy-gen-key');
    this.adminKeysTbody = document.getElementById('admin-keys-tbody');
    this.adminKeysSearch = document.getElementById('admin-keys-search');
    this.adminTotalKeys = document.getElementById('admin-total-keys');
    this.adminActiveKeys = document.getElementById('admin-active-keys');
    this.adminAvailableKeys = document.getElementById('admin-available-keys');
    this.adminCfStatus = document.getElementById('admin-cf-status');

    // Admin Modal Key Configuration Elements
    this.modalAdminKeyConfig = document.getElementById('modal-admin-key-config');
    this.adminModalKeyTitle = document.getElementById('admin-modal-key-title');
    this.adminModalKeyTag = document.getElementById('admin-modal-key-tag');
    this.adminModalUserVal = document.getElementById('admin-modal-user-val');
    this.adminModalStatusBadge = document.getElementById('admin-modal-status-badge');
    this.btnAdminModalTogglePause = document.getElementById('btn-admin-modal-toggle-pause');
    this.adminModalToggleIcon = document.getElementById('admin-modal-toggle-icon');
    this.adminModalToggleText = document.getElementById('admin-modal-toggle-text');
    this.adminModalPauseHint = document.getElementById('admin-modal-pause-hint');
    this.adminModalExpiryText = document.getElementById('admin-modal-expiry-text');
    this.adminModalCountdownPill = document.getElementById('admin-modal-countdown-pill');
    this.adminModalCustomDate = document.getElementById('admin-modal-custom-date');
    this.adminModalMaxDevices = document.getElementById('admin-modal-max-devices');
    this.adminModalDevicesCount = document.getElementById('admin-modal-devices-count');
    this.adminModalDevicesList = document.getElementById('admin-modal-devices-list');
    this.btnAdminModalResetDevices = document.getElementById('btn-admin-modal-reset-devices');
    this.btnCloseAdminKeyModal = document.getElementById('btn-close-admin-key-modal');
    this.btnCloseAdminKeyFooter = document.getElementById('btn-close-admin-key-footer');
    this.btnSaveAdminKeyConfig = document.getElementById('btn-save-admin-key-config');

    this.adminMasterKey = null;
    this.adminLoadedKeys = [];
    this.pendingLicenseKey = null;
    this.pendingLinkedUser = null;
    this.currentConfiguringKey = null;
    this.pendingConfigUpdates = {};

    // Logout session buttons
    this.btnLogoutSession = document.getElementById('btn-logout-session');
    this.btnLibLogout = document.getElementById('btn-lib-logout');
    this.btnClinicLogout = document.getElementById('btn-clinic-logout');

    this.bindEvents();
    this.updateCourtesySelectLabel(this.selectedGender);

    // Recordado automático de clave y usuario al abrir la app
    this.restoreSavedInputs();

    // Monitoreo en tiempo real de revocación, pausa y restablecimiento de equipos autorizados
    this.startLicenseHeartbeatWatcher();
  }

  restoreSavedInputs() {
    const creds = licenseService.getSavedCredentials();
    if (creds && creds.licenseKey && this.regLicenseInput) {
      this.regLicenseInput.value = creds.licenseKey;
      this.pendingLicenseKey = creds.licenseKey;
    }
    const user = this.getSavedUser();
    if (user && this.nameInput) {
      this.nameInput.value = user.rawName || '';
      if (user.title && this.courtesySelect) {
        this.courtesySelect.value = user.title;
      }
      if (user.gender) {
        this.selectedGender = user.gender;
        this.genderButtons.forEach(b => {
          const match = b.dataset.gender === user.gender;
          b.classList.toggle('active', match);
          b.setAttribute('aria-checked', match ? 'true' : 'false');
        });
        this.updateCourtesySelectLabel(user.gender);
      }
    }
  }

  bindEvents() {
    // 1. 'Ingresar' Button Click
    if (this.btnIngresar) {
      this.btnIngresar.addEventListener('click', async () => {
        if (licenseService.isAdminSession()) {
          const lic = licenseService.getLicenseInfo();
          this.adminMasterKey = lic?.licenseKey || 'PSIOS-ADMIN-MASTER-2026';
          this.openAdminPanel(this.adminMasterKey);
          return;
        }

        const savedUser = this.getSavedUser();
        const isLicensed = licenseService.isActivated();
        if (savedUser && isLicensed) {
          // Verificar en tiempo real si la licencia fue pausada, expirada o desvinculada por el Administrador Maestro
          if (this.footerStatus) this.footerStatus.textContent = 'Verificando estado de licencia en la nube...';
          const validity = await licenseService.validateLiveLicenseStatus();
          if (this.footerStatus) this.footerStatus.textContent = 'PsiOS v1.0.3 • Modo Clínico Activo';

          if (!validity.valid) {
            console.warn('[Ingresar] Estado de licencia inválido:', validity);

            if (validity.reason === 'revoked') {
              await this.showLiquidGlassAlert({
                icon: '🔑',
                badge: 'LICENCIA NO ENCONTRADA',
                title: 'Clave de Licencia Eliminada',
                message: validity.message || 'Esta clave de licencia ya no existe en el sistema o fue eliminada por el Administrador Maestro. Ingresa una nueva clave de producto para continuar.',
                confirmText: 'Ingresar Nueva Clave',
                badgeColor: 'danger'
              });
              this.handleFullReset();
              return;
            } else if (validity.reason === 'device_removed') {
              await this.showLiquidGlassAlert({
                icon: '💻',
                badge: 'EQUIPOS REINICIADOS',
                title: 'Computadora Desvinculada',
                message: validity.message || 'Esta computadora ha sido desvinculada por el Administrador Maestro (se restablecieron los equipos autorizados). Tu sesión se ha cerrado para liberar el cupo del equipo.',
                confirmText: 'Ingresar Nueva Clave',
                badgeColor: 'warning'
              });
              this.handleFullReset();
              return;
            } else if (validity.reason === 'paused') {
              await this.showLiquidGlassAlert({
                icon: '⏸️',
                badge: 'LICENCIA PAUSADA',
                title: 'Licencia Pausada',
                message: validity.message || 'Tu licencia de PsiOS ha sido pausada temporalmente por el Administrador Maestro en el Panel de Control.',
                confirmText: 'Aceptar',
                badgeColor: 'warning'
              });
              this.handleLogout();
              return;
            } else if (validity.reason === 'expired') {
              await this.showLiquidGlassAlert({
                icon: '⏳',
                badge: 'LICENCIA EXPIRADA',
                title: 'Licencia Expirada',
                message: validity.message || 'Tu licencia de PsiOS ha expirado. Por favor ingresa una nueva clave o contacta al Administrador Maestro.',
                confirmText: 'Ingresar Otra Clave',
                badgeColor: 'warning'
              });
              this.handleFullReset();
              return;
            } else {
              await this.showLiquidGlassAlert({
                icon: '⚠️',
                badge: 'AVISO DE LICENCIA',
                title: 'Licencia Inválida',
                message: validity.message || 'Tu licencia de PsiOS no es válida o ha sido modificada.',
                confirmText: 'Ingresar Nueva Clave',
                badgeColor: 'danger'
              });
              this.handleFullReset();
              return;
            }
          }
          // Si el usuario ya está registrado: saltar clave y "¿Quién eres?", solo pedir contraseña
          this.showLoginView(savedUser);
        } else {
          // Primera vez: pedir clave de producto
          this.showRegistrationView();
        }
      });
    }

    // 1.0 Login de Usuario Existente (Solo contraseña)
    if (this.btnToggleLoginPwd && this.loginPasswordInput) {
      this.btnToggleLoginPwd.addEventListener('click', () => {
        const isPwd = this.loginPasswordInput.type === 'password';
        this.loginPasswordInput.type = isPwd ? 'text' : 'password';
        this.btnToggleLoginPwd.textContent = isPwd ? '🙈' : '👁️';
      });
    }

    if (this.loginPasswordInput) {
      this.loginPasswordInput.addEventListener('input', () => {
        if (this.loginPasswordError) this.loginPasswordError.classList.remove('visible');
      });

      this.loginPasswordInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleLoginSubmit();
        }
      });
    }

    if (this.btnSubmitLogin) {
      this.btnSubmitLogin.addEventListener('click', () => {
        this.handleLoginSubmit();
      });
    }

    if (this.btnSwitchAccount) {
      this.btnSwitchAccount.addEventListener('click', () => {
        this.handleFullReset();
      });
    }

    // 1.1 Step 1 Product Key input formatting (uppercase + preserve dashes, no destructive chunking)
    if (this.regLicenseInput) {
      this.regLicenseInput.addEventListener('input', (e) => {
        let val = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
        e.target.value = val;
        if (this.regLicenseError) this.regLicenseError.classList.remove('visible');
      });

      this.regLicenseInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleVerifyLicenseStep();
        }
      });
    }

    // 1.3 Step 1 Verify License Button click
    if (this.btnVerifyLicense) {
      this.btnVerifyLicense.addEventListener('click', () => {
        this.handleVerifyLicenseStep();
      });
    }

    // 1.4 Logout Session triggers (clears user, revokes license, re-prompts for key)
    const logoutBtns = [this.btnLogoutSession, this.btnLibLogout, this.btnClinicLogout];
    logoutBtns.forEach(btn => {
      if (btn) {
        btn.addEventListener('click', () => {
          this.handleLogout();
        });
      }
    });

    // 2. Gender Segmented Selector (Hombre, Sin sexo, Mujer)
    this.genderButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.genderButtons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-checked', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-checked', 'true');
        this.selectedGender = btn.dataset.gender || 'male';
        this.updateCourtesySelectLabel(this.selectedGender);
      });
    });

    // 3. Clear validation error upon typing
    if (this.nameInput) {
      this.nameInput.addEventListener('input', () => {
        if (this.nameError) this.nameError.classList.remove('visible');
      });

      this.nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (this.userPasswordInput) {
            this.userPasswordInput.focus();
          } else {
            this.handleRegisterSubmit();
          }
        }
      });
    }

    // 3.1 Password privacy toggle button
    if (this.btnToggleRegisterPwd && this.userPasswordInput) {
      this.btnToggleRegisterPwd.addEventListener('click', () => {
        const isPassword = this.userPasswordInput.type === 'password';
        this.userPasswordInput.type = isPassword ? 'text' : 'password';
        this.btnToggleRegisterPwd.textContent = isPassword ? '🙈' : '👁️';
      });
    }

    if (this.userPasswordInput) {
      this.userPasswordInput.addEventListener('input', () => {
        if (this.passwordError) this.passwordError.classList.remove('visible');
      });

      this.userPasswordInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleRegisterSubmit();
        }
      });
    }

    // 4. 'Comenzar' Button Click
    if (this.btnContinuar) {
      this.btnContinuar.addEventListener('click', () => {
        this.handleRegisterSubmit();
      });
    }

    // 5. Change User / Reset Button
    if (this.btnResetUser) {
      this.btnResetUser.addEventListener('click', () => {
        this.showRegistrationView();
      });
    }

    // 6. Welcome Portal Grid Buttons: Biblioteca & Clínica
    if (this.btnPortalLibrary) {
      this.btnPortalLibrary.addEventListener('click', () => {
        this.switchView('view-library');
      });
    }

    if (this.btnPortalClinic) {
      this.btnPortalClinic.addEventListener('click', () => {
        this.switchView('view-clinic');
        if (this.clinic) {
          this.clinic.syncCloudData(false);
        }
      });
    }

    // 7. Navigation back to Welcome / Inicio
    if (this.btnLibraryHome) {
      this.btnLibraryHome.addEventListener('click', () => {
        const savedUser = this.getSavedUser();
        if (savedUser) {
          this.showWelcomeView(savedUser);
        } else {
          this.switchView('view-welcome');
        }
      });
    }

    if (this.btnClinicHome) {
      this.btnClinicHome.addEventListener('click', () => {
        const savedUser = this.getSavedUser();
        if (savedUser) {
          this.showWelcomeView(savedUser);
        } else {
          this.switchView('view-welcome');
        }
      });
    }

    // 8. Cross-Module Navigation: Biblioteca <-> Clínica
    if (this.btnLibraryGotoClinic) {
      this.btnLibraryGotoClinic.addEventListener('click', () => {
        this.switchView('view-clinic');
        if (this.clinic) {
          this.clinic.syncCloudData(false);
        }
      });
    }

    if (this.btnClinicGotoLibrary) {
      this.btnClinicGotoLibrary.addEventListener('click', () => {
        this.switchView('view-library');
      });
    }

    // 9. Admin Panel Listeners
    if (this.btnAdminRefresh) {
      this.btnAdminRefresh.addEventListener('click', () => {
        this.loadAdminKeys();
      });
    }

    if (this.btnAdminLogout) {
      this.btnAdminLogout.addEventListener('click', () => {
        this.handleAdminLogout();
      });
    }

    if (this.adminKeyDurationSelect) {
      this.adminKeyDurationSelect.addEventListener('change', (e) => {
        if (this.adminKeyCustomDateWrap) {
          this.adminKeyCustomDateWrap.style.display = e.target.value === 'custom' ? 'block' : 'none';
        }
      });
    }

    if (this.btnAdminGenerateKey) {
      this.btnAdminGenerateKey.addEventListener('click', () => {
        this.handleAdminGenerateKey();
      });
    }

    if (this.btnCopyGenKey && this.adminGenOutput) {
      this.btnCopyGenKey.addEventListener('click', () => {
        const text = this.adminGenOutput.textContent.trim();
        if (text) {
          navigator.clipboard.writeText(text);
          this.btnCopyGenKey.textContent = '✓ ¡Copiado!';
          setTimeout(() => {
            this.btnCopyGenKey.textContent = '📋 Copiar';
          }, 2500);
        }
      });
    }

    if (this.adminKeysSearch) {
      let adminSearchRaf = null;
      this.adminKeysSearch.addEventListener('input', (e) => {
        if (adminSearchRaf) cancelAnimationFrame(adminSearchRaf);
        adminSearchRaf = requestAnimationFrame(() => {
          this.filterAdminKeys(e.target.value);
        });
      });
    }

    // Delegated click listener for Admin Keys Table
    if (this.adminKeysTbody) {
      this.adminKeysTbody.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const key = btn.getAttribute('data-key');
        if (action === 'copy') {
          navigator.clipboard.writeText(key);
          const orig = btn.textContent;
          btn.textContent = '✓';
          setTimeout(() => { btn.textContent = orig || '📋'; }, 2000);
        } else if (action === 'config') {
          this.openAdminKeyConfigModal(key);
        } else if (action === 'unlink') {
          this.handleAdminUnlinkKey(key);
        } else if (action === 'delete') {
          this.handleAdminDeleteKey(key);
        }
      });
    }

    // Modal de Configuración de Clave (Duración, Pausa, Equipos)
    if (this.btnCloseAdminKeyModal) {
      this.btnCloseAdminKeyModal.addEventListener('click', () => this.closeAdminKeyConfigModal());
    }
    if (this.btnCloseAdminKeyFooter) {
      this.btnCloseAdminKeyFooter.addEventListener('click', () => this.closeAdminKeyConfigModal());
    }

    if (this.btnAdminModalTogglePause) {
      this.btnAdminModalTogglePause.addEventListener('click', () => {
        if (!this.pendingConfigUpdates) return;
        const current = this.pendingConfigUpdates.status || (this.currentConfiguringKey?.linkedUser ? 'active' : 'available');
        this.pendingConfigUpdates.status = current === 'paused' 
          ? (this.currentConfiguringKey?.linkedUser ? 'active' : 'available') 
          : 'paused';
        this.updateModalConfigView();
      });
    }

    // Chips para extender duración rápidamente
    if (this.modalAdminKeyConfig) {
      this.modalAdminKeyConfig.querySelectorAll('.extend-chip').forEach(chip => {
        chip.addEventListener('click', () => {
          const days = chip.getAttribute('data-days');
          if (days === 'perpetual') {
            this.pendingConfigUpdates.expiresAt = null;
          } else {
            const addDays = parseInt(days, 10) || 30;
            // Si ya tenía fecha futura, extender sobre ella; sino sobre hoy
            const currentExp = this.pendingConfigUpdates.expiresAt ? new Date(this.pendingConfigUpdates.expiresAt) : new Date();
            const baseTime = currentExp > new Date() ? currentExp.getTime() : Date.now();
            this.pendingConfigUpdates.expiresAt = new Date(baseTime + addDays * 86400000).toISOString();
          }

          // Al extender tiempo, si estaba expirada, reactivar automáticamente (no afecta pausas explícitas)
          if (this.pendingConfigUpdates.status === 'expired') {
            this.pendingConfigUpdates.status = this.currentConfiguringKey?.linkedUser ? 'active' : 'available';
          }

          this.updateModalConfigView();
        });
      });
    }

    if (this.adminModalCustomDate) {
      this.adminModalCustomDate.addEventListener('change', (e) => {
        if (e.target.value) {
          this.pendingConfigUpdates.expiresAt = new Date(e.target.value + 'T23:59:59Z').toISOString();
          if (this.pendingConfigUpdates.status === 'expired' && new Date(this.pendingConfigUpdates.expiresAt) > new Date()) {
            this.pendingConfigUpdates.status = this.currentConfiguringKey?.linkedUser ? 'active' : 'available';
          }
        } else {
          this.pendingConfigUpdates.expiresAt = null;
        }
        this.updateModalConfigView();
      });
    }

    if (this.adminModalMaxDevices) {
      this.adminModalMaxDevices.addEventListener('input', (e) => {
        const val = Math.max(1, parseInt(e.target.value, 10) || 1);
        this.pendingConfigUpdates.maxDevices = val;
        this.updateModalConfigView();
      });
    }

    if (this.btnAdminModalResetDevices) {
      this.btnAdminModalResetDevices.addEventListener('click', () => {
        if (confirm('¿Restablecer los equipos autorizados para esta clave? Se liberarán todos los cupos para que el usuario pueda vincular sus nuevos dispositivos.')) {
          this.pendingConfigUpdates.resetDevices = true;
          this.updateModalConfigView();
        }
      });
    }

    if (this.btnSaveAdminKeyConfig) {
      this.btnSaveAdminKeyConfig.addEventListener('click', () => {
        this.handleSaveAdminKeyConfig();
      });
    }

    if (this.modalAdminKeyConfig) {
      this.modalAdminKeyConfig.addEventListener('click', (e) => {
        if (e.target === this.modalAdminKeyConfig) {
          this.closeAdminKeyConfigModal();
        }
      });
    }
  }

  getSavedUser() {
    try {
      const data = localStorage.getItem('psios_user_profile');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  saveUser(userData) {
    try {
      localStorage.setItem('psios_user_profile', JSON.stringify(userData));
    } catch (err) {
      console.warn('Could not save user profile to localStorage:', err);
    }
  }

  resolveTitle(title, gender) {
    if (!title) return '';
    if (title === 'Dr/Dra' || title === 'Dr' || title === 'Dra' || title === 'Dr.' || title === 'Dra.') {
      if (gender === 'male') return 'Dr.';
      if (gender === 'female') return 'Dra.';
      return 'Dr/Dra.';
    }
    if (title === 'Lic' || title === 'Lic.') {
      return 'Lic.';
    }
    if (title === 'Est' || title === 'Est.') {
      return 'Est.';
    }
    return title;
  }

  updateCourtesySelectLabel(gender) {
    if (!this.courtesySelect) return;
    const drOption = this.courtesySelect.querySelector('option[value="Dr/Dra"]');
    if (drOption) {
      if (gender === 'male') {
        drOption.textContent = 'Dr.';
      } else if (gender === 'female') {
        drOption.textContent = 'Dra.';
      } else {
        drOption.textContent = 'Dr/Dra';
      }
    }
  }

  async handleRegisterSubmit() {
    const rawName = (this.nameInput?.value || '').trim();
    if (!rawName) {
      if (this.nameError) this.nameError.classList.add('visible');
      if (this.nameInput) this.nameInput.focus();
      return;
    }

    const rawPassword = (this.userPasswordInput?.value || '').trim();
    if (!rawPassword || rawPassword.length < 4) {
      if (this.passwordError) {
        this.passwordError.textContent = 'Por favor ingresa una contraseña de al menos 4 caracteres.';
        this.passwordError.classList.add('visible');
      }
      if (this.userPasswordInput) this.userPasswordInput.focus();
      return;
    }

    const key = this.pendingLicenseKey || (this.regLicenseInput?.value || '').trim().toUpperCase();
    if (!key) {
      this.showRegistrationView();
      return;
    }

    const cleanNameParts = rawName.replace(/^(dr|dra|lic|est)\.?\s+/i, '').split(/\s+/);
    const firstName = cleanNameParts[0] || rawName;
    const rawTitle = this.courtesySelect ? this.courtesySelect.value : 'Dr/Dra';
    const resolvedTitle = this.resolveTitle(rawTitle, this.selectedGender);
    const doctorFullName = this.pendingLinkedUser ? this.pendingLinkedUser.trim() : `${resolvedTitle} ${cleanNameParts.join(' ')}`.trim();

    if (this.btnContinuar) {
      this.btnContinuar.disabled = true;
      const textSpan = this.btnContinuar.querySelector('.btn-text');
      if (textSpan) textSpan.textContent = 'Activando estación...';
    }

    try {
      const userData = {
        title: rawTitle,
        displayTitle: resolvedTitle,
        rawName,
        firstName,
        gender: this.selectedGender,
        doctorFullName,
        hasPassword: true,
        pwdHash: btoa(rawPassword),
        registeredAt: Date.now()
      };

      // 1. Activar licencia (Cloudflare KV + Modo Autónomo Local) y respaldar perfil en la nube
      await licenseService.activate(key, doctorFullName, rawPassword, userData);

      this.saveUser(userData);

      // 2. Guardar credenciales para recordado automático permanente
      licenseService.saveCredentials(key, doctorFullName, rawPassword);
      try {
        localStorage.setItem('psios_user_pwd_hash', btoa(rawPassword));
      } catch {}

      // 3. Actualizar perfil local de autenticación
      authService.saveLocalUser({
        uid: `user-${Date.now().toString(36)}`,
        email: `${firstName.toLowerCase().replace(/[^a-z0-9]/g, '')}@psios.local`,
        displayName: doctorFullName,
        specialty: 'Psicología Clínica & Semiología',
        isCloudUser: false,
        lastLogin: new Date().toISOString()
      });

      // 4. Sincronizar historias clínicas hacia Cloudflare KV
      if (this.clinic) {
        await this.clinic.pushToCloudflare();
      }

      this.showWelcomeView(userData);
    } catch (err) {
      console.warn('Error en registro:', err);
      if (this.passwordError) {
        this.passwordError.textContent = err.message || 'Error validando la clave de producto.';
        this.passwordError.classList.add('visible');
      }
    } finally {
      if (this.btnContinuar) {
        this.btnContinuar.disabled = false;
        const textSpan = this.btnContinuar.querySelector('.btn-text');
        if (textSpan) textSpan.textContent = 'Comenzar';
      }
    }
  }

  showLoginView(user) {
    if (this.regStepLicense) this.regStepLicense.style.display = 'none';
    if (this.regStepProfile) this.regStepProfile.style.display = 'none';
    if (this.regStepLogin) this.regStepLogin.style.display = 'flex';

    const displayName = user.doctorFullName || `${this.resolveTitle(user.title, user.gender)} ${user.rawName}`.trim();
    if (this.loginUserName) {
      this.loginUserName.textContent = displayName;
    }
    if (this.loginAvatarCircle) {
      this.loginAvatarCircle.textContent = user.gender === 'female' ? '👩‍⚕️' : '👨‍⚕️';
    }
    if (this.loginPasswordInput) {
      this.loginPasswordInput.value = '';
    }
    if (this.loginPasswordError) {
      this.loginPasswordError.classList.remove('visible');
    }

    this.switchView('view-register');
    setTimeout(() => {
      if (this.loginPasswordInput) this.loginPasswordInput.focus();
    }, 420);
  }

  async handleLoginSubmit() {
    const rawPassword = (this.loginPasswordInput?.value || '').trim();
    if (!rawPassword) {
      if (this.loginPasswordError) {
        this.loginPasswordError.textContent = 'Por favor ingresa tu contraseña de privacidad.';
        this.loginPasswordError.classList.add('visible');
      }
      if (this.loginPasswordInput) this.loginPasswordInput.focus();
      return;
    }

    const savedUser = this.getSavedUser();
    if (!savedUser) {
      this.showRegistrationView();
      return;
    }

    if (this.btnSubmitLogin) {
      this.btnSubmitLogin.disabled = true;
      const textSpan = this.btnSubmitLogin.querySelector('.btn-text');
      if (textSpan) textSpan.textContent = 'Verificando...';
    }

    try {
      // 1. Verificación autoritativa en vivo antes de autenticar al usuario
      const validity = await licenseService.validateLiveLicenseStatus();
      if (!validity.valid) {
        if (validity.reason === 'revoked') {
          await this.showLiquidGlassAlert({
            icon: '🔑',
            badge: 'LICENCIA NO ENCONTRADA',
            title: 'Clave de Licencia Eliminada',
            message: validity.message || 'Esta clave de licencia ya no existe en el sistema o fue eliminada por el Administrador Maestro.',
            confirmText: 'Ingresar Nueva Clave',
            badgeColor: 'danger'
          });
          this.handleFullReset();
          return;
        } else if (validity.reason === 'device_removed') {
          await this.showLiquidGlassAlert({
            icon: '💻',
            badge: 'EQUIPOS REINICIADOS',
            title: 'Computadora Desvinculada',
            message: validity.message || 'Esta computadora ha sido desvinculada por el Administrador Maestro (se restablecieron los equipos autorizados). Tu sesión se ha cerrado para liberar el cupo del equipo.',
            confirmText: 'Ingresar Nueva Clave',
            badgeColor: 'warning'
          });
          this.handleFullReset();
          return;
        } else if (validity.reason === 'paused') {
          await this.showLiquidGlassAlert({
            icon: '⏸️',
            badge: 'LICENCIA PAUSADA',
            title: 'Licencia Pausada',
            message: validity.message || 'Tu licencia de PsiOS ha sido pausada temporalmente por el Administrador Maestro.',
            confirmText: 'Aceptar',
            badgeColor: 'warning'
          });
          this.handleLogout();
          return;
        } else if (validity.reason === 'expired') {
          await this.showLiquidGlassAlert({
            icon: '⏳',
            badge: 'LICENCIA EXPIRADA',
            title: 'Licencia Expirada',
            message: validity.message || 'Tu licencia de PsiOS ha expirado. Por favor ingresa una nueva clave.',
            confirmText: 'Ingresar Otra Clave',
            badgeColor: 'warning'
          });
          this.handleFullReset();
          return;
        }

        if (this.loginPasswordError) {
          this.loginPasswordError.textContent = validity.message || 'Tu licencia de PsiOS no es válida o está pausada.';
          this.loginPasswordError.classList.add('visible');
        } else {
          await this.showLiquidGlassAlert({
            icon: '⚠️',
            badge: 'AVISO DE LICENCIA',
            title: 'Licencia No Válida',
            message: validity.message || 'Tu licencia de PsiOS no es válida o está pausada.',
            confirmText: 'Ingresar Nueva Clave'
          });
          this.handleFullReset();
        }
        return;
      }

      // 2. Verificar contraseña
      const isValid = await licenseService.verifySavedPassword(rawPassword);
      if (!isValid) {
        if (this.loginPasswordError) {
          this.loginPasswordError.textContent = 'Contraseña incorrecta. Por favor verifica tus credenciales.';
          this.loginPasswordError.classList.add('visible');
        }
        if (this.loginPasswordInput) {
          this.loginPasswordInput.focus();
          this.loginPasswordInput.select();
        }
        return;
      }

      // Contraseña correcta -> entrar inmediatamente a la aplicación y sincronizar datos de la clínica
      if (this.loginPasswordError) this.loginPasswordError.classList.remove('visible');
      if (this.clinic) {
        this.clinic.syncCloudData(false);
      }
      this.showWelcomeView(savedUser);
    } catch (err) {
      console.warn('Error verificando contraseña:', err);
      if (this.loginPasswordError) {
        this.loginPasswordError.textContent = 'Error al validar contraseña.';
        this.loginPasswordError.classList.add('visible');
      }
    } finally {
      if (this.btnSubmitLogin) {
        this.btnSubmitLogin.disabled = false;
        const textSpan = this.btnSubmitLogin.querySelector('.btn-text');
        if (textSpan) textSpan.textContent = 'Ingresar a PsiOS';
      }
    }
  }

  showRegistrationView(forceKeyStep = false) {
    const isLicensed = licenseService.isActivated();
    const savedUser = this.getSavedUser();

    // Si ya tiene usuario y licencia y no se forzó el reseteo, pedir solo contraseña
    if (savedUser && isLicensed && !forceKeyStep) {
      this.showLoginView(savedUser);
      return;
    }

    // Primera vez o cambio de usuario: mostrar paso 1 clave de producto
    if (this.regStepLogin) this.regStepLogin.style.display = 'none';
    if (this.regStepProfile) this.regStepProfile.style.display = 'none';
    if (this.regStepLicense) this.regStepLicense.style.display = 'flex';
    this.switchView('view-register');
    setTimeout(() => {
      if (this.regLicenseInput) this.regLicenseInput.focus();
    }, 420);
  }

  async handleVerifyLicenseStep() {
    const key = (this.regLicenseInput?.value || '').trim().toUpperCase();
    if (!key) {
      if (this.regLicenseError) {
        this.regLicenseError.textContent = 'Por favor ingresa tu clave de producto.';
        this.regLicenseError.classList.add('visible');
      }
      if (this.regLicenseInput) this.regLicenseInput.focus();
      return;
    }

    // 1. LLAVE MAESTRA / MASTER KEY: Acceso directo al Panel de Administración Cloudflare
    if (licenseService.isMasterKey(key)) {
      if (this.btnVerifyLicense) {
        this.btnVerifyLicense.disabled = true;
        const textSpan = this.btnVerifyLicense.querySelector('.btn-text');
        if (textSpan) textSpan.textContent = 'Accediendo a Panel Maestro...';
      }
      try {
        await licenseService.activate(key, 'Administrador Maestro');
        this.openAdminPanel(key);
        return;
      } catch (err) {
        if (this.regLicenseError) {
          this.regLicenseError.textContent = err.message || 'Error validando Master Key.';
          this.regLicenseError.classList.add('visible');
        }
      } finally {
        if (this.btnVerifyLicense) {
          this.btnVerifyLicense.disabled = false;
          const textSpan = this.btnVerifyLicense.querySelector('.btn-text');
          if (textSpan) textSpan.textContent = 'Verificar y Continuar';
        }
      }
      return;
    }

    // 2. Validación de formato de clave estándar
    if (!key.startsWith('PSIOS-') || key.length < 8) {
      if (this.regLicenseError) {
        this.regLicenseError.textContent = 'Formato de clave no válido. Debe comenzar con PSIOS- (ej: PSIOS-CLIN-XXXX-XXXX).';
        this.regLicenseError.classList.add('visible');
      }
      if (this.regLicenseInput) this.regLicenseInput.focus();
      return;
    }

    // 3. VALIDACIÓN ESTRICTA EN CLOUDFLARE KV:
    // SOLO SE PUEDEN ACTIVAR CLAVES GENERADAS POR EL MAESTRO
    if (this.btnVerifyLicense) {
      this.btnVerifyLicense.disabled = true;
      const textSpan = this.btnVerifyLicense.querySelector('.btn-text');
      if (textSpan) textSpan.textContent = 'Verificando en Cloudflare KV...';
    }

    try {
      const validated = await licenseService.validateKeyForActivation(key);
      this.pendingLicenseKey = key;
      this.pendingLicensePlan = validated.plan;
      this.pendingLinkedUser = validated.linkedUser || null;
      if (this.regLicenseError) this.regLicenseError.classList.remove('visible');

      // CASO A: CLAVE YA VINCULADA AL PROFESIONAL (SEGUNDO O POSTERIOR EQUIPO)
      // "si es la misma key en otro dispositivo solo te pida la key y automáticamente se cargue el nombre/datos de usuario"
      if (this.pendingLinkedUser) {
        if (this.btnVerifyLicense) {
          this.btnVerifyLicense.disabled = true;
          const textSpan = this.btnVerifyLicense.querySelector('.btn-text');
          if (textSpan) textSpan.textContent = `Cargando perfil de ${this.pendingLinkedUser}...`;
        }

        // 1. Activar directamente este equipo en Cloudflare KV con la clave y usuario vinculados
        const activated = await licenseService.activate(key, this.pendingLinkedUser);

        // 2. Reconstruir/cargar perfil del usuario
        const cleanNameParts = this.pendingLinkedUser.replace(/^(dr|dra|lic|est)\.?\s+/i, '').split(/\s+/);
        const firstName = cleanNameParts[0] || this.pendingLinkedUser;
        const gender = /^dra\.?/i.test(this.pendingLinkedUser) ? 'female' : 'male';
        const userData = validated.userProfile || activated?.userProfile || {
          title: 'Dr/Dra',
          displayTitle: gender === 'female' ? 'Dra.' : 'Dr.',
          rawName: cleanNameParts.join(' '),
          firstName,
          gender,
          doctorFullName: this.pendingLinkedUser,
          hasPassword: !!validated.hasPassword,
          registeredAt: Date.now()
        };

        // 3. Guardar datos de usuario localmente
        this.saveUser(userData);
        if (userData.pwdHash) {
          try {
            localStorage.setItem('psios_user_pwd_hash', userData.pwdHash);
          } catch {}
        }
        licenseService.saveCredentials(key, this.pendingLinkedUser);
        authService.saveLocalUser({
          uid: `user-${Date.now().toString(36)}`,
          email: `${firstName.toLowerCase().replace(/[^a-z0-9]/g, '')}@psios.local`,
          displayName: this.pendingLinkedUser,
          specialty: 'Psicología Clínica & Semiología',
          isCloudUser: false,
          lastLogin: new Date().toISOString()
        });

        // 4. Descargar y sincronizar automáticamente todas las historias clínicas del usuario desde Cloudflare KV
        if (this.clinic) {
          await this.clinic.syncCloudData(false, true);
        }

        // 5. Entrar directamente al espacio de trabajo del usuario
        this.showWelcomeView(userData);
        return;
      }

      // CASO B: PRIMER EQUIPO DONDE SE INGRESA LA CLAVE (Aún sin usuario asignado)
      // Transición a Paso 2 ('¿Quién eres?' + Contraseña de Privacidad)
      if (this.regStepLicense) this.regStepLicense.style.display = 'none';
      if (this.regStepLogin) this.regStepLogin.style.display = 'none';
      if (this.regStepProfile) this.regStepProfile.style.display = 'flex';
      if (this.nameInput) {
        this.nameInput.readOnly = false;
        this.nameInput.title = '';
        this.nameInput.value = '';
      }
      const subprompt = document.querySelector('#view-register .register-subprompt');
      if (subprompt) {
        subprompt.textContent = 'Configura tu nombre profesional y contraseña para continuar';
      }
      if (this.userPasswordInput) {
        this.userPasswordInput.placeholder = 'Crea una contraseña segura (mín. 4 caracteres)';
      }
      setTimeout(() => {
        if (this.nameInput) this.nameInput.focus();
      }, 220);
    } catch (err) {
      if (this.regLicenseError) {
        this.regLicenseError.textContent = err.message || 'Esta clave no existe o no ha sido generada por el Administrador Maestro.';
        this.regLicenseError.classList.add('visible');
      }
      if (this.regLicenseInput) this.regLicenseInput.focus();
    } finally {
      if (this.btnVerifyLicense) {
        this.btnVerifyLicense.disabled = false;
        const textSpan = this.btnVerifyLicense.querySelector('.btn-text');
        if (textSpan) textSpan.textContent = 'Verificar y Continuar';
      }
    }
  }

  // ==========================================
  // PANEL DE ADMINISTRACIÓN MAESTRO (Cloudflare KV)
  // ==========================================

  openAdminPanel(masterKey) {
    this.adminMasterKey = masterKey;
    const appContainer = document.getElementById('app');
    if (appContainer) appContainer.classList.add('admin-mode-active');
    document.body.classList.add('in-admin-view');
    const heroLeftEl = document.querySelector('.hero-left');
    if (heroLeftEl) heroLeftEl.scrollTop = 0;
    window.scrollTo(0, 0);
    this.switchView('view-admin');
    this.loadAdminKeys();
  }

  async loadAdminKeys() {
    if (!this.adminKeysTbody) return;
    this.adminKeysTbody.innerHTML = '<tr><td colspan="6" class="loading-td">Cargando licencias...</td></tr>';
    
    try {
      const res = await licenseService.adminGetKeys(this.adminMasterKey);
      const keys = Array.isArray(res) ? res : (res.keys || []);
      this.adminLoadedKeys = keys;
      this.renderAdminMetrics(this.adminLoadedKeys, res && res.isCloudConnected);
      this.renderAdminKeysTable(this.adminLoadedKeys);
    } catch (err) {
      console.warn('Error en loadAdminKeys:', err);
      const localKeys = licenseService.getLocalAdminKeys();
      this.adminLoadedKeys = localKeys;
      this.renderAdminMetrics(this.adminLoadedKeys, false);
      this.renderAdminKeysTable(this.adminLoadedKeys);
    }
  }

  renderAdminMetrics(keys, isCloudConnected = true) {
    const total = keys.length;
    const active = keys.filter(k => k.status === 'active' || k.linkedUser).length;
    const available = total - active;

    if (this.adminTotalKeys) this.adminTotalKeys.textContent = total;
    if (this.adminActiveKeys) this.adminActiveKeys.textContent = active;
    if (this.adminAvailableKeys) this.adminAvailableKeys.textContent = available;
    if (this.adminCfStatus) {
      this.adminCfStatus.textContent = 'Conectado';
      this.adminCfStatus.className = 'kpi-value status-online';
    }
  }

  renderAdminKeysTable(keys) {
    if (!this.adminKeysTbody) return;

    if (!keys || keys.length === 0) {
      this.adminKeysTbody.innerHTML = '<tr><td colspan="7" class="empty-td">No hay claves registradas en Cloudflare. Genera una nueva arriba.</td></tr>';
      return;
    }

    this.adminKeysTbody.innerHTML = keys.map(k => {
      const isLinked = !!(k.linkedUser || k.doctorName);
      const userDisplay = isLinked 
        ? `👤 <strong>${k.linkedUser || k.doctorName}</strong>` 
        : '<span class="text-muted">— Disponible (Sin vincular) —</span>';
      
      const isPaused = k.status === 'paused';
      const isExpired = k.expiresAt && new Date(k.expiresAt) < new Date();

      let statusBadge = '';
      if (isPaused) {
        statusBadge = '<span class="table-badge badge-paused">⏸️ Pausada</span>';
      } else if (isExpired) {
        statusBadge = '<span class="table-badge badge-expired">⛔ Expirada</span>';
      } else if (isLinked) {
        statusBadge = '<span class="table-badge badge-active">✓ Vinculada</span>';
      } else {
        statusBadge = '<span class="table-badge badge-available">Disponible</span>';
      }

      // Vigencia / Vencimiento
      let vigenciaHtml = '';
      if (k.expiresAt) {
        const diffMs = new Date(k.expiresAt) - new Date();
        const diffDays = Math.ceil(diffMs / 86400000);
        const expDateFormatted = new Date(k.expiresAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
        if (diffDays <= 0) {
          vigenciaHtml = `<span class="date-tag tag-expired" title="Venció el ${expDateFormatted}">⛔ Venció (${expDateFormatted})</span>`;
        } else {
          vigenciaHtml = `<span class="date-tag tag-valid" title="Vence el ${expDateFormatted}">⏱️ ${diffDays}d rest. (${expDateFormatted})</span>`;
        }
      } else {
        vigenciaHtml = '<span class="date-tag tag-perpetual">♾️ Perpetua</span>';
      }

      // Equipos autorizados
      const devCount = Array.isArray(k.devices) ? k.devices.length : (k.deviceId ? 1 : 0);
      const maxDevs = typeof k.maxDevices === 'number' ? k.maxDevices : 1;
      const equiposHtml = `<span class="devices-tag" title="${devCount} equipos autorizados de ${maxDevs} permitidos">💻 ${devCount} / ${maxDevs} PC(s)</span>`;

      const planName = k.plan || 'PsiOS Profesional';

      return `
        <tr data-key="${k.key}">
          <td><code class="table-key-code">${k.key}</code></td>
          <td>${statusBadge}</td>
          <td>${userDisplay}</td>
          <td>${vigenciaHtml}</td>
          <td>${equiposHtml}</td>
          <td><span class="plan-tag">${planName}</span></td>
          <td>
            <div class="table-action-btns">
              <button type="button" class="btn-table-action btn-table-copy" data-action="copy" data-key="${k.key}" title="Copiar clave">
                📋
              </button>
              <button type="button" class="btn-table-action btn-table-config" data-action="config" data-key="${k.key}" title="Configurar vigencia, pausa y equipos">
                ⚙️ Configurar
              </button>
              ${isLinked ? `
                <button type="button" class="btn-table-action btn-table-unlink" data-action="unlink" data-key="${k.key}" title="Desvincular usuario (liberar clave)">
                  🔓 Desvincular
                </button>
              ` : ''}
              <button type="button" class="btn-table-action btn-table-delete" data-action="delete" data-key="${k.key}" title="Eliminar clave permanentemente">
                🗑️
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  filterAdminKeys(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) {
      this.renderAdminKeysTable(this.adminLoadedKeys);
      return;
    }
    const filtered = this.adminLoadedKeys.filter(k => 
      (k.key && k.key.toLowerCase().includes(q)) ||
      (k.linkedUser && k.linkedUser.toLowerCase().includes(q)) ||
      (k.doctorName && k.doctorName.toLowerCase().includes(q)) ||
      (k.plan && k.plan.toLowerCase().includes(q))
    );
    this.renderAdminKeysTable(filtered);
  }

  async handleAdminGenerateKey() {
    if (this.btnAdminGenerateKey) {
      this.btnAdminGenerateKey.disabled = true;
      const span = this.btnAdminGenerateKey.querySelector('.btn-text');
      if (span) span.textContent = 'Generando en Cloudflare...';
    }

    try {
      const plan = this.adminKeyPlanSelect ? this.adminKeyPlanSelect.value : 'PRO';
      const note = this.adminKeyCustomNote ? this.adminKeyCustomNote.value.trim() : '';
      const durType = this.adminKeyDurationSelect ? this.adminKeyDurationSelect.value : '365';
      const maxDevices = this.adminKeyMaxDevices ? (parseInt(this.adminKeyMaxDevices.value, 10) || 1) : 1;

      let durationDays = null;
      let expiresAt = null;

      if (durType === 'perpetual') {
        expiresAt = null;
      } else if (durType === 'custom') {
        const customDateVal = this.adminKeyCustomDate ? this.adminKeyCustomDate.value : '';
        if (customDateVal) {
          expiresAt = new Date(customDateVal + 'T23:59:59Z').toISOString();
        } else {
          durationDays = 365;
        }
      } else {
        durationDays = parseInt(durType, 10) || 365;
      }

      const res = await licenseService.adminGenerateKey(this.adminMasterKey, {
        plan: plan === 'INSTITUTIONAL' ? 'PsiOS Institucional / Hospital' : (plan === 'ACADEMIC' ? 'PsiOS Académico / Estudiantes' : 'PsiOS Profesional Clínico'),
        tier: plan.toLowerCase(),
        durationDays,
        expiresAt,
        maxDevices,
        note
      });

      if (res && res.key) {
        if (this.adminGenBox) this.adminGenBox.style.display = 'block';
        if (this.adminGenOutput) this.adminGenOutput.textContent = res.key;
        if (this.adminKeyCustomNote) this.adminKeyCustomNote.value = '';
        await this.loadAdminKeys();
      }
    } catch (err) {
      alert(`Error al generar clave: ${err.message || 'No se pudo crear en Cloudflare'}`);
    } finally {
      if (this.btnAdminGenerateKey) {
        this.btnAdminGenerateKey.disabled = false;
        const span = this.btnAdminGenerateKey.querySelector('.btn-text');
        if (span) span.textContent = 'Generar Nueva Clave';
      }
    }
  }

  // ==========================================
  // MODAL DE CONFIGURACIÓN DE CLAVE (Vigencia, Pausa, Equipos)
  // ==========================================

  openAdminKeyConfigModal(key) {
    if (!this.modalAdminKeyConfig) {
      this.modalAdminKeyConfig = document.getElementById('modal-admin-key-config');
    }
    const cleanKey = (key || '').trim().toUpperCase();
    const record = this.adminLoadedKeys.find(k => (k.key || '').trim().toUpperCase() === cleanKey);
    if (!record) {
      console.warn('Registro no encontrado para la clave:', key);
      return;
    }
    if (!this.modalAdminKeyConfig) {
      console.error('Elemento #modal-admin-key-config no existe en el DOM.');
      return;
    }

    this.currentConfiguringKey = record;
    this.pendingConfigUpdates = {
      expiresAt: record.expiresAt || null,
      status: record.status || (record.linkedUser ? 'active' : 'available'),
      maxDevices: typeof record.maxDevices === 'number' ? record.maxDevices : 1,
      resetDevices: false
    };

    if (this.adminModalKeyTitle) this.adminModalKeyTitle.textContent = record.key;
    if (this.adminModalKeyTag) this.adminModalKeyTag.textContent = record.plan || 'PsiOS Profesional Clínico';
    if (this.adminModalUserVal) {
      this.adminModalUserVal.textContent = record.linkedUser || '— Sin vincular (Disponible) —';
    }

    try {
      this.updateModalConfigView();
    } catch (e) {
      console.warn('Error al actualizar vista del modal:', e);
    }

    this.modalAdminKeyConfig.style.display = 'flex';
    this.modalAdminKeyConfig.classList.add('active', 'visible');
    this.modalAdminKeyConfig.setAttribute('aria-hidden', 'false');
  }

  updateModalConfigView() {
    const record = this.currentConfiguringKey;
    const updates = this.pendingConfigUpdates;
    if (!record || !updates) return;

    const currentStatus = updates.status || record.status || 'available';
    const isPaused = currentStatus === 'paused';
    const isExpired = updates.expiresAt && new Date(updates.expiresAt) < new Date();

    // Badge de estado
    if (this.adminModalStatusBadge) {
      if (isPaused) {
        this.adminModalStatusBadge.className = 'table-badge badge-paused';
        this.adminModalStatusBadge.textContent = '⏸️ Pausada';
      } else if (isExpired) {
        this.adminModalStatusBadge.className = 'table-badge badge-expired';
        this.adminModalStatusBadge.textContent = '⛔ Expirada / Pausada';
      } else if (record.linkedUser) {
        this.adminModalStatusBadge.className = 'table-badge badge-active';
        this.adminModalStatusBadge.textContent = '✓ Activa';
      } else {
        this.adminModalStatusBadge.className = 'table-badge badge-available';
        this.adminModalStatusBadge.textContent = 'Disponible';
      }
    }

    // Botón de Pausar / Reactivar
    if (this.btnAdminModalTogglePause) {
      this.btnAdminModalTogglePause.classList.toggle('is-paused', isPaused);
      if (this.adminModalToggleIcon) {
        this.adminModalToggleIcon.textContent = isPaused ? '▶️' : '⏸️';
      }
      if (this.adminModalToggleText) {
        this.adminModalToggleText.textContent = isPaused ? 'Reactivar Licencia' : 'Pausar Licencia';
      }
      if (this.adminModalPauseHint) {
        this.adminModalPauseHint.textContent = isPaused 
          ? 'La licencia está pausada: el usuario no podrá acceder hasta reactivarla o agregar tiempo.' 
          : 'La clave está operativa para el usuario.';
      }
    }

    // Expiry y countdown
    if (updates.expiresAt) {
      const expDate = new Date(updates.expiresAt);
      const diffDays = Math.ceil((expDate - new Date()) / 86400000);
      const formatted = expDate.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

      if (this.adminModalExpiryText) this.adminModalExpiryText.textContent = formatted;
      if (this.adminModalCountdownPill) {
        if (diffDays <= 0) {
          this.adminModalCountdownPill.className = 'expiry-countdown-pill pill-expired';
          this.adminModalCountdownPill.textContent = `Venció hace ${Math.abs(diffDays)} días`;
        } else {
          this.adminModalCountdownPill.className = 'expiry-countdown-pill';
          this.adminModalCountdownPill.textContent = `Quedan ${diffDays} días`;
        }
      }
      if (this.adminModalCustomDate) {
        try {
          this.adminModalCustomDate.value = new Date(updates.expiresAt).toISOString().substring(0, 10);
        } catch {}
      }
    } else {
      if (this.adminModalExpiryText) this.adminModalExpiryText.textContent = '♾️ Perpetua (Sin fecha de vencimiento)';
      if (this.adminModalCountdownPill) {
        this.adminModalCountdownPill.className = 'expiry-countdown-pill pill-perpetual';
        this.adminModalCountdownPill.textContent = 'Acceso Permanente';
      }
      if (this.adminModalCustomDate) {
        this.adminModalCustomDate.value = '';
      }
    }

    // Max Devices
    if (this.adminModalMaxDevices) {
      this.adminModalMaxDevices.value = updates.maxDevices || 1;
    }

    // Lista y conteo de equipos
    const devList = updates.resetDevices ? [] : (Array.isArray(record.devices) ? record.devices : (record.deviceId ? [record.deviceId] : []));
    if (this.adminModalDevicesCount) {
      this.adminModalDevicesCount.textContent = `${devList.length} de ${updates.maxDevices || 1} equipo(s) autorizados`;
    }

    if (this.adminModalDevicesList) {
      if (devList.length === 0) {
        this.adminModalDevicesList.innerHTML = '<li class="registered-device-item"><span class="text-muted">Ningún equipo registrado actualmente (cupos libres).</span></li>';
      } else {
        this.adminModalDevicesList.innerHTML = devList.map(dev => {
          const isThisMachine = dev === licenseService.deviceId;
          return `
            <li class="registered-device-item ${isThisMachine ? 'current-device' : ''}">
              <span>💻</span>
              <span>${dev}</span>
              ${isThisMachine ? '<small style="margin-left:auto; font-weight:800;">(Esta máquina)</small>' : ''}
            </li>
          `;
        }).join('');
      }
    }
  }

  closeAdminKeyConfigModal() {
    if (!this.modalAdminKeyConfig) {
      this.modalAdminKeyConfig = document.getElementById('modal-admin-key-config');
    }
    if (this.modalAdminKeyConfig) {
      this.modalAdminKeyConfig.style.display = 'none';
      this.modalAdminKeyConfig.classList.remove('active', 'visible');
      this.modalAdminKeyConfig.setAttribute('aria-hidden', 'true');
    }
    this.currentConfiguringKey = null;
    this.pendingConfigUpdates = {};
  }

  async handleSaveAdminKeyConfig() {
    if (!this.currentConfiguringKey || !this.pendingConfigUpdates) return;
    const key = this.currentConfiguringKey.key;

    if (this.btnSaveAdminKeyConfig) {
      this.btnSaveAdminKeyConfig.disabled = true;
      this.btnSaveAdminKeyConfig.textContent = 'Guardando en Cloudflare...';
    }

    try {
      await licenseService.adminUpdateKeyConfig(this.adminMasterKey, key, this.pendingConfigUpdates);
      this.closeAdminKeyConfigModal();
      await this.loadAdminKeys();
    } catch (err) {
      alert(`Error al guardar configuración: ${err.message || 'Fallo de Cloudflare KV'}`);
    } finally {
      if (this.btnSaveAdminKeyConfig) {
        this.btnSaveAdminKeyConfig.disabled = false;
        this.btnSaveAdminKeyConfig.innerHTML = '<span>💾 Guardar Cambios en Cloudflare</span>';
      }
    }
  }

  async handleAdminUnlinkKey(key) {
    if (!confirm(`¿Estás seguro de desvincular al usuario de la clave ${key}? La clave volverá a estar disponible para vincular a otro usuario.`)) {
      return;
    }
    try {
      await licenseService.adminUnlinkKey(this.adminMasterKey, key);
      await this.loadAdminKeys();
    } catch (err) {
      alert(`Error al desvincular clave: ${err.message || 'Fallo de Cloudflare'}`);
    }
  }

  async handleAdminDeleteKey(key) {
    if (!confirm(`¿Eliminar definitivamente la clave ${key} de Cloudflare KV? Esta acción no se puede deshacer.`)) {
      return;
    }
    try {
      await licenseService.adminDeleteKey(this.adminMasterKey, key);
      await this.loadAdminKeys();
    } catch (err) {
      alert(`Error al eliminar clave: ${err.message || 'Fallo de Cloudflare'}`);
    }
  }

  handleAdminLogout() {
    // Cerrar sesión del maestro por completo y revocar su acceso administrativo
    this.adminMasterKey = null;
    this.adminLoadedKeys = [];
    licenseService.deactivate();
    licenseService.clearSavedCredentials();
    authService.logout();

    const appContainer = document.getElementById('app');
    if (appContainer) appContainer.classList.remove('admin-mode-active');
    document.body.classList.remove('in-admin-view');

    if (this.regLicenseInput) this.regLicenseInput.value = '';
    if (this.loginPasswordInput) this.loginPasswordInput.value = '';
    this.pendingLicenseKey = null;

    if (this.welcomeTopUserPill) {
      this.welcomeTopUserPill.setAttribute('aria-hidden', 'true');
      this.welcomeTopUserPill.style.display = 'none';
    }

    // Regresar a la pantalla de 'Hola' y requerir nueva clave para ingresar
    this.switchView('view-splash');
  }

  showLiquidGlassAlert({
    icon = '🔑',
    badge = 'ESTADO DE LICENCIA',
    title = 'Clave de Licencia No Encontrada',
    message = '',
    confirmText = 'Ingresar Nueva Clave',
    cancelText = null,
    badgeColor = 'danger'
  } = {}) {
    return new Promise((resolve) => {
      const backdrop = document.getElementById('modal-liquid-alert-backdrop');
      if (!backdrop) {
        alert(message || title);
        resolve(true);
        return;
      }

      const iconEl = document.getElementById('liquid-alert-icon');
      const badgeEl = document.getElementById('liquid-alert-badge');
      const titleEl = document.getElementById('liquid-alert-title');
      const msgEl = document.getElementById('liquid-alert-message');
      const btnConfirm = document.getElementById('btn-liquid-alert-confirm');
      const btnCancel = document.getElementById('btn-liquid-alert-cancel');
      const btnText = document.getElementById('liquid-alert-btn-text');
      const btnClose = document.getElementById('btn-close-liquid-alert');
      const iconBox = document.getElementById('liquid-alert-icon-box');

      if (iconEl) iconEl.textContent = icon;
      if (badgeEl) badgeEl.textContent = badge;
      if (titleEl) titleEl.textContent = title;
      if (msgEl) msgEl.textContent = message;
      if (btnText) btnText.textContent = confirmText;

      if (badgeColor === 'warning') {
        if (badgeEl) {
          badgeEl.style.background = 'rgba(245, 158, 11, 0.12)';
          badgeEl.style.color = '#92400e';
          badgeEl.style.borderColor = 'rgba(245, 158, 11, 0.25)';
        }
        if (iconBox) {
          iconBox.style.background = 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(234, 179, 8, 0.2))';
          iconBox.style.borderColor = 'rgba(245, 158, 11, 0.3)';
        }
      } else if (badgeColor === 'info') {
        if (badgeEl) {
          badgeEl.style.background = 'rgba(59, 130, 246, 0.12)';
          badgeEl.style.color = '#1d4ed8';
          badgeEl.style.borderColor = 'rgba(59, 130, 246, 0.25)';
        }
        if (iconBox) {
          iconBox.style.background = 'linear-gradient(135deg, rgba(59, 130, 246, 0.15), rgba(99, 102, 241, 0.2))';
          iconBox.style.borderColor = 'rgba(59, 130, 246, 0.3)';
        }
      } else {
        if (badgeEl) {
          badgeEl.style.background = 'rgba(239, 68, 68, 0.12)';
          badgeEl.style.color = '#b91c1c';
          badgeEl.style.borderColor = 'rgba(239, 68, 68, 0.25)';
        }
        if (iconBox) {
          iconBox.style.background = 'linear-gradient(135deg, rgba(239, 68, 68, 0.12), rgba(245, 158, 11, 0.16))';
          iconBox.style.borderColor = 'rgba(239, 68, 68, 0.25)';
        }
      }

      if (btnCancel) {
        if (cancelText) {
          btnCancel.textContent = cancelText;
          btnCancel.style.display = 'inline-flex';
        } else {
          btnCancel.style.display = 'none';
        }
      }

      const closeDialog = (result) => {
        backdrop.classList.remove('active', 'visible');
        backdrop.setAttribute('aria-hidden', 'true');
        setTimeout(() => {
          backdrop.style.display = 'none';
        }, 250);
        resolve(result);
      };

      const onConfirmClick = () => {
        cleanup();
        closeDialog(true);
      };
      const onCancelClick = () => {
        cleanup();
        closeDialog(false);
      };
      const onCloseClick = () => {
        cleanup();
        closeDialog(false);
      };
      const onKeyDown = (e) => {
        if (e.key === 'Escape' || e.key === 'Enter') {
          e.preventDefault();
          cleanup();
          closeDialog(e.key === 'Enter');
        }
      };

      const cleanup = () => {
        if (btnConfirm) btnConfirm.removeEventListener('click', onConfirmClick);
        if (btnCancel) btnCancel.removeEventListener('click', onCancelClick);
        if (btnClose) btnClose.removeEventListener('click', onCloseClick);
        window.removeEventListener('keydown', onKeyDown);
      };

      if (btnConfirm) btnConfirm.addEventListener('click', onConfirmClick, { once: true });
      if (btnCancel) btnCancel.addEventListener('click', onCancelClick, { once: true });
      if (btnClose) btnClose.addEventListener('click', onCloseClick, { once: true });
      window.addEventListener('keydown', onKeyDown);

      backdrop.style.display = 'flex';
      void backdrop.offsetWidth;
      backdrop.classList.add('active', 'visible');
      backdrop.setAttribute('aria-hidden', 'false');
    });
  }

  handleLogout() {
    // Cerrar sesión activa (bloquear estación)
    authService.logout();

    // Reset password input
    if (this.loginPasswordInput) this.loginPasswordInput.value = '';
    if (this.loginPasswordError) this.loginPasswordError.classList.remove('visible');

    // Ocultar cápsula de usuario superior
    if (this.welcomeTopUserPill) {
      this.welcomeTopUserPill.setAttribute('aria-hidden', 'true');
      this.welcomeTopUserPill.style.display = 'none';
    }

    // Volver a la pantalla 'Hola'
    this.switchView('view-splash');
  }

  handleFullReset() {
    // Reseteo completo para cambiar de usuario o ingresar otra clave
    try {
      localStorage.removeItem('psios_user_profile');
      localStorage.removeItem('psios_clinical_user_v1');
      localStorage.removeItem('psios_user_pwd_hash');
    } catch {}

    licenseService.deactivate();
    licenseService.clearSavedCredentials();
    authService.logout();

    if (this.regLicenseInput) this.regLicenseInput.value = '';
    if (this.nameInput) {
      this.nameInput.value = '';
      this.nameInput.readOnly = false;
      this.nameInput.title = '';
    }
    if (this.userPasswordInput) this.userPasswordInput.value = '';
    if (this.loginPasswordInput) this.loginPasswordInput.value = '';
    this.pendingLicenseKey = null;
    this.pendingLinkedUser = null;

    if (this.welcomeTopUserPill) {
      this.welcomeTopUserPill.setAttribute('aria-hidden', 'true');
      this.welcomeTopUserPill.style.display = 'none';
    }

    this.showRegistrationView(true);
  }

  /**
   * Monitor en segundo plano (Heartbeat):
   * Verifica periódicamente con Cloudflare KV si el Administrador Maestro pausó la licencia,
   * restableció los equipos autorizados o revirtió el acceso del usuario, cerrando la sesión
   * de inmediato en caso de revocación.
   */
  startLicenseHeartbeatWatcher() {
    if (this._heartbeatInterval) return;

    const checkLiveStatus = async () => {
      // Solo monitorear si hay una licencia activa de usuario (no sesión administrativa del Administrador Maestro)
      if (!licenseService.isActivated() || licenseService.isAdminSession()) return;

      // Solo si el usuario está en una pantalla activa (welcome, biblioteca, clínica, etc.)
      if (this.currentViewId === 'view-splash' || this.currentViewId === 'view-register') return;

      // No saturar con peticiones si la ventana o pestaña está en segundo plano
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;

      try {
        const validity = await licenseService.validateLiveLicenseStatus();
        if (!validity.valid) {
          console.warn('[Heartbeat] Estado de licencia inválido detectado:', validity);

          // Cerrar cualquier modal que esté abierto para evitar pantallas superpuestas
          document.querySelectorAll('.modal, .modal-backdrop, .modal-overlay').forEach(m => {
            m.classList.remove('active', 'visible');
            if (m.style) m.style.display = 'none';
            m.setAttribute('aria-hidden', 'true');
          });

          if (validity.reason === 'device_removed') {
            await this.showLiquidGlassAlert({
              icon: '💻',
              badge: 'EQUIPOS REINICIADOS',
              title: 'Computadora Desvinculada',
              message: validity.message || 'Esta computadora ha sido desvinculada por el Administrador Maestro (se restablecieron los equipos autorizados). Tu sesión se ha cerrado para liberar el cupo del equipo.',
              confirmText: 'Aceptar',
              badgeColor: 'warning'
            });
            this.handleFullReset();
          } else if (validity.reason === 'paused') {
            await this.showLiquidGlassAlert({
              icon: '⏸️',
              badge: 'LICENCIA PAUSADA',
              title: 'Licencia Pausada',
              message: validity.message || 'Tu licencia de PsiOS ha sido pausada temporalmente por el Administrador Maestro en el Panel de Control.',
              confirmText: 'Aceptar',
              badgeColor: 'warning'
            });
            this.handleLogout();
          } else if (validity.reason === 'expired') {
            await this.showLiquidGlassAlert({
              icon: '⏳',
              badge: 'LICENCIA EXPIRADA',
              title: 'Licencia Expirada',
              message: validity.message || 'Tu licencia de PsiOS ha expirado. Solicita al Administrador Maestro renovar la vigencia.',
              confirmText: 'Aceptar',
              badgeColor: 'warning'
            });
            this.handleLogout();
          } else if (validity.reason === 'revoked') {
            await this.showLiquidGlassAlert({
              icon: '🔑',
              badge: 'LICENCIA NO ENCONTRADA',
              title: 'Clave de Licencia Eliminada',
              message: validity.message || 'Esta clave de licencia ya no existe en el sistema o fue eliminada por el Administrador Maestro. Ingresa una nueva clave de producto para continuar.',
              confirmText: 'Ingresar Nueva Clave',
              badgeColor: 'danger'
            });
            this.handleFullReset();
          }
        }
      } catch (err) {
        console.warn('[Heartbeat] Error en verificación de licencia:', err);
      }
    };

    // Chequeo periódico cada 30 segundos
    this._heartbeatInterval = setInterval(checkLiveStatus, 30000);

    // Chequeo inmediato al reenfocar la ventana o recuperar la conexión a internet
    window.addEventListener('focus', () => { checkLiveStatus(); });
    window.addEventListener('online', () => { checkLiveStatus(); });
  }

  showWelcomeView(user) {
    let primarySalutation = "Comencemos";
    let avatarEmoji = "🧠";

    if (user.gender === 'male') {
      primarySalutation = "Bienvenido";
      avatarEmoji = "👨‍⚕️";
    } else if (user.gender === 'female') {
      primarySalutation = "Bienvenida";
      avatarEmoji = "👩‍⚕️";
    }

    if (this.welcomeHeroText) {
      this.welcomeHeroText.textContent = primarySalutation;
    }

    if (this.welcomeSecondaryPrompt) {
      this.welcomeSecondaryPrompt.textContent = `¿Cómo comenzamos hoy, ${user.firstName}?`;
    }

    const displayTitle = this.resolveTitle(user.displayTitle || user.title, user.gender);

    if (this.welcomeFullname) {
      this.welcomeFullname.textContent = `${displayTitle} ${user.rawName}`.trim();
    }

    if (this.welcomeAvatar) {
      this.welcomeAvatar.textContent = avatarEmoji;
    }

    if (this.footerStatus) {
      this.footerStatus.textContent = `Sesión Iniciada • ${displayTitle} ${user.firstName}`.trim();
    }

    // Ensure user session pill in top right is visible and updated
    if (this.welcomeTopUserPill) {
      this.welcomeTopUserPill.setAttribute('aria-hidden', 'false');
      this.welcomeTopUserPill.style.display = 'inline-flex';
    }

    // Update clinic header doctor name
    const clinicDocName = document.getElementById('clinic-header-doc-name');
    if (clinicDocName) clinicDocName.textContent = `${displayTitle} ${user.rawName}`.trim();
    const clinicDocAvatar = document.getElementById('clinic-header-doc-avatar');
    if (clinicDocAvatar) clinicDocAvatar.textContent = avatarEmoji;

    this.switchView('view-welcome');
  }

  switchView(targetViewId) {
    if (this.currentViewId === targetViewId) return;

    const currentEl = document.getElementById(this.currentViewId);
    const targetEl = document.getElementById(targetViewId);
    if (!targetEl) return;

    // Pause kinetic typography when not on splash screen
    if (this.kinetic) {
      if (targetViewId === 'view-splash') {
        this.kinetic.resumeCycle();
      } else {
        this.kinetic.pauseCycle();
      }
    }

    // Exit transition with blur & fade-out
    if (currentEl) {
      currentEl.classList.remove('active');
      currentEl.classList.add('view-exit');
    }

    // Enter transition with blur & fade-in after exit delay
    setTimeout(() => {
      // Hide and reset all view panels except target to prevent any leaked layout heights
      const allViewPanels = document.querySelectorAll('.views-wrapper .view-panel');
      allViewPanels.forEach(panel => {
        if (panel !== targetEl) {
          panel.classList.remove('active', 'view-exit', 'view-enter');
          panel.style.display = 'none';
        }
      });

      targetEl.style.display = 'flex';
      targetEl.classList.add('view-enter');

      // Toggle layout mode classes on #app container
      const appContainer = document.getElementById('app');
      if (appContainer) {
        if (targetViewId === 'view-welcome') {
          appContainer.classList.add('welcome-mode-active');
          appContainer.classList.remove('workspace-mode-active');
          appContainer.classList.remove('admin-mode-active');
          document.body.classList.remove('in-admin-view');
        } else if (targetViewId === 'view-admin') {
          appContainer.classList.add('workspace-mode-active');
          appContainer.classList.add('admin-mode-active');
          appContainer.classList.remove('welcome-mode-active');
          document.body.classList.add('in-admin-view');
          const heroLeftEl = document.querySelector('.hero-left');
          if (heroLeftEl) heroLeftEl.scrollTop = 0;
          window.scrollTo(0, 0);
        } else if (targetViewId === 'view-library' || targetViewId === 'view-clinic') {
          appContainer.classList.add('workspace-mode-active');
          appContainer.classList.remove('welcome-mode-active');
          appContainer.classList.remove('admin-mode-active');
          document.body.classList.remove('in-admin-view');
        } else {
          appContainer.classList.remove('welcome-mode-active');
          appContainer.classList.remove('workspace-mode-active');
          appContainer.classList.remove('admin-mode-active');
          document.body.classList.remove('in-admin-view');
        }
      }

      // Notify Three.js viewer to adjust framing
      window.dispatchEvent(new Event('resize'));

      // Intelligent GPU throttle: resume Three.js only when 3D model is visible
      if (targetViewId === 'view-splash' || targetViewId === 'view-welcome' || targetViewId === 'view-register') {
        window.psios3D?.resume();
      } else {
        window.psios3D?.pause();
      }

      // Trigger module lifecycle callbacks
      if (targetViewId === 'view-library' && this.library) {
        this.library.onActivated();
      } else if (targetViewId === 'view-clinic' && this.clinic) {
        this.clinic.onActivated();
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          targetEl.classList.remove('view-enter');
          targetEl.classList.add('active');
          this.currentViewId = targetViewId;
        });
      });
    }, 360);
  }
}

/* ==========================================================================
   9. APPLICATION BOOTSTRAP
   ========================================================================== */
window.addEventListener('DOMContentLoaded', () => {
  // Cierre de sesión y purga global para Beta 0.0.3 en app y web
  const APP_VERSION = '1.0.3';
  try {
    const previousVersion = localStorage.getItem('psios_app_version');
    if (previousVersion !== APP_VERSION) {
      localStorage.removeItem('psios_user_profile');
      localStorage.removeItem('psios_clinical_user_v1');
      localStorage.removeItem('psios_user_pwd_hash');
      localStorage.removeItem('psios_license_v2');
      localStorage.removeItem('psios_license_v1');
      localStorage.removeItem('psios_saved_credentials_v2');
      localStorage.removeItem('psios_saved_credentials');
      sessionStorage.clear();
      localStorage.setItem('psios_app_version', APP_VERSION);
    }
  } catch (e) {
    console.warn('Error al verificar versión de aplicación:', e);
  }

  const kinetic = new KineticTypographyController();
  window.psios3D = new ThreeDViewer();
  window.psiosModal = new LiquidGlassModalController();
  const library = new LibraryController();
  const clinic = new ClinicController();
  window.psiosLibrary = library;
  window.psiosClinic = clinic;
  window.LIBRARY_CATALOG = LIBRARY_CATALOG;
  window.psiosLicense = new LicenseModalController();
  window.psiosCloudAuth = new CloudAuthModalController(clinic);
  window.psiosApp = new AppNavigationController(kinetic, library, clinic);
});
