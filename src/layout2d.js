// ========== 2D 뷰 ==========
        let svg2d, transform2d = { x: 150, y: 80, scale: 0.75 };
        let isDragging2d = false, dragStart2d = { x: 0, y: 0 };

        function init2D() {
            svg2d = document.getElementById('svg-canvas');
            
            // 모바일/PC에 따른 초기 위치 설정
            if (window.innerWidth <= 768) {
                transform2d = { x: 20, y: 60, scale: 0.5 };
            } else {
                transform2d = { x: 150, y: 80, scale: 0.75 };
            }
            
            svg2d.addEventListener('mousedown', start2DDrag);
            svg2d.addEventListener('wheel', handle2DZoom, { passive: false });
            window.addEventListener('mousemove', move2DDrag);
            window.addEventListener('mouseup', end2DDrag);
            
            // 터치 이벤트 (모바일)
            let touch2DState = { startX: 0, startY: 0, lastX: 0, lastY: 0, pinchDist: 0, pinchCenterX: 0, pinchCenterY: 0 };
            
            svg2d.addEventListener('touchstart', (e) => {
                if (e.target.closest('.node-2d')) return;
                const touch = e.touches[0];
                touch2DState.startX = touch.clientX;
                touch2DState.startY = touch.clientY;
                touch2DState.lastX = touch.clientX;
                touch2DState.lastY = touch.clientY;
                
                if (e.touches.length === 2) {
                    touch2DState.pinchDist = Math.hypot(
                        e.touches[0].clientX - e.touches[1].clientX,
                        e.touches[0].clientY - e.touches[1].clientY
                    );
                    // 핀치 중심점 저장
                    touch2DState.pinchCenterX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
                    touch2DState.pinchCenterY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
                }
                
                isDragging2d = true;
            }, { passive: true });
            
            svg2d.addEventListener('touchmove', (e) => {
                if (!isDragging2d) return;
                e.preventDefault();
                
                if (e.touches.length === 2) {
                    // 핀치 줌 (중심점 기준)
                    const newDist = Math.hypot(
                        e.touches[0].clientX - e.touches[1].clientX,
                        e.touches[0].clientY - e.touches[1].clientY
                    );
                    const newCenterX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
                    const newCenterY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
                    
                    const scaleFactor = newDist / touch2DState.pinchDist;
                    const newScale = Math.max(0.3, Math.min(2, transform2d.scale * scaleFactor));
                    
                    // 중심점 기준 확대
                    const scaleChange = newScale / transform2d.scale;
                    transform2d.x = newCenterX - (newCenterX - transform2d.x) * scaleChange;
                    transform2d.y = newCenterY - (newCenterY - transform2d.y) * scaleChange;
                    transform2d.scale = newScale;
                    
                    touch2DState.pinchDist = newDist;
                    touch2DState.pinchCenterX = newCenterX;
                    touch2DState.pinchCenterY = newCenterY;
                    
                    updateTransform2D();
                    updateZoomIndicator();
                } else {
                    // 팬
                    const touch = e.touches[0];
                    transform2d.x += touch.clientX - touch2DState.lastX;
                    transform2d.y += touch.clientY - touch2DState.lastY;
                    touch2DState.lastX = touch.clientX;
                    touch2DState.lastY = touch.clientY;
                    updateTransform2D();
                }
            }, { passive: false });
            
            svg2d.addEventListener('touchend', () => {
                isDragging2d = false;
            }, { passive: true });
            
            initMinimap();
            render2D();
        }

        function start2DDrag(e) {
            if (e.target.closest('.node-2d')) return;
            isDragging2d = true;
            dragStart2d = { x: e.clientX - transform2d.x, y: e.clientY - transform2d.y };
            svg2d.style.cursor = 'grabbing';
        }

        function move2DDrag(e) {
            if (!isDragging2d) return;
            transform2d.x = e.clientX - dragStart2d.x;
            transform2d.y = e.clientY - dragStart2d.y;
            updateTransform2D();
        }

        function end2DDrag() {
            isDragging2d = false;
            if (svg2d) svg2d.style.cursor = 'grab';
        }

        function handle2DZoom(e) {
            e.preventDefault();
            const rect = svg2d.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            const newScale = Math.max(0.3, Math.min(2, transform2d.scale * delta));
            
            // 마우스 위치 기준 확대
            const scaleChange = newScale / transform2d.scale;
            transform2d.x = mouseX - (mouseX - transform2d.x) * scaleChange;
            transform2d.y = mouseY - (mouseY - transform2d.y) * scaleChange;
            transform2d.scale = newScale;
            
            updateTransform2D();
            updateZoomIndicator();
        }

        function updateTransform2D() {
            const g = svg2d.querySelector('#tree-group');
            if (g) g.setAttribute('transform', `translate(${transform2d.x},${transform2d.y}) scale(${transform2d.scale})`);
            updateMinimap();
        }

        function calculate2DLayout() {
            const positions = {};
            const nodeW = 380, gapX = 180, gapY = 30;
            
            // 1. 메인 노드 판별 (질문 있거나 주요 타입, constraint 제외)
            const isMainNode = (node) => {
                if (node.type === 'constraint') return false;
                // root, objective, hardware, software는 항상 메인
                if (['root', 'objective', 'hardware', 'software'].includes(node.type)) return true;
                // 그 외는 질문이 있으면 메인
                return !!(node.fundamental_q || node.question);
            };
            
            // 2. 각 노드의 부모 메인 노드 찾기
            function findParentMain(nodeId) {
                const node = srdNodeMap[nodeId];
                if (!node || !node.parentId) return null;
                const parent = srdNodeMap[node.parentId];
                if (!parent) return null;
                if (isMainNode(parent)) return parent.id;
                return findParentMain(parent.id);
            }
            
            // 3. 메인 노드별 답변 노드 (constraint 제외) 및 제약 노드 수집
            const mainAnswers = {};
            const mainConstraints = {};
            srdNodes.forEach(node => {
                if (!isMainNode(node)) {
                    const parentMainId = findParentMain(node.id);
                    if (parentMainId) {
                        if (node.type === 'constraint') {
                            if (!mainConstraints[parentMainId]) mainConstraints[parentMainId] = [];
                            mainConstraints[parentMainId].push(node);
                        } else {
                            if (!mainAnswers[parentMainId]) mainAnswers[parentMainId] = [];
                            mainAnswers[parentMainId].push(node);
                        }
                    }
                }
            });
            
            // 4. 카드 높이 계산 함수
            function calcCardHeight(nodeId) {
                const node = srdNodeMap[nodeId];
                if (!node) return 80;
                
                const isHW = node.type === 'hardware';
                const isSW = node.type === 'software';
                const isImpl = isHW || isSW;
                
                const qText = node.fundamental_q || '';
                const resText = node.resolution || '';
                const answers = mainAnswers[nodeId] || [];
                const constraints = mainConstraints[nodeId] || [];
                const linkedTOs = srdToMapping[nodeId] || [];
                const actions = node.actions || [];
                const isToExpanded = expandedTOs.has(nodeId);
                
                let cardH = 52;
                if (qText) cardH += 20;
                if (constraints.length > 0) cardH += constraints.length * 16 + 6; // 제약 섹션
                if (resText) cardH += 16;
                if (answers.length > 0) cardH += Math.min(answers.length, 2) * 20 + 8;
                if (isImpl && actions.length > 0) cardH += Math.min(actions.length, 3) * 18 + 24;
                if (linkedTOs.length > 0) {
                    cardH += 22;
                    if (isToExpanded) cardH += linkedTOs.length * 20 + 4;
                }
                
                return cardH;
            }
            
            // 5. 메인 노드만 추출
            const mainNodes = srdNodes.filter(isMainNode);
            
            // 6. 메인→메인 연결 찾기 (parentId 기반 동적 계산)
            function findChildMains(mainId) {
                const childMains = [];
                
                // 모든 노드에서 이 mainId를 조상으로 가지는 메인 노드 찾기
                srdNodes.forEach(node => {
                    if (node.id === mainId) return;
                    if (!isMainNode(node)) return;
                    
                    // 이 노드의 부모 체인을 따라가서 mainId가 있는지 확인
                    let current = node;
                    let foundDirectPath = false;
                    
                    while (current && current.parentId) {
                        const parent = srdNodeMap[current.parentId];
                        if (!parent) break;
                        
                        if (parent.id === mainId) {
                            // 직접 연결 또는 비메인 노드를 거쳐 연결
                            foundDirectPath = true;
                            break;
                        }
                        
                        if (isMainNode(parent)) {
                            // 다른 메인 노드를 만나면 중단 (그 노드의 자식임)
                            break;
                        }
                        
                        current = parent;
                    }
                    
                    if (foundDirectPath) {
                        childMains.push(node.id);
                    }
                });
                
                return childMains;
            }
            
            // 7. 서브트리 높이 계산 (동적)
            const subtreeHeights = {};
            function calcSubtreeHeight(mainId) {
                if (subtreeHeights[mainId] !== undefined) return subtreeHeights[mainId];
                
                const childMainIds = findChildMains(mainId);
                const myHeight = calcCardHeight(mainId);
                
                if (childMainIds.length === 0) {
                    subtreeHeights[mainId] = myHeight;
                    return myHeight;
                }
                
                let totalChildHeight = 0;
                childMainIds.forEach((cid, idx) => {
                    totalChildHeight += calcSubtreeHeight(cid);
                    if (idx < childMainIds.length - 1) totalChildHeight += gapY;
                });
                
                subtreeHeights[mainId] = Math.max(myHeight, totalChildHeight);
                return subtreeHeights[mainId];
            }
            
            // 8. 메인 트리 레이아웃 (동적 높이 기반)
            function layoutMainNode(mainId, depth = 0, startY = 0) {
                const x = depth * (nodeW + gapX);
                const childMainIds = findChildMains(mainId);
                const myHeight = calcCardHeight(mainId);
                const subtreeH = calcSubtreeHeight(mainId);
                
                if (childMainIds.length > 0) {
                    // 자식 배치
                    let childY = startY;
                    childMainIds.forEach((childMainId, idx) => {
                        layoutMainNode(childMainId, depth + 1, childY);
                        childY += calcSubtreeHeight(childMainId) + gapY;
                    });
                    
                    // 부모는 자식들 중앙에
                    const firstChildY = positions[childMainIds[0]].y;
                    const lastChildY = positions[childMainIds[childMainIds.length - 1]].y;
                    positions[mainId] = { x, y: (firstChildY + lastChildY) / 2 };
                } else {
                    positions[mainId] = { x, y: startY };
                }
            }
            
            // 루트 메인 노드들 찾기 (parentId가 없거나 부모가 메인 노드가 아닌 경우)
            const rootMains = mainNodes.filter(n => {
                if (!n.parentId) return true;
                const parent = srdNodeMap[n.parentId];
                if (!parent) return true;
                // 부모 체인을 따라가서 메인 노드가 있는지 확인
                let current = parent;
                while (current) {
                    if (isMainNode(current)) return false; // 메인 노드 부모 있음
                    if (!current.parentId) break;
                    current = srdNodeMap[current.parentId];
                }
                return true;
            });
            
            // 각 루트부터 레이아웃
            let currentY = 0;
            rootMains.forEach((rootMain, idx) => {
                calcSubtreeHeight(rootMain.id);
                layoutMainNode(rootMain.id, 0, currentY);
                currentY += calcSubtreeHeight(rootMain.id) + gapY * 2;
            });
            
            // 배치되지 않은 메인 노드들 처리 (고아 노드)
            mainNodes.forEach(node => {
                if (!positions[node.id]) {
                    positions[node.id] = { x: 0, y: currentY };
                    currentY += calcCardHeight(node.id) + gapY;
                }
            });
            
            // 비-메인 노드는 부모 메인 위치 기준으로 설정
            srdNodes.forEach(node => {
                if (!positions[node.id]) {
                    const parentMainId = findParentMain(node.id);
                    if (parentMainId && positions[parentMainId]) {
                        positions[node.id] = { ...positions[parentMainId], isAnswer: true, parentMainId };
                    }
                }
            });
            
            return { positions, mainAnswers, mainConstraints, isMainNode, findParentMain };
        }

        function render2D() {
            const { positions, mainAnswers, mainConstraints, isMainNode, findParentMain } = calculate2DLayout();
            const highlighted = getHighlightedSRDIds();
            
            // 검색 매칭 노드
            const searchMatched = new Set();
            if (searchQuery && searchQuery.length >= 2) {
                srdNodes.forEach(n => {
                    if (n.id.toLowerCase().includes(searchQuery) ||
                        n.title.toLowerCase().includes(searchQuery) ||
                        (n.desc && n.desc.toLowerCase().includes(searchQuery))) {
                        searchMatched.add(n.id);
                    }
                });
            }
            
            // 메인 노드만 추출
            const mainNodeList = srdNodes.filter(n => isMainNode(n));
            
            let html = `<g id="tree-group" transform="translate(${transform2d.x},${transform2d.y}) scale(${transform2d.scale})">`;
            
            // === 연결선 ===
            html += '<g class="main-links">';
            mainNodeList.forEach(node => {
                const parentMainId = findParentMain(node.id);
                if (!parentMainId) return;
                
                const s = positions[parentMainId], t = positions[node.id];
                if (!s || !t) return;
                
                const midX = (s.x + 380 + t.x) / 2;
                const sY = s.y + 50;
                const tY = t.y + 50;
                const isHL = highlighted.has(parentMainId) && highlighted.has(node.id);
                
                // 강조 노드로 가는 연결은 색상 진하게
                const nodeStyle = nodeStyles[node.type] || nodeStyles.component;
                const isToEmphasis = nodeStyle.emphasis || false;
                const isToImpl = node.type === 'hardware' || node.type === 'software';
                const color = isToEmphasis ? 
                    (isHL ? nodeStyle.color : nodeStyle.color + '99') : 
                    (isHL ? nodeStyle.color + '88' : nodeStyle.color + '44');
                const opacity = selectedSRDId ? (isHL ? 1 : 0.15) : 0.7;
                const lineWidth = isToImpl ? 3 : (isToEmphasis ? 2 : 1.5);
                
                html += `<path d="M${s.x + 380},${sY} C${midX},${sY} ${midX},${tY} ${t.x},${tY}" 
                         fill="none" stroke="${color}" stroke-width="${lineWidth}" opacity="${opacity}"/>`;
                html += `<polygon points="${t.x},${tY} ${t.x - 8},${tY - 5} ${t.x - 8},${tY + 5}" 
                         fill="${color}" opacity="${opacity}"/>`;
            });
            html += '</g>';
            
            // === 메인 노드 카드 ===
            html += '<g class="main-nodes">';
            mainNodeList.forEach(node => {
                const pos = positions[node.id];
                if (!pos) return;
                
                const style = nodeStyles[node.type] || nodeStyles.component;
                const isHL = highlighted.has(node.id);
                const isSel = selectedSRDId === node.id;
                const isSearchMatch = searchMatched.has(node.id);
                const opacity = selectedSRDId ? (isHL ? 1 : 0.2) : (searchMatched.size > 0 ? (isSearchMatch ? 1 : 0.25) : 1);
                
                const isHW = node.type === 'hardware';
                const isSW = node.type === 'software';
                const isImpl = isHW || isSW;
                
                // 텍스트
                const qText = (node.fundamental_q || '').length > 38 ? 
                              (node.fundamental_q || '').substring(0, 38) + '...' : (node.fundamental_q || '');
                const resText = (node.resolution || '').length > 35 ? 
                                node.resolution.substring(0, 35) + '...' : (node.resolution || '');
                
                const answers = mainAnswers[node.id] || [];
                const linkedTOs = srdToMapping[node.id] || [];
                const actions = node.actions || [];
                
                // 강조 여부 (HW/SW + MISSION/OBJECTIVE)
                const isEmphasis = style.emphasis || false;
                
                // TO 펼침 상태
                const isToExpanded = expandedTOs.has(node.id);
                
                // 카드 높이
                const constraints = mainConstraints[node.id] || [];
                let cardH = 52;
                if (qText) cardH += 20;
                if (constraints.length > 0) cardH += constraints.length * 16 + 6;
                if (resText) cardH += 16;
                if (answers.length > 0) cardH += Math.min(answers.length, 2) * 20 + 8;
                if (isImpl && actions.length > 0) cardH += Math.min(actions.length, 3) * 18 + 24;
                // TO 섹션 높이 (카드 내부)
                if (linkedTOs.length > 0) {
                    cardH += 22; // 헤더
                    if (isToExpanded) cardH += linkedTOs.length * 20 + 4;
                }
                
                // 스타일 - 강조 노드는 색상 진하게
                const borderColor = isEmphasis ? style.color : style.color + '66';
                const barColor = isEmphasis ? style.color : style.color + 'aa';
                const strokeWidth = isSel ? 3 : (isEmphasis ? 2 : 1);
                const bgColor = isHW ? '#1a0a0a' : (isSW ? '#0a0a1a' : '#0f172a');
                const glow = isSel ? `filter="drop-shadow(0 0 10px ${style.color}55)"` : 
                             (isImpl ? `filter="drop-shadow(0 0 6px ${style.color}33)"` : '');
                
                html += `
                <g class="main-node" transform="translate(${pos.x},${pos.y})" opacity="${opacity}"
                   onclick="selectSRD('${node.id}')" style="cursor:pointer">
                    
                    <rect width="380" height="${cardH}" rx="10" fill="${bgColor}" stroke="${borderColor}" 
                          stroke-width="${strokeWidth}" ${glow}/>
                    <rect x="0" y="0" width="${isEmphasis ? 6 : 4}" height="${cardH}" rx="2" fill="${barColor}"/>
                    
                    <!-- 헤더 -->
                    <text x="14" y="18" fill="${style.color}" font-size="10" font-weight="${isEmphasis ? '700' : '500'}">${style.label}</text>
                    <text x="14" y="36" fill="${isEmphasis ? '#f8fafc' : '#e2e8f0'}" font-size="12" font-weight="${isEmphasis ? '700' : '500'}">${node.title}</text>
                    <text x="366" y="18" fill="#475569" font-size="9" text-anchor="end">${node.id}</text>
                `;
                
                let yOffset = 44;
                
                // 질문 (노란색은 유지 - 질문 강조)
                if (qText) {
                    html += `<text x="14" y="${yOffset + 12}" fill="#fbbf24" font-size="10">❓ ${qText}</text>`;
                    yOffset += 18;
                }
                
                // 제약/고려사항 (BARRIER) - 질문 바로 아래
                if (constraints.length > 0) {
                    yOffset += 2;
                    constraints.forEach((con, idx) => {
                        const conTitle = con.title.length > 40 ? con.title.substring(0, 40) + '...' : con.title;
                        html += `<text x="14" y="${yOffset + 12}" fill="#fda4af" font-size="9">⚠️ ${conTitle}</text>`;
                        yOffset += 16;
                    });
                    yOffset += 2;
                }
                
                // Resolution
                if (resText) {
                    html += `<text x="14" y="${yOffset + 12}" fill="#64748b" font-size="9">→ ${resText}</text>`;
                    yOffset += 14;
                }
                
                // 답변 노드 (타입별 파스텔)
                if (answers.length > 0) {
                    yOffset += 6;
                    answers.slice(0, 2).forEach((ans, idx) => {
                        const ansStyle = nodeStyles[ans.type] || nodeStyles.component;
                        const ansIsImpl = ans.type === 'hardware' || ans.type === 'software';
                        const ansTitle = ans.title.length > 30 ? ans.title.substring(0, 30) + '...' : ans.title;
                        html += `
                        <g transform="translate(14, ${yOffset + idx * 20})" onclick="event.stopPropagation(); selectSRD('${ans.id}')" style="cursor:pointer">
                            <rect width="350" height="16" rx="3" fill="${ansStyle.color}15" stroke="${ansStyle.color}40"/>
                            <text x="8" y="12" fill="${ansStyle.color}" font-size="8">${ans.type.toUpperCase()}</text>
                            <text x="70" y="12" fill="${ansIsImpl ? '#e2e8f0' : '#94a3b8'}" font-size="9">${ansTitle}</text>
                        </g>`;
                    });
                    yOffset += Math.min(answers.length, 2) * 20 + 6;
                }
                
                // Actions (HW/SW만 - 해당 색상으로)
                if (isImpl && actions.length > 0) {
                    html += `<line x1="14" y1="${yOffset + 2}" x2="366" y2="${yOffset + 2}" stroke="#1e293b"/>`;
                    html += `<text x="14" y="${yOffset + 16}" fill="${style.color}" font-size="9" font-weight="600">🔧 ${node.owner || 'Actions'}</text>`;
                    yOffset += 22;
                    
                    actions.slice(0, 3).forEach((action, idx) => {
                        const statusColor = action.status === 'Done' ? '#22c55e' : 
                                           action.status === 'WIP' ? '#eab308' : '#475569';
                        const icon = action.status === 'Done' ? '✓' : action.status === 'WIP' ? '◐' : '○';
                        html += `
                        <g transform="translate(14, ${yOffset + idx * 18})">
                            <text x="0" y="12" fill="${statusColor}" font-size="9">${icon}</text>
                            <text x="14" y="12" fill="#94a3b8" font-size="9">${action.task}</text>
                        </g>`;
                    });
                    yOffset += Math.min(actions.length, 3) * 18;
                }
                
                // TO 섹션 (카드 내부)
                if (linkedTOs.length > 0) {
                    html += `<line x1="14" y1="${yOffset + 4}" x2="366" y2="${yOffset + 4}" stroke="#1e293b"/>`;
                    const arrow = isToExpanded ? '▲' : '▼';
                    html += `<text x="14" y="${yOffset + 18}" fill="#64748b" font-size="9" style="cursor:pointer" 
                              onclick="event.stopPropagation(); toggleTO('${node.id}')">
                              📋 TO (${linkedTOs.length}) ${arrow}</text>`;
                    yOffset += 22;
                    
                    if (isToExpanded) {
                        linkedTOs.forEach((toId, idx) => {
                            const to = toNodeMap[toId];
                            if (!to) return;
                            const toTitle = to.title.length > 28 ? to.title.substring(0, 28) + '...' : to.title;
                            const ci = clusterColors[to.cluster] || clusterColors['-'];
                            html += `
                            <g transform="translate(14, ${yOffset + idx * 20})" onclick="event.stopPropagation(); selectTO('${toId}')" style="cursor:pointer">
                                <rect width="350" height="16" rx="3" fill="#1e293b" stroke="${ci.hex}44"/>
                                <text x="6" y="12" fill="${ci.hex}" font-size="8" font-weight="600">${toId}</text>
                                <text x="55" y="12" fill="#94a3b8" font-size="8">${toTitle}</text>
                            </g>`;
                        });
                    }
                }
                
                html += '</g>';
            });
            html += '</g>';
            
            html += '</g>';
            svg2d.innerHTML = html;
            renderMinimap();
        }

        function getHighlightedSRDIds() {
            const set = new Set();
            if (!selectedSRDId) return set;
            
            set.add(selectedSRDId);
            // 조상 노드들
            function findPath(target, node = treeData, path = []) {
                if (node.id === target) return [...path, node.id];
                if (node.children) {
                    for (const c of node.children) {
                        const r = findPath(target, c, [...path, node.id]);
                        if (r) return r;
                    }
                }
                return null;
            }
            const path = findPath(selectedSRDId);
            if (path) path.forEach(id => set.add(id));
            
            // 자식 노드들
            function addChildren(node) {
                set.add(node.id);
                if (node.children) node.children.forEach(addChildren);
            }
            const selNode = srdNodeMap[selectedSRDId];
            if (selNode?.children) selNode.children.forEach(addChildren);
            
            return set;
        }

        // ========== Minimap ==========
        let minimapBounds = { minX: 0, minY: 0, maxX: 1000, maxY: 800 };
        let minimapScale = 1;
        let isMinimapDragging = false;

        function initMinimap() {
            const minimap = document.getElementById('minimap');
            const minimapSvg = document.getElementById('minimap-svg');
            if (!minimap || !minimapSvg) return;

            minimapSvg.addEventListener('mousedown', (e) => {
                e.preventDefault();
                const rect = minimapSvg.getBoundingClientRect();
                navigateFromMinimap(e.clientX - rect.left, e.clientY - rect.top);
                isMinimapDragging = true;
            });

            window.addEventListener('mousemove', (e) => {
                if (!isMinimapDragging) return;
                const rect = minimapSvg.getBoundingClientRect();
                navigateFromMinimap(e.clientX - rect.left, e.clientY - rect.top);
            });

            window.addEventListener('mouseup', () => { isMinimapDragging = false; });

            // 터치 지원
            minimapSvg.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const rect = minimapSvg.getBoundingClientRect();
                const touch = e.touches[0];
                navigateFromMinimap(touch.clientX - rect.left, touch.clientY - rect.top);
                isMinimapDragging = true;
            }, { passive: false });

            minimapSvg.addEventListener('touchmove', (e) => {
                if (!isMinimapDragging) return;
                e.preventDefault();
                const rect = minimapSvg.getBoundingClientRect();
                const touch = e.touches[0];
                navigateFromMinimap(touch.clientX - rect.left, touch.clientY - rect.top);
            }, { passive: false });

            minimapSvg.addEventListener('touchend', () => { isMinimapDragging = false; });
        }

        function navigateFromMinimap(clickX, clickY) {
            const minimapSvg = document.getElementById('minimap-svg');
            if (!minimapSvg) return;
            
            const rect = minimapSvg.getBoundingClientRect();
            const viewW = svg2d.clientWidth;
            const viewH = svg2d.clientHeight;

            const treeX = minimapBounds.minX + (clickX / rect.width) * (minimapBounds.maxX - minimapBounds.minX);
            const treeY = minimapBounds.minY + (clickY / rect.height) * (minimapBounds.maxY - minimapBounds.minY);

            transform2d.x = viewW / 2 - treeX * transform2d.scale;
            transform2d.y = viewH / 2 - treeY * transform2d.scale;
            
            updateTransform2D();
        }

        function renderMinimap() {
            const minimapSvg = document.getElementById('minimap-svg');
            if (!minimapSvg) return;

            const { positions, isMainNode } = calculate2DLayout();
            const mainNodes = srdNodes.filter(n => isMainNode(n));

            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            mainNodes.forEach(node => {
                const pos = positions[node.id];
                if (!pos) return;
                minX = Math.min(minX, pos.x);
                minY = Math.min(minY, pos.y);
                maxX = Math.max(maxX, pos.x + 380);
                maxY = Math.max(maxY, pos.y + 100);
            });

            const pad = 50;
            minX -= pad; minY -= pad; maxX += pad; maxY += pad;
            minimapBounds = { minX, minY, maxX, maxY };

            const treeW = maxX - minX;
            const treeH = maxY - minY;
            const rect = minimapSvg.getBoundingClientRect();
            minimapScale = Math.min(rect.width / treeW, rect.height / treeH);

            let html = '';
            mainNodes.forEach(node => {
                const pos = positions[node.id];
                if (!pos) return;
                const x = (pos.x - minX) * minimapScale;
                const y = (pos.y - minY) * minimapScale;
                const w = 380 * minimapScale;
                const h = 30 * minimapScale;
                const cls = node.type === 'hardware' ? 'hardware' : 
                           (node.type === 'software' ? 'software' : 'main');
                html += `<rect class="minimap-node ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`;
            });

            html += '<rect class="minimap-viewport" id="minimap-viewport"/>';
            minimapSvg.innerHTML = html;
            updateMinimap();
        }

        function updateMinimap() {
            const viewport = document.getElementById('minimap-viewport');
            const minimapSvg = document.getElementById('minimap-svg');
            if (!viewport || !minimapSvg) return;

            const rect = minimapSvg.getBoundingClientRect();
            const viewW = svg2d.clientWidth;
            const viewH = svg2d.clientHeight;

            const viewMinX = -transform2d.x / transform2d.scale;
            const viewMinY = -transform2d.y / transform2d.scale;
            const viewMaxX = viewMinX + viewW / transform2d.scale;
            const viewMaxY = viewMinY + viewH / transform2d.scale;

            const treeW = minimapBounds.maxX - minimapBounds.minX;
            const treeH = minimapBounds.maxY - minimapBounds.minY;
            
            const x = ((viewMinX - minimapBounds.minX) / treeW) * rect.width;
            const y = ((viewMinY - minimapBounds.minY) / treeH) * rect.height;
            const w = ((viewMaxX - viewMinX) / treeW) * rect.width;
            const h = ((viewMaxY - viewMinY) / treeH) * rect.height;

            viewport.setAttribute('x', Math.max(0, x));
            viewport.setAttribute('y', Math.max(0, y));
            viewport.setAttribute('width', Math.min(rect.width - Math.max(0, x), w));
            viewport.setAttribute('height', Math.min(rect.height - Math.max(0, y), h));
        }