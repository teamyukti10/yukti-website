document.addEventListener('DOMContentLoaded', () => {
    // Trigger Hero Staggered Line Reveal
    requestAnimationFrame(() => {
        document.body.classList.add('is-loaded');
    });

    const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

    
    const cursor = document.getElementById('custom-cursor');
    const cursorPill = document.getElementById('cursor-pill');

    if (!isTouchDevice && cursor && cursorPill) {
        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let cursorX = mouseX;
        let cursorY = mouseY;

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        }, { passive: true });

        function animateCursor() {
            cursorX += (mouseX - cursorX) * 0.22;
            cursorY += (mouseY - cursorY) * 0.22;
            cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        document.querySelectorAll('[data-cursor]').forEach((el) => {
            el.addEventListener('mouseenter', () => {
                const label = el.getAttribute('data-cursor');
                if (label) {
                    cursorPill.textContent = label;
                    document.body.classList.add('cursor-expanded');
                }
            });
            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('cursor-expanded');
            });
        });

        // Magnetic pull effect on Hero CTA
        const heroCta = document.getElementById('hero-cta');
        if (heroCta) {
            heroCta.addEventListener('mousemove', (e) => {
                const rect = heroCta.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                heroCta.style.transform = `translate3d(${x * 0.22}px, ${y * 0.28}px, 0)`;
            });
            heroCta.addEventListener('mouseleave', () => {
                heroCta.style.transform = 'translate3d(0, 0, 0)';
            });
        }
    }


    const wrapper = document.getElementById('hero-canvas-wrapper');
    const coordsDisplay = document.getElementById('telemetry-coords');

    if (wrapper && typeof THREE !== 'undefined') {
        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            36,
            Math.max(wrapper.clientWidth, 1) / Math.max(wrapper.clientHeight, 1),
            0.1,
            100
        );
        camera.position.set(0, 0.1, 8.2);

        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(wrapper.clientWidth, wrapper.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.25;
        renderer.outputEncoding = THREE.sRGBEncoding;
        wrapper.appendChild(renderer.domElement);

        // Procedural High-Contrast Studio HDRI-Style Environment Map
        function createStudioEnvMap() {
            const envCanvas = document.createElement('canvas');
            envCanvas.width = 1024;
            envCanvas.height = 512;
            const ctx = envCanvas.getContext('2d');

            const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
            bgGrad.addColorStop(0.0, '#FFFFFF');
            bgGrad.addColorStop(0.32, '#E9ECEF');
            bgGrad.addColorStop(0.50, '#141518');
            bgGrad.addColorStop(0.54, '#2E3138');
            bgGrad.addColorStop(0.75, '#D8DCE2');
            bgGrad.addColorStop(1.0, '#F7F7F4');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, 1024, 512);

            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(110, 45, 240, 95);
            ctx.fillRect(620, 35, 290, 110);

            const prism1 = ctx.createLinearGradient(110, 140, 350, 140);
            prism1.addColorStop(0, 'rgba(130, 195, 255, 0.65)');
            prism1.addColorStop(0.5, 'rgba(255, 255, 255, 0.9)');
            prism1.addColorStop(1, 'rgba(255, 190, 150, 0.65)');
            ctx.fillStyle = prism1;
            ctx.fillRect(110, 140, 240, 10);

            ctx.fillStyle = '#090A0C';
            ctx.fillRect(430, 0, 75, 512);
            ctx.fillRect(940, 0, 65, 512);

            const texture = new THREE.CanvasTexture(envCanvas);
            texture.mapping = THREE.EquirectangularReflectionMapping;
            texture.encoding = THREE.sRGBEncoding;

            const pmrem = new THREE.PMREMGenerator(renderer);
            pmrem.compileEquirectangularShader();
            const envRT = pmrem.fromEquirectangular(texture);
            texture.dispose();
            pmrem.dispose();
            return envRT.texture;
        }

        scene.environment = createStudioEnvMap();

        // Sculptural Twisted Continuous Flow Torus Knot Geometry
        const sculptureGroup = new THREE.Group();
        scene.add(sculptureGroup);

        const tubularSegments = window.innerWidth < 768 ? 200 : 320;
        const radialSegments = window.innerWidth < 768 ? 44 : 64;
        const geometry = new THREE.TorusKnotGeometry(1.52, 0.52, tubularSegments, radialSegments, 2, 3);
        const posAttr = geometry.attributes.position;
        const v = new THREE.Vector3();
        for (let i = 0; i < posAttr.count; i++) {
            v.fromBufferAttribute(posAttr, i);
            const wave = 1.0 + 0.06 * Math.sin(v.x * 2.4 + v.y * 1.8);
            v.multiplyScalar(wave);
            posAttr.setXYZ(i, v.x, v.y, v.z);
        }
        geometry.computeVertexNormals();

        const chromeMaterial = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color('#F4F5F7'),
            metalness: 1.0,
            roughness: 0.045,
            envMapIntensity: 1.45,
            clearcoat: 1.0,
            clearcoatRoughness: 0.03,
            iridescence: 0.32,
            iridescenceIOR: 1.45,
            iridescenceThicknessRange: [180, 420],
            reflectivity: 1.0
        });

        const torusMesh = new THREE.Mesh(geometry, chromeMaterial);
        sculptureGroup.add(torusMesh);

        // Subtle Connected Data Particles Flowing Along the Knot Curve
        const flowCurve = new THREE.CatmullRomCurve3(
            Array.from({ length: 48 }, (_, i) => {
                const t = (i / 48) * Math.PI * 2;
                const p = 2;
                const q = 3;
                const r = 1.52;
                const x = (r + 0.62 * Math.cos(q * t)) * Math.cos(p * t);
                const y = (r + 0.62 * Math.cos(q * t)) * Math.sin(p * t);
                const z = 0.62 * Math.sin(q * t);
                return new THREE.Vector3(x, y, z);
            }),
            true
        );

        const dataNodes = [];
        const nodeGeo = new THREE.SphereGeometry(0.038, 12, 12);
        const nodeMat = new THREE.MeshBasicMaterial({ color: 0x0D0D0F });
        for (let i = 0; i < 6; i++) {
            const node = new THREE.Mesh(nodeGeo, nodeMat);
            torusMesh.add(node);
            dataNodes.push({ mesh: node, offset: i / 6 });
        }

        // Soft Contact Shadow Plane underneath the floating sculpture
        const shadowCanvas = document.createElement('canvas');
        shadowCanvas.width = 256;
        shadowCanvas.height = 256;
        const sCtx = shadowCanvas.getContext('2d');
        const sGrad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
        sGrad.addColorStop(0, 'rgba(13, 13, 15, 0.16)');
        sGrad.addColorStop(0.55, 'rgba(13, 13, 15, 0.06)');
        sGrad.addColorStop(1, 'rgba(13, 13, 15, 0)');
        sCtx.fillStyle = sGrad;
        sCtx.fillRect(0, 0, 256, 256);

        const shadowTex = new THREE.CanvasTexture(shadowCanvas);
        const shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(5.2, 2.4),
            new THREE.MeshBasicMaterial({
                map: shadowTex,
                transparent: true,
                depthWrite: false
            })
        );
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.set(0, -2.55, 0);
        sculptureGroup.add(shadowPlane);

        // Studio Directional Rim & Key Lights
        const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
        keyLight.position.set(5, 8, 6);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.9);
        rimLight.position.set(-6, -3, 4);
        scene.add(rimLight);

        // Responsive Placement across Small Phones, Large Phones, Tablets (Portrait/Landscape) & Desktops
        function updateSculpturePlacement() {
            const w = wrapper.clientWidth || window.innerWidth;
            const h = wrapper.clientHeight || window.innerHeight;
            const aspect = w / Math.max(h, 1);

            if (w >= 1280) {
                sculptureGroup.position.set(2.15, 0.12, 0);
                sculptureGroup.scale.setScalar(1.04);
            } else if (w >= 1024) {
                sculptureGroup.position.set(1.85, 0.12, -0.15);
                sculptureGroup.scale.setScalar(0.95);
            } else if (w >= 768) {
                if (aspect < 1) {
                    // Portrait Tablet (e.g. iPad)
                    sculptureGroup.position.set(0.85, 0.35, -0.8);
                    sculptureGroup.scale.setScalar(0.84);
                } else {
                    // Landscape Tablet
                    sculptureGroup.position.set(1.5, 0.18, -0.3);
                    sculptureGroup.scale.setScalar(0.88);
                }
            } else if (w >= 480) {
                // Large Phone / Phablet
                sculptureGroup.position.set(0.15, 0.42, -1.4);
                sculptureGroup.scale.setScalar(0.70);
            } else {
                // Compact Phone
                sculptureGroup.position.set(0.05, 0.52, -2.0);
                sculptureGroup.scale.setScalar(0.62);
            }
        }
        updateSculpturePlacement();

        // Interactive Drag & Parallax Physics
        let isDragging = false;
        let prevX = 0;
        let prevY = 0;
        let targetRotX = 0.28;
        let targetRotY = -0.42;
        let currentRotX = targetRotX;
        let currentRotY = targetRotY;
        let pointerNormX = 0;
        let pointerNormY = 0;

        wrapper.addEventListener('pointerdown', (e) => {
            isDragging = true;
            prevX = e.clientX;
            prevY = e.clientY;
        });

        window.addEventListener('pointermove', (e) => {
            if (!isTouchDevice) {
                pointerNormX = (e.clientX / window.innerWidth) * 2 - 1;
                pointerNormY = (e.clientY / window.innerHeight) * 2 - 1;
            }

            if (isDragging) {
                const dx = e.clientX - prevX;
                const dy = e.clientY - prevY;
                targetRotY += dx * 0.009;
                targetRotX += dy * 0.006;
                prevX = e.clientX;
                prevY = e.clientY;
            }
        }, { passive: true });

        window.addEventListener('pointerup', () => {
            isDragging = false;
        });
        window.addEventListener('pointercancel', () => {
            isDragging = false;
        });

        // Scroll-reactive rotation boost
        let scrollProgress = 0;
        window.addEventListener('scroll', () => {
            scrollProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
        }, { passive: true });

        // Resize & Orientation Change Handler
        function handleResize() {
            if (!wrapper) return;
            const w = Math.max(wrapper.clientWidth, 1);
            const h = Math.max(wrapper.clientHeight, 1);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            updateSculpturePlacement();
        }
        window.addEventListener('resize', handleResize);
        window.addEventListener('orientationchange', () => setTimeout(handleResize, 150));

        // Animation Loop
        const clock = new THREE.Clock();
        function animateSculpture() {
            requestAnimationFrame(animateSculpture);
            const elapsed = clock.getElapsedTime();

            if (!isDragging) {
                targetRotY += 0.0032;
            }

            const parallaxX = pointerNormY * 0.22;
            const parallaxY = pointerNormX * 0.28;

            currentRotX += (targetRotX + parallaxX + scrollProgress * 0.65 - currentRotX) * 0.06;
            currentRotY += (targetRotY + parallaxY + scrollProgress * 0.9 - currentRotY) * 0.06;

            torusMesh.rotation.x = currentRotX;
            torusMesh.rotation.y = currentRotY;
            torusMesh.rotation.z = Math.sin(elapsed * 0.35) * 0.12;

            // Animate subtle data nodes travelling along the continuous loop
            for (let i = 0; i < dataNodes.length; i++) {
                const t = (elapsed * 0.07 + dataNodes[i].offset) % 1;
                const pt = flowCurve.getPointAt(t);
                dataNodes[i].mesh.position.copy(pt);
            }

            const floatOffset = Math.sin(elapsed * 1.1) * 0.09;
            torusMesh.position.y = floatOffset;
            shadowPlane.scale.setScalar(1 - floatOffset * 0.35);

            if (coordsDisplay) {
                const degX = ((currentRotX * 180 / Math.PI) % 360).toFixed(1);
                const degY = ((currentRotY * 180 / Math.PI) % 360).toFixed(1);
                coordsDisplay.textContent = `FLOW: ${degX}° / ${degY}°`;
            }

            renderer.render(scene, camera);
        }
        animateSculpture();
    }


    const schematicGrid = document.getElementById('schematic-grid');
    if (schematicGrid) {
        const activeIndices = [1, 4, 7, 8, 10, 13, 16];
        for (let i = 0; i < 18; i++) {
            const cell = document.createElement('div');
            const isActive = activeIndices.includes(i);
            cell.className = `matrix-cell border border-hairline flex items-center justify-center font-mono text-[8px] select-none cursor-pointer ${
                isActive ? 'bg-ink text-paper' : 'bg-paper text-muted/60'
            }`;
            cell.textContent = isActive ? 'SYNC' : `0${(i % 9) + 1}`;
            const toggleCell = () => {
                cell.classList.toggle('bg-ink');
                cell.classList.toggle('text-paper');
            };
            if (!isTouchDevice) {
                cell.addEventListener('mouseenter', toggleCell);
            }
            cell.addEventListener('click', toggleCell);
            schematicGrid.appendChild(cell);
        }
    }


    const waveCanvas = document.getElementById('waveform-canvas');
    if (waveCanvas && waveCanvas.parentElement) {
        const wCtx = waveCanvas.getContext('2d');
        let wavePhase = 0;
        let waveW = 0;
        let waveH = 0;

        function resizeWave() {
            const rect = waveCanvas.parentElement.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            waveW = rect.width;
            waveH = rect.height;
            waveCanvas.width = Math.max(1, Math.floor(waveW * dpr));
            waveCanvas.height = Math.max(1, Math.floor(waveH * dpr));
            wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resizeWave();
        window.addEventListener('resize', resizeWave);

        function drawWaveform() {
            const w = waveW;
            const h = waveH;
            wCtx.clearRect(0, 0, w, h);

            wCtx.strokeStyle = '#E2E2DE';
            wCtx.lineWidth = 1;
            wCtx.beginPath();
            wCtx.moveTo(0, h / 2);
            wCtx.lineTo(w, h / 2);
            wCtx.stroke();

            wCtx.strokeStyle = '#0D0D0F';
            wCtx.lineWidth = 1.5;
            wCtx.beginPath();
            for (let x = 0; x < w; x += 2) {
                const norm = x / Math.max(w, 1);
                const envelope = Math.sin(norm * Math.PI);
                const y = h / 2 +
                    Math.sin(x * 0.045 + wavePhase) * 18 * envelope +
                    Math.cos(x * 0.11 - wavePhase * 1.4) * 6 * envelope;
                if (x === 0) wCtx.moveTo(x, y);
                else wCtx.lineTo(x, y);
            }
            wCtx.stroke();

            wavePhase += 0.045;
            requestAnimationFrame(drawWaveform);
        }
        drawWaveform();
    }


    const sectorData = [
        {
            title: 'CONCEPT // EDUCATION & COACHING',
            status: 'STUDENT RECORDS: ORGANISED',
            m1: 'ORGANISED',
            m2: 'AUTOMATED',
            m3: 'REDUCED',
            steps: [
                '01. STUDENT ENQUIRY RECEIVED',
                '02. BATCH & FEE RECORD UPDATED',
                '03. TEST MARKS PROCESSED',
                '04. PARENT NOTIFICATION SENT',
                '05. PERFORMANCE REPORT GENERATED'
            ],
            freq: 3,
            speed: 0.015
        },
        {
            title: 'CONCEPT // RETAIL & SHOPS',
            status: 'INVENTORY: SYNCHRONISED',
            m1: 'UPDATED',
            m2: 'CONNECTED',
            m3: 'REDUCED',
            steps: [
                '01. ORDER OR SALE LOGGED',
                '02. STOCK LEVELS UPDATED',
                '03. CUSTOMER RECORD SYNCED',
                '04. REORDER ALERT SENT',
                '05. DAILY SALES REPORT GENERATED'
            ],
            freq: 4,
            speed: 0.02
        },
        {
            title: 'CONCEPT // RESTAURANTS & CAFES',
            status: 'ORDERS & RESERVATIONS: ACTIVE',
            m1: 'STREAMLINED',
            m2: 'AUTOMATED',
            m3: 'REDUCED',
            steps: [
                '01. RESERVATION OR ORDER RECEIVED',
                '02. KITCHEN & TABLE QUEUE UPDATED',
                '03. GUEST CONFIRMATION SENT',
                '04. BILLING DATA RECORDED',
                '05. SHIFT SUMMARY GENERATED'
            ],
            freq: 5,
            speed: 0.018
        },
        {
            title: 'CONCEPT // OTHER BUSINESSES',
            status: 'SYSTEM INTEGRATION: COMPLETE',
            m1: 'STRUCTURED',
            m2: 'CONNECTED',
            m3: 'REDUCED',
            steps: [
                '01. ENQUIRY RECEIVED',
                '02. INFORMATION PROCESSED',
                '03. DATABASE UPDATED',
                '04. NOTIFICATION SENT',
                '05. REPORT GENERATED'
            ],
            freq: 6,
            speed: 0.016
        }
    ];

    let activeCaseIndex = 0;
    const caseCanvas = document.getElementById('case-visualizer');
    const vizTitle = document.getElementById('viz-title');
    const vizStatus = document.getElementById('viz-status');
    const m1 = document.getElementById('metric-1');
    const m2 = document.getElementById('metric-2');
    const m3 = document.getElementById('metric-3');
    const seqStepsEl = document.getElementById('sequence-steps');
    const caseRows = document.querySelectorAll('.case-row');

    function selectCase(row) {
        const idx = parseInt(row.getAttribute('data-case'), 10);
        if (Number.isNaN(idx) || !sectorData[idx]) return;

        activeCaseIndex = idx;
        caseRows.forEach(r => r.classList.remove('is-active'));
        row.classList.add('is-active');

        const data = sectorData[idx];
        if (vizTitle) vizTitle.textContent = data.title;
        if (vizStatus) vizStatus.textContent = data.status;
        if (m1) m1.textContent = data.m1;
        if (m2) m2.textContent = data.m2;
        if (m3) m3.textContent = data.m3;

        if (seqStepsEl && data.steps) {
            seqStepsEl.innerHTML = data.steps.map((step, i) => {
                const isLast = i === data.steps.length - 1;
                return `<div class="flex items-center justify-between ${isLast ? 'text-emerald-400' : ''}"><span>${step}</span><span class="${isLast ? '' : 'text-muted-dark'}">${isLast ? '✓' : '↓'}</span></div>`;
            }).join('');
        }
    }

    caseRows.forEach((row) => {
        if (!isTouchDevice) {
            row.addEventListener('mouseenter', () => selectCase(row));
        }
        row.addEventListener('click', () => selectCase(row));
    });

    if (caseCanvas && caseCanvas.parentElement) {
        const cCtx = caseCanvas.getContext('2d');
        let vizAngle = 0;
        let vizMouseX = 0.5;
        let caseW = 0;
        let caseH = 0;

        function updateVizInput(clientX) {
            const rect = caseCanvas.getBoundingClientRect();
            vizMouseX = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(rect.width, 1)));
        }

        caseCanvas.addEventListener('mousemove', (e) => updateVizInput(e.clientX), { passive: true });
        caseCanvas.addEventListener('touchmove', (e) => {
            if (e.touches[0]) updateVizInput(e.touches[0].clientX);
        }, { passive: true });

        function resizeCaseCanvas() {
            const rect = caseCanvas.parentElement.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            caseW = rect.width;
            caseH = rect.height;
            caseCanvas.width = Math.max(1, Math.floor(caseW * dpr));
            caseCanvas.height = Math.max(1, Math.floor(caseH * dpr));
            cCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resizeCaseCanvas();
        window.addEventListener('resize', resizeCaseCanvas);

        function renderCaseViz() {
            const w = caseW;
            const h = caseH;
            const cx = w / 2;
            const cy = h / 2;
            const current = sectorData[activeCaseIndex];

            cCtx.fillStyle = '#0B0B0C';
            cCtx.fillRect(0, 0, w, h);

            cCtx.strokeStyle = '#1D1D20';
            cCtx.lineWidth = 1;
            cCtx.beginPath();
            cCtx.moveTo(cx, 0);
            cCtx.lineTo(cx, h);
            cCtx.moveTo(0, cy);
            cCtx.lineTo(w, cy);
            cCtx.stroke();

            const rings = 7;
            for (let r = 1; r <= rings; r++) {
                const baseRadius = (Math.min(w, h) * 0.42) * (r / rings);
                cCtx.strokeStyle = r === rings ? 'rgba(247, 247, 244, 0.85)' : 'rgba(247, 247, 244, 0.22)';
                cCtx.lineWidth = r === rings ? 1.4 : 0.9;
                cCtx.beginPath();

                for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.05) {
                    const distortion = Math.sin(a * current.freq + vizAngle * (r % 2 === 0 ? 1 : -1)) *
                                       (6 + vizMouseX * 12) * (r / rings);
                    const rad = baseRadius + distortion;
                    const px = cx + Math.cos(a) * rad;
                    const py = cy + Math.sin(a) * rad;
                    if (a === 0) cCtx.moveTo(px, py);
                    else cCtx.lineTo(px, py);
                }
                cCtx.closePath();
                cCtx.stroke();
            }

            vizAngle += current.speed;
            requestAnimationFrame(renderCaseViz);
        }
        renderCaseViz();
    }

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
            }
        });
    }, { threshold: 0.08 });

    document.querySelectorAll('.reveal-up').forEach((el) => revealObserver.observe(el));


    const modal = document.getElementById('protocol-modal');
    const openModalBtn = document.getElementById('open-protocol-modal');
    const closeModalBtn = document.getElementById('close-protocol-modal');

    if (openModalBtn && modal) {
        openModalBtn.addEventListener('click', () => {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            document.body.style.overflow = 'hidden';
        });
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
        document.body.style.overflow = '';
    }

    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });


    document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.getAttribute('data-copy');
            if (!value) return;

            try {
                await navigator.clipboard.writeText(value);
            } catch {
                const tempInput = document.createElement('input');
                tempInput.value = value;
                document.body.appendChild(tempInput);
                tempInput.select();
                document.execCommand('copy');
                document.body.removeChild(tempInput);
            }

            const originalText = btn.textContent;
            btn.textContent = 'COPIED';
            btn.classList.add('bg-ink', 'text-paper', 'border-ink');
            setTimeout(() => {
                btn.textContent = originalText;
                btn.classList.remove('bg-ink', 'text-paper', 'border-ink');
            }, 1500);
        });
    });
});