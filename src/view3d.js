        // ========== 3D 통합 뷰 ==========
        let scene, camera, renderer;
        let srdMeshes = {}, srdGroups = {}, srdGlows = {};
        let toMeshes = {}, toGroups = {}, toGlows = {};
        let srdEdges = [], toEdges = [], srdToEdges = [];
        let srdLabels = {}, toLabels = {};
        let spherical = { theta: Math.PI / 4, phi: Math.PI / 3, radius: 90 };
        let isDragging3D = false, prevMouse3D = { x: 0, y: 0 };
        let dragStartPos3D = { x: 0, y: 0 };

        function initThreeJS() {
            const container = document.getElementById('container-3d');
            const width = container.clientWidth;
            const height = container.clientHeight;
            
            scene = new THREE.Scene();
            scene.background = new THREE.Color(0x0f172a);
            
            camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
            
            renderer = new THREE.WebGLRenderer({ antialias: true });
            renderer.setSize(width, height);
            renderer.setPixelRatio(window.devicePixelRatio);
            container.appendChild(renderer.domElement);
            
            // Lights
            scene.add(new THREE.AmbientLight(0xffffff, 0.5));
            const light1 = new THREE.PointLight(0x3b82f6, 0.8, 250);
            light1.position.set(60, 60, 60);
            scene.add(light1);
            const light2 = new THREE.PointLight(0xf472b6, 0.4, 200);
            light2.position.set(-50, -30, 50);
            scene.add(light2);
            
            // Grid & Stars
            const grid = new THREE.GridHelper(150, 30, 0x1e293b, 0x0f172a);
            grid.position.y = -50;
            scene.add(grid);
            
            const starsGeom = new THREE.BufferGeometry();
            const starsPos = new Float32Array(2000 * 3);
            for (let i = 0; i < 2000 * 3; i++) starsPos[i] = (Math.random() - 0.5) * 400;
            starsGeom.setAttribute('position', new THREE.BufferAttribute(starsPos, 3));
            scene.add(new THREE.Points(starsGeom, new THREE.PointsMaterial({ size: 0.4, color: 0x3344aa })));
            
            create3DSRDNodes();
            create3DTONodes();
            create3DEdges();
            setup3DControls();
            animate3D();
        }
        
        // 3D 뷰 갱신 (노드 추가/수정/삭제 시 호출)
        function init3D() {
            if (!scene) {
                initThreeJS();
                return;
            }
            
            // 기존 노드/엣지 제거
            Object.values(srdGroups).forEach(g => { if (g.mesh) scene.remove(g.mesh); });
            Object.values(srdGlows).forEach(g => scene.remove(g));
            Object.values(toGroups).forEach(g => { if (g.mesh) scene.remove(g.mesh); });
            Object.values(toGlows).forEach(g => scene.remove(g));
            srdEdges.forEach(e => scene.remove(e));
            toEdges.forEach(e => scene.remove(e));
            srdToEdges.forEach(e => scene.remove(e));
            
            // 초기화
            srdMeshes = {}; srdGroups = {}; srdGlows = {};
            toMeshes = {}; toGroups = {}; toGlows = {};
            srdEdges = []; toEdges = []; srdToEdges = [];
            
            // 라벨 컨테이너 비우기
            const labelsContainer = document.getElementById('labels-3d');
            if (labelsContainer) labelsContainer.innerHTML = '';
            srdLabels = {}; toLabels = {};
            
            // 재생성
            create3DSRDNodes();
            create3DTONodes();
            create3DEdges();
        }

        function getSRDPosition(node, index) {
            // SRD는 중앙 축 배치 (깊이별) - parentId 기반 동적 계산
            function getDepth(nodeId, d = 0) {
                const n = srdNodeMap[nodeId];
                if (!n || !n.parentId) return d;
                return getDepth(n.parentId, d + 1);
            }
            
            const depth = getDepth(node.id);
            const sameDepth = srdNodes.filter(n => getDepth(n.id) === depth);
            const idxInDepth = sameDepth.indexOf(node);
            
            const radius = depth * 12;
            const y = -depth * 12;
            const angle = (idxInDepth / Math.max(sameDepth.length, 1)) * Math.PI * 2 + depth * 0.7;
            
            return {
                x: Math.cos(angle) * radius + (Math.random() - 0.5) * 2,
                y: y + (Math.random() - 0.5) * 2,
                z: Math.sin(angle) * radius + (Math.random() - 0.5) * 2
            };
        }

        function getTOPosition(to, index, parentSRD = null) {
            // TO는 연관된 SRD 주변 또는 클러스터 영역에 배치
            const clusterAngles = {
                'C1': 0, 'C2': Math.PI / 3, 'C3': 2 * Math.PI / 3,
                'C4': Math.PI, 'C5': 4 * Math.PI / 3, 'C6': 5 * Math.PI / 3, '-': 0
            };
            
            // 연관 SRD 찾기
            let linkedSRD = null;
            for (const srdId in srdToMapping) {
                if (srdToMapping[srdId].includes(to.id)) {
                    linkedSRD = srdId;
                    break;
                }
            }
            
            const isHub = to.note.includes('허브');
            
            if (linkedSRD && srdGroups[linkedSRD]) {
                // SRD 주변 배치
                const srdPos = srdGroups[linkedSRD].pos;
                const toList = srdToMapping[linkedSRD];
                const idxInList = toList.indexOf(to.id);
                const spreadAngle = (idxInList / toList.length) * Math.PI * 2;
                const dist = isHub ? 8 : 12 + Math.random() * 6;
                
                return {
                    x: srdPos.x + Math.cos(spreadAngle) * dist + (Math.random() - 0.5) * 2,
                    y: srdPos.y + (Math.random() - 0.5) * 4,
                    z: srdPos.z + Math.sin(spreadAngle) * dist + (Math.random() - 0.5) * 2
                };
            } else {
                // 클러스터 영역 외곽 배치
                const baseAngle = clusterAngles[to.cluster] || 0;
                const clusterTOs = toData.filter(t => t.cluster === to.cluster);
                const idxInCluster = clusterTOs.indexOf(to);
                const radius = 45 + (idxInCluster % 10) * 3;
                const yOffset = -35 + (idxInCluster % 8) * 4;
                const angleSpread = 0.6;
                const angle = baseAngle + (idxInCluster / clusterTOs.length - 0.5) * angleSpread;
                
                return {
                    x: Math.cos(angle) * radius + (Math.random() - 0.5) * 4,
                    y: yOffset + (Math.random() - 0.5) * 3,
                    z: Math.sin(angle) * radius + (Math.random() - 0.5) * 4
                };
            }
        }

        function create3DSRDNodes() {
            srdNodes.forEach((node, index) => {
                const style = nodeStyles[node.type];
                const color = new THREE.Color(style.color);
                const pos = getSRDPosition(node, index);
                const size = node.type === 'root' ? 3.0 : (node.type === 'objective' ? 2.5 : 2.0);
                
                const group = new THREE.Group();
                group.position.set(pos.x, pos.y, pos.z);
                group.userData = { nodeId: node.id, type: 'srd' };
                
                // Hitbox
                const hitbox = new THREE.Mesh(
                    new THREE.SphereGeometry(size * 3, 16, 16),
                    new THREE.MeshBasicMaterial({ visible: false })
                );
                group.add(hitbox);
                
                // Core
                const core = new THREE.Mesh(
                    new THREE.IcosahedronGeometry(size * 0.7, 0),
                    new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.7, flatShading: true })
                );
                group.add(core);
                
                // Wireframe
                const wire = new THREE.Mesh(
                    new THREE.OctahedronGeometry(size * 1.2, 0),
                    new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.5 })
                );
                group.add(wire);
                
                // Ring
                const ring = new THREE.Mesh(
                    new THREE.TorusGeometry(size * 1.5, 0.12, 8, 32),
                    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 })
                );
                ring.rotation.x = Math.PI / 2;
                group.add(ring);
                
                scene.add(group);
                srdMeshes[node.id] = group;
                srdGroups[node.id] = { core, ring, pos, size };
                
                // Glow
                const glow = new THREE.Mesh(
                    new THREE.SphereGeometry(size * 2.5, 16, 16),
                    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.1 })
                );
                glow.position.set(pos.x, pos.y, pos.z);
                scene.add(glow);
                srdGlows[node.id] = glow;
                
                // Label
                createSRDLabel(node, pos, style, size);
            });
        }

        function createSRDLabel(node, pos, style, size) {
            const container = document.getElementById('labels-3d');
            
            // Compact label (작은 ID 태그)
            const compact = document.createElement('div');
            compact.className = 'label-compact srd';
            compact.style.borderColor = style.color;
            compact.style.color = style.color;
            compact.textContent = node.id;
            compact.onclick = () => selectSRD(node.id);
            container.appendChild(compact);
            
            // Full card (클릭 시에만)
            const card = document.createElement('div');
            card.className = 'srd-card-3d';
            card.dataset.nodeId = node.id;
            card.dataset.type = 'srd';
            
            const toCount = (srdToMapping[node.id] || []).length;
            
            card.innerHTML = `
                <div class="card-inner" style="border-color: ${style.color}">
                    <div class="type-label" style="color: ${style.color}">${style.label}</div>
                    <div class="title">${node.title}</div>
                    ${node.ver ? `<span class="ver-badge mono">${node.ver}</span>` : ''}
                    ${toCount > 0 ? `<span class="to-count">TO: ${toCount}</span>` : ''}
                </div>
            `;
            card.onclick = () => selectSRD(node.id);
            container.appendChild(card);
            
            srdLabels[node.id] = { card, compact, pos, size };
        }

        function create3DTONodes() {
            toData.forEach((to, index) => {
                const clusterInfo = clusterColors[to.cluster] || clusterColors['-'];
                const color = new THREE.Color(clusterInfo.rgb);
                const pos = getTOPosition(to, index);
                const isHub = to.note.includes('허브');
                const size = isHub ? 1.4 : 0.8;
                
                const group = new THREE.Group();
                group.position.set(pos.x, pos.y, pos.z);
                group.userData = { toId: to.id, type: 'to' };
                
                // Hitbox
                const hitbox = new THREE.Mesh(
                    new THREE.SphereGeometry(size * 3, 12, 12),
                    new THREE.MeshBasicMaterial({ visible: false })
                );
                group.add(hitbox);
                
                // Core - 허브 아닌건 매우 작게
                const coreGeom = isHub ? new THREE.OctahedronGeometry(size * 0.6, 0) : new THREE.SphereGeometry(size * 0.25, 8, 8);
                const core = new THREE.Mesh(
                    coreGeom,
                    new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: isHub ? 0.5 : 0.2, flatShading: isHub })
                );
                group.add(core);
                
                // Hub ring
                if (isHub) {
                    const ring = new THREE.Mesh(
                        new THREE.TorusGeometry(size * 1.0, 0.06, 8, 24),
                        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 })
                    );
                    ring.rotation.x = Math.PI / 2;
                    group.add(ring);
                }
                
                // 기본 상태: 허브만 보임, 나머지는 숨김
                group.visible = isHub;
                
                scene.add(group);
                toMeshes[to.id] = group;
                toGroups[to.id] = { core, pos, size, isHub };
                
                // Glow - 허브만
                if (isHub) {
                    const glow = new THREE.Mesh(
                        new THREE.SphereGeometry(size * 2, 12, 12),
                        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.06 })
                    );
                    glow.position.set(pos.x, pos.y, pos.z);
                    scene.add(glow);
                    toGlows[to.id] = glow;
                }
                
                // Label
                createTOLabel(to, pos, clusterInfo, size);
            });
        }

        function createTOLabel(to, pos, clusterInfo, size) {
            const container = document.getElementById('labels-3d');
            const isHub = to.note.includes('허브');
            
            // Compact label (작은 ID 태그)
            const compact = document.createElement('div');
            compact.className = 'label-compact to' + (isHub ? ' hub' : '');
            compact.style.borderColor = clusterInfo.hex;
            compact.style.color = clusterInfo.hex;
            compact.textContent = to.id;
            compact.onclick = () => selectTO(to.id);
            container.appendChild(compact);
            
            // Full card (클릭 시에만)
            const card = document.createElement('div');
            card.className = 'to-card-3d' + (isHub ? ' hub' : '');
            card.dataset.toId = to.id;
            card.dataset.type = 'to';
            card.dataset.cluster = to.cluster;
            
            card.innerHTML = `
                <div class="to-inner" style="border-color: ${clusterInfo.hex}">
                    <div class="to-id" style="color: ${clusterInfo.hex}">${to.id}</div>
                    <div class="to-title">${to.title}</div>
                </div>
            `;
            card.onclick = () => selectTO(to.id);
            container.appendChild(card);
            
            toLabels[to.id] = { card, compact, pos, size, isHub };
        }

        function create3DEdges() {
            // SRD 계층 연결 - 기본 표시
            srdLinks.forEach(link => {
                const sPos = srdGroups[link.source]?.pos;
                const tPos = srdGroups[link.target]?.pos;
                if (!sPos || !tPos) return;
                
                const start = new THREE.Vector3(sPos.x, sPos.y, sPos.z);
                const end = new THREE.Vector3(tPos.x, tPos.y, tPos.z);
                const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
                mid.y += 3;
                
                const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
                const geom = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));
                const mat = new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.4 });
                const line = new THREE.Line(geom, mat);
                line.userData = { source: link.source, target: link.target, type: 'srd' };
                scene.add(line);
                srdEdges.push(line);
            });
            
            // TO 연결 - 기본 숨김
            toLinks.forEach(link => {
                const sPos = toGroups[link.source]?.pos;
                const tPos = toGroups[link.target]?.pos;
                if (!sPos || !tPos) return;
                
                const start = new THREE.Vector3(sPos.x, sPos.y, sPos.z);
                const end = new THREE.Vector3(tPos.x, tPos.y, tPos.z);
                
                const geom = new THREE.BufferGeometry().setFromPoints([start, end]);
                const mat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.3 });
                const line = new THREE.Line(geom, mat);
                line.userData = { source: link.source, target: link.target, type: 'to' };
                line.visible = false; // 기본 숨김
                scene.add(line);
                toEdges.push(line);
            });
            
            // SRD-TO 연결 - 기본 숨김
            for (const srdId in srdToMapping) {
                const sPos = srdGroups[srdId]?.pos;
                if (!sPos) continue;
                
                srdToMapping[srdId].slice(0, 15).forEach(toId => {
                    const tPos = toGroups[toId]?.pos;
                    if (!tPos) return;
                    
                    const start = new THREE.Vector3(sPos.x, sPos.y, sPos.z);
                    const end = new THREE.Vector3(tPos.x, tPos.y, tPos.z);
                    
                    const mat = new THREE.LineDashedMaterial({ 
                        color: 0x00d4ff, transparent: true, opacity: 0.3, 
                        dashSize: 1, gapSize: 0.5 
                    });
                    const geom = new THREE.BufferGeometry().setFromPoints([start, end]);
                    const line = new THREE.Line(geom, mat);
                    line.computeLineDistances();
                    line.userData = { source: srdId, target: toId, type: 'srd-to' };
                    line.visible = false; // 기본 숨김
                    scene.add(line);
                    srdToEdges.push(line);
                });
            }
        }

        function setup3DControls() {
            const canvas = renderer.domElement;
            const labelsContainer = document.getElementById('labels-3d');
            
            function startDrag(e) {
                if (e.target.closest('.srd-card-3d') || e.target.closest('.to-card-3d')) return;
                e.preventDefault();
                isDragging3D = true;
                prevMouse3D = { x: e.clientX, y: e.clientY };
                dragStartPos3D = { x: e.clientX, y: e.clientY };
                labelsContainer.classList.add('dragging');
                document.body.classList.add('dragging-3d');
            }
            
            canvas.addEventListener('mousedown', startDrag);
            labelsContainer.addEventListener('mousedown', startDrag);
            
            window.addEventListener('mouseup', (e) => {
                if (isDragging3D && currentView === '3d') {
                    const dx = Math.abs(e.clientX - dragStartPos3D.x);
                    const dy = Math.abs(e.clientY - dragStartPos3D.y);
                    
                    isDragging3D = false;
                    labelsContainer.classList.remove('dragging');
                    document.body.classList.remove('dragging-3d');
                    
                    // 클릭 vs 드래그 구분 (5px 임계값)
                    if (dx < 5 && dy < 5) {
                        const card = e.target.closest('.srd-card-3d') || e.target.closest('.to-card-3d');
                        if (card) {
                            if (card.dataset.type === 'srd') selectSRD(card.dataset.nodeId);
                            else if (card.dataset.toId) selectTO(card.dataset.toId);
                        } else {
                            handle3DClick(e);
                        }
                    }
                }
            });
            
            window.addEventListener('mousemove', (e) => {
                if (isDragging3D && currentView === '3d') {
                    spherical.theta += (e.clientX - prevMouse3D.x) * 0.008;
                    spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi - (e.clientY - prevMouse3D.y) * 0.008));
                    prevMouse3D = { x: e.clientX, y: e.clientY };
                }
            });
            
            function handleWheel(e) {
                if (currentView !== '3d') return;
                e.preventDefault();
                spherical.radius = Math.max(30, Math.min(180, spherical.radius + e.deltaY * 0.1));
                updateZoomIndicator();
            }
            
            canvas.addEventListener('wheel', handleWheel, { passive: false });
            labelsContainer.addEventListener('wheel', handleWheel, { passive: false });
            
            // ===== 터치 이벤트 (모바일) =====
            let touch3DState = { startX: 0, startY: 0, lastX: 0, lastY: 0, pinchDist: 0, isTouching: false };
            
            function getTouchDist(touches) {
                if (touches.length < 2) return 0;
                const dx = touches[0].clientX - touches[1].clientX;
                const dy = touches[0].clientY - touches[1].clientY;
                return Math.sqrt(dx*dx + dy*dy);
            }
            
            canvas.addEventListener('touchstart', (e) => {
                if (currentView !== '3d') return;
                e.preventDefault();
                
                const touch = e.touches[0];
                touch3DState.startX = touch.clientX;
                touch3DState.startY = touch.clientY;
                touch3DState.lastX = touch.clientX;
                touch3DState.lastY = touch.clientY;
                touch3DState.isTouching = true;
                
                if (e.touches.length === 2) {
                    touch3DState.pinchDist = getTouchDist(e.touches);
                }
                
                isDragging3D = true;
                labelsContainer.classList.add('dragging');
            }, { passive: false });
            
            canvas.addEventListener('touchmove', (e) => {
                if (currentView !== '3d' || !touch3DState.isTouching) return;
                e.preventDefault();
                
                if (e.touches.length === 2) {
                    // 핀치 줌
                    const newDist = getTouchDist(e.touches);
                    const delta = touch3DState.pinchDist - newDist;
                    spherical.radius = Math.max(30, Math.min(180, spherical.radius + delta * 0.2));
                    touch3DState.pinchDist = newDist;
                    updateZoomIndicator();
                } else if (e.touches.length === 1) {
                    // 회전
                    const touch = e.touches[0];
                    spherical.theta += (touch.clientX - touch3DState.lastX) * 0.01;
                    spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi - (touch.clientY - touch3DState.lastY) * 0.01));
                    touch3DState.lastX = touch.clientX;
                    touch3DState.lastY = touch.clientY;
                }
            }, { passive: false });
            
            canvas.addEventListener('touchend', (e) => {
                if (currentView !== '3d') return;
                
                touch3DState.isTouching = false;
                isDragging3D = false;
                labelsContainer.classList.remove('dragging');
                
                // 탭 감지 (움직임이 작으면 클릭으로 처리)
                if (e.changedTouches.length === 1) {
                    const touch = e.changedTouches[0];
                    const dx = Math.abs(touch.clientX - touch3DState.startX);
                    const dy = Math.abs(touch.clientY - touch3DState.startY);
                    
                    if (dx < 10 && dy < 10) {
                        // 터치 클릭 처리
                        const fakeEvent = { clientX: touch.clientX, clientY: touch.clientY, target: e.target };
                        handle3DClick(fakeEvent);
                    }
                }
            }, { passive: true });
        }

        function handle3DClick(e) {
            const container = document.getElementById('container-3d');
            const rect = container.getBoundingClientRect();
            
            if (e.clientX < rect.left || e.clientX > rect.right || 
                e.clientY < rect.top || e.clientY > rect.bottom) return;
            
            const mouse = new THREE.Vector2(
                ((e.clientX - rect.left) / rect.width) * 2 - 1,
                -((e.clientY - rect.top) / rect.height) * 2 + 1
            );
            
            const raycaster = new THREE.Raycaster();
            raycaster.setFromCamera(mouse, camera);
            
            // SRD 먼저 체크
            const srdIntersects = raycaster.intersectObjects(Object.values(srdMeshes), true);
            if (srdIntersects.length > 0) {
                let obj = srdIntersects[0].object;
                while (obj && !obj.userData.nodeId) obj = obj.parent;
                if (obj?.userData.nodeId) { selectSRD(obj.userData.nodeId); return; }
            }
            
            // TO 체크
            const toIntersects = raycaster.intersectObjects(Object.values(toMeshes), true);
            if (toIntersects.length > 0) {
                let obj = toIntersects[0].object;
                while (obj && !obj.userData.toId) obj = obj.parent;
                if (obj?.userData.toId) { selectTO(obj.userData.toId); return; }
            }
        }

        function updateLabels3D() {
            if (!camera) return;
            
            // 드래그 중에는 라벨 숨김
            if (isDragging3D) {
                Object.values(srdLabels).forEach(({ card, compact }) => {
                    card.style.display = 'none';
                    compact.style.display = 'none';
                });
                Object.values(toLabels).forEach(({ card, compact }) => {
                    card.style.display = 'none';
                    compact.style.display = 'none';
                });
                return;
            }
            
            const width = document.getElementById('container-3d').clientWidth;
            const height = document.getElementById('container-3d').clientHeight;
            
            const highlightedTO = getHighlightedTOIds();
            const highlightedSRD = getHighlightedSRDIds();
            const hasSelection = selectedSRDId || selectedTOId;
            const zoom = spherical.radius; // 30(가까이) ~ 180(멀리)
            
            // 줌 레벨에 따른 표시 기준
            const showCompact = zoom < 120;  // 120 이하면 compact 표시
            const showMoreCompact = zoom < 70; // 70 이하면 더 많이
            
            // SRD Labels
            Object.keys(srdLabels).forEach(id => {
                const { card, compact, pos, size } = srdLabels[id];
                const isSel = selectedSRDId === id;
                const isHL = highlightedSRD.has(id);
                const isDimmed = hasSelection && !isHL;
                
                const vector = new THREE.Vector3(pos.x, pos.y + size + 2.5, pos.z);
                vector.project(camera);
                
                const x = (vector.x * 0.5 + 0.5) * width;
                const y = -(vector.y * 0.5 - 0.5) * height;
                const inView = vector.z < 1 && x > -100 && x < width + 100 && y > -50 && y < height + 50;
                
                // 카드: 선택된 것만 표시
                if (isSel && inView) {
                    card.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
                    card.style.display = 'block';
                    card.classList.add('visible', 'selected');
                    compact.style.display = 'none';
                } else {
                    card.style.display = 'none';
                    card.classList.remove('visible', 'selected');
                    
                    // Compact: 선택 시 관련 노드만, 비선택 시 줌 가까우면 표시
                    const showCompactNow = hasSelection ? (isHL && !isDimmed) : (showCompact || isHL);
                    
                    if (inView && showCompactNow) {
                        compact.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
                        compact.style.display = 'block';
                        compact.classList.toggle('dimmed', false);
                        compact.classList.toggle('highlighted', isHL && hasSelection);
                    } else {
                        compact.style.display = 'none';
                    }
                }
            });
            
            // TO Labels
            Object.keys(toLabels).forEach(id => {
                const { card, compact, pos, size, isHub } = toLabels[id];
                const isHL = highlightedTO.has(id);
                const isSel = selectedTOId === id;
                const isDimmed = hasSelection && !isHL && !isSel;
                
                const vector = new THREE.Vector3(pos.x, pos.y + size + 1.2, pos.z);
                vector.project(camera);
                
                const x = (vector.x * 0.5 + 0.5) * width;
                const y = -(vector.y * 0.5 - 0.5) * height;
                const inView = vector.z < 1 && x > -80 && x < width + 80 && y > -30 && y < height + 30;
                
                // 카드: 선택된 것만 표시
                if (isSel && inView) {
                    card.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
                    card.style.display = 'block';
                    card.classList.add('visible');
                    compact.style.display = 'none';
                } else {
                    card.style.display = 'none';
                    card.classList.remove('visible');
                    
                    // Compact 표시 조건: 
                    // - 선택 있으면: 하이라이트된 것만 표시
                    // - 선택 없으면: 허브이고 줌 가까우면 표시
                    const showThis = hasSelection ? isHL : (isHub && showCompact);
                    
                    if (inView && showThis) {
                        compact.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
                        compact.style.display = 'block';
                        compact.classList.toggle('dimmed', false);
                        compact.classList.toggle('highlighted', isHL);
                    } else {
                        compact.style.display = 'none';
                    }
                }
            });
        }

        function update3DHighlight() {
            const highlightedSRD = getHighlightedSRDIds();
            const highlightedTO = getHighlightedTOIds();
            const hasSelection = selectedSRDId || selectedTOId;
            
            // SRD 메시 - 항상 표시, 선택 시 dimmed
            Object.keys(srdMeshes).forEach(id => {
                const group = srdMeshes[id];
                const parts = srdGroups[id];
                const glow = srdGlows[id];
                const isSel = selectedSRDId === id;
                const isHL = highlightedSRD.has(id);
                const isDimmed = hasSelection && !isHL;
                
                if (parts?.core) parts.core.material.emissiveIntensity = isSel ? 1.0 : (isDimmed ? 0.15 : 0.5);
                if (parts?.ring) parts.ring.material.opacity = isSel ? 0.7 : (isDimmed ? 0.1 : 0.3);
                group.scale.setScalar(isSel ? 1.4 : 1);
                if (glow) glow.material.opacity = isSel ? 0.2 : (isDimmed ? 0.02 : 0.08);
            });
            
            // TO 메시 - 허브만 기본 표시, 선택 시 관련 TO 표시
            Object.keys(toMeshes).forEach(id => {
                const group = toMeshes[id];
                const parts = toGroups[id];
                const glow = toGlows[id];
                const isHub = parts?.isHub;
                const isHL = highlightedTO.has(id);
                const isSel = selectedTOId === id;
                
                // 표시 조건
                const shouldShow = isHub || isSel || (hasSelection && isHL);
                group.visible = shouldShow;
                if (glow) glow.visible = shouldShow && isHub;
                
                if (shouldShow) {
                    const isDimmed = hasSelection && !isHL && !isSel;
                    if (parts?.core) {
                        parts.core.material.emissiveIntensity = isSel ? 1.0 : (isDimmed ? 0.1 : (isHL ? 0.6 : 0.3));
                    }
                    group.scale.setScalar(isSel ? 1.5 : (isHL ? 1.2 : 1));
                    if (glow) glow.material.opacity = isDimmed ? 0.01 : (isSel ? 0.12 : 0.06);
                }
            });
            
            // SRD 에지 - 항상 표시, 선택 시 강조/dimmed
            srdEdges.forEach(line => {
                const sHL = highlightedSRD.has(line.userData.source);
                const tHL = highlightedSRD.has(line.userData.target);
                const both = sHL && tHL;
                
                line.material.opacity = hasSelection ? (both ? 0.8 : 0.08) : 0.4;
                line.material.color.setHex(both && hasSelection ? 0xfbbf24 : 0x475569);
            });
            
            // TO 에지 - 선택 시에만 관련 연결 표시
            toEdges.forEach(line => {
                if (!hasSelection) {
                    line.visible = false;
                    return;
                }
                const sHL = highlightedTO.has(line.userData.source);
                const tHL = highlightedTO.has(line.userData.target);
                line.visible = linksVisible && sHL && tHL;
                if (line.visible) {
                    line.material.opacity = 0.5;
                    line.material.color.setHex(0x3b82f6);
                }
            });
            
            // SRD-TO 에지 - 선택 시에만 표시
            srdToEdges.forEach(line => {
                if (!hasSelection) {
                    line.visible = false;
                    return;
                }
                const srdHL = highlightedSRD.has(line.userData.source);
                const toHL = highlightedTO.has(line.userData.target);
                line.visible = linksVisible && (srdHL || toHL);
                if (line.visible) {
                    line.material.opacity = (srdHL && toHL) ? 0.5 : 0.25;
                }
            });
        }

        function getHighlightedTOIds() {
            const set = new Set();
            
            if (selectedTOId) {
                set.add(selectedTOId);
                // 연결된 TO들
                toLinks.forEach(link => {
                    if (link.source === selectedTOId) set.add(link.target);
                    if (link.target === selectedTOId) set.add(link.source);
                });
            }
            
            if (selectedSRDId) {
                // 해당 SRD에 연결된 TO들
                const linkedTOs = srdToMapping[selectedSRDId] || [];
                linkedTOs.forEach(id => set.add(id));
            }
            
            return set;
        }

        function getVisibleTOIds() {
            const set = new Set();
            
            toData.forEach(to => {
                // 클러스터 필터
                if (activeCluster !== 'all' && to.cluster !== activeCluster) return;
                
                // 허브 전용 모드
                if (hubOnlyMode && !to.note.includes('허브')) return;
                
                // 검색어 필터
                if (searchQuery) {
                    const text = (to.id + ' ' + to.title + ' ' + to.tradeoff + ' ' + to.area).toLowerCase();
                    if (!text.includes(searchQuery.toLowerCase())) return;
                }
                
                set.add(to.id);
            });
            
            return set;
        }

        let time3D = 0;
        
        function animate3D() {
            requestAnimationFrame(animate3D);
            if (currentView !== '3d') return;
            
            time3D += 0.01;
            
            camera.position.x = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
            camera.position.y = spherical.radius * Math.cos(spherical.phi);
            camera.position.z = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
            camera.lookAt(0, -15, 0);
            
            // SRD 링 회전
            Object.values(srdGroups).forEach(parts => {
                if (parts.ring) parts.ring.rotation.z += 0.012;
            });
            
            updateLabels3D();
            update3DHighlight();
            renderer.render(scene, camera);
        }

