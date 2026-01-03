        // ========== 선택 및 상호작용 ==========
        function selectSRD(id) {
            if (selectedSRDId === id) {
                selectedSRDId = null;
            } else {
                selectedSRDId = id;
                selectedTOId = null;
                
                // 2D 뷰에서 해당 노드로 이동
                if (currentView === '2d' && id) {
                    const { positions } = calculate2DLayout();
                    const pos = positions[id];
                    
                    if (pos) {
                        const svgRect = svg2d.getBoundingClientRect();
                        const targetX = svgRect.width / 2 - pos.x * transform2d.scale - 190;
                        const targetY = svgRect.height / 2 - pos.y * transform2d.scale - 80;
                        animatePan(targetX, targetY);
                    }
                }
            }
            
            if (currentView === '2d') render2D();
            if (currentView === '3d') {
                update3DHighlight();
                updateLabels3D();
            }
            updatePanel();
        }

        function selectTO(id) {
            if (selectedTOId === id) {
                selectedTOId = null;
            } else {
                selectedTOId = id;
                selectedSRDId = null;
                
                // 2D 뷰에서 관련 SRD 노드로 이동
                if (currentView === '2d' && id) {
                    // TO와 연결된 SRD 노드 찾기
                    const linkedSRDs = [];
                    for (const [srdId, toList] of Object.entries(srdToMapping)) {
                        if (toList.includes(id)) {
                            linkedSRDs.push(srdId);
                        }
                    }
                    
                    if (linkedSRDs.length > 0) {
                        // 첫 번째 연결 노드로 이동
                        const targetId = linkedSRDs[0];
                        const { positions } = calculate2DLayout();
                        const pos = positions[targetId];
                        
                        if (pos) {
                            // SVG 중앙으로 타겟 노드 이동
                            const svgRect = svg2d.getBoundingClientRect();
                            const targetX = svgRect.width / 2 - pos.x * transform2d.scale - 190;
                            const targetY = svgRect.height / 2 - pos.y * transform2d.scale - 80;
                            
                            // 부드러운 이동 (애니메이션)
                            animatePan(targetX, targetY);
                        }
                    }
                }
            }
            
            if (currentView === '3d') {
                update3DHighlight();
                updateLabels3D();
            } else if (currentView === '2d') {
                render2D();
            }
            updatePanel();
        }
        
        // 부드러운 팬 애니메이션
        function animatePan(targetX, targetY) {
            const startX = transform2d.x;
            const startY = transform2d.y;
            const duration = 300;
            const startTime = performance.now();
            
            function animate(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3); // ease-out
                
                transform2d.x = startX + (targetX - startX) * eased;
                transform2d.y = startY + (targetY - startY) * eased;
                updateTransform2D();
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            }
            requestAnimationFrame(animate);
        }
        
        // TO 펼치기/접기 상태
        const expandedTOs = new Set();
        
        function toggleTO(nodeId) {
            if (expandedTOs.has(nodeId)) {
                expandedTOs.delete(nodeId);
            } else {
                expandedTOs.add(nodeId);
            }
            render2D();
        }

        function updatePanel() {
            if (selectedSRDId) {
                updateSRDPanel(selectedSRDId);
                expandPanel(); // 모바일에서 패널 자동 확장
            } else if (selectedTOId) {
                updateTOPanel(selectedTOId);
                expandPanel(); // 모바일에서 패널 자동 확장
                updateTOPanel(selectedTOId);
            } else {
                resetPanel();
            }
        }

        function updateSRDPanel(id) {
            const node = srdNodeMap[id];
            if (!node) return;
            
            const style = nodeStyles[node.type];
            const linkedTOs = srdToMapping[id] || [];
            
            document.getElementById('panelType').textContent = style.label;
            document.getElementById('panelType').style.color = style.color;
            document.getElementById('panelId').textContent = node.id;
            document.getElementById('panelId').style.color = style.color;
            document.getElementById('panelTitle').textContent = node.title;
            
            // Tags with Edit Button
            let tagsHtml = `<button class="edit-btn" onclick="editSrdNode('${node.id}')">✏️ 편집</button>`;
            if (node.ver) tagsHtml += `<span class="status-tag status-confirmed">${node.ver}</span>`;
            if (linkedTOs.length > 0) tagsHtml += `<span class="status-tag status-tbd">TO: ${linkedTOs.length}개</span>`;
            document.getElementById('panelTags').innerHTML = tagsHtml;
            
            updatePanelContent('srd', node, linkedTOs);
        }

        function getClusterDescription(cluster) {
            const descriptions = {
                'C1': '탐지·항법·제어 클러스터입니다. SSA 미션의 핵심인 타겟 탐지, 자세 결정, 정밀 포인팅에 관련된 결정들이 포함됩니다. 센서 선정, 알고리즘 설계, 제어 성능이 상호 의존적입니다.',
                'C2': '추진·전력·열 클러스터입니다. ECSP 추진계, 전력 시스템, 열설계가 긴밀하게 연결됩니다. 추진 운용은 전력 피크와 열 부하에 직접 영향을 미칩니다.',
                'C3': '센서·구조 클러스터입니다. 탑재체 배치, 구조 설계, 센서 정렬이 연관됩니다. 기계적 환경과 열 변형이 센서 성능에 영향을 줍니다.',
                'C4': '통신·자율성 클러스터입니다. 지상국 통신, 온보드 자율 의사결정, 데이터 처리가 연결됩니다. 통신 링크 제약이 자율성 요구 수준을 결정합니다.',
                'C5': '신뢰성·검증 클러스터입니다. 시스템 신뢰도, 시험 전략, 문서화가 포함됩니다. 검증 범위와 깊이가 일정 및 비용에 영향을 미칩니다.',
                'C6': '목표접근 클러스터입니다. 근접 운용, 궤도 기동, 상대 항법이 연관됩니다. 접근 전략이 추진 예산, 안전성, 촬영 품질을 좌우합니다.',
                '-': '아직 클러스터가 지정되지 않았습니다. 추후 분석을 통해 적절한 클러스터로 분류될 예정입니다.'
            };
            return descriptions[cluster] || descriptions['-'];
        }

        function getTODescription(to) {
            // 영역별 기본 설명 템플릿
            const areaDescriptions = {
                '미션/운용': `이 Trade-Off는 GAIMSat-1 미션의 운용 개념과 관련됩니다. ${to.subarea}에 관한 결정으로, 미션 성공을 위한 핵심 요소입니다.`,
                '항법': `위성의 위치와 자세를 결정하는 항법 시스템에 관한 Trade-Off입니다. ${to.subarea} 관련 결정이 자율 운용 능력에 영향을 미칩니다.`,
                'ADCS': `자세 결정 및 제어 시스템(ADCS)에 관한 Trade-Off입니다. ${to.subarea}의 선택이 포인팅 정확도와 안정성을 좌우합니다.`,
                '근접운용': `타겟 위성에 대한 근접 운용에 관한 Trade-Off입니다. 150m 이내 접근 시 ${to.subarea} 관련 결정이 안전성과 임무 수행에 직결됩니다.`,
                'RW': `리액션휠 시스템에 관한 Trade-Off입니다. ${to.subarea} 결정이 자세 제어 성능과 휠 수명에 영향을 미칩니다.`,
                'MTQ': `마그네토커(MTQ)에 관한 Trade-Off입니다. 휠 언로딩과 세이프 모드에서 ${to.subarea} 역할이 중요합니다.`,
                'RCS': `반작용 제어 시스템(RCS)에 관한 Trade-Off입니다. ${to.subarea} 결정이 궤도 기동 및 자세 제어 능력을 결정합니다.`,
                'ECSP': `ECSP(전기 제어 고체 추진제) 기술 실증에 관한 Trade-Off입니다. ${to.subarea} 결정이 추진 성능과 안전성에 영향을 미칩니다.`,
                '추진통합': `추진 시스템 통합에 관한 Trade-Off입니다. RCS와 ECSP의 ${to.subarea} 관련 통합 설계가 필요합니다.`,
                'EPS': `전력 시스템(EPS)에 관한 Trade-Off입니다. ${to.subarea} 결정이 미션 수명과 운용 가용성에 영향을 미칩니다.`,
                '열설계': `열제어 시스템에 관한 Trade-Off입니다. ${to.subarea} 설계가 모든 서브시스템의 온도 요구조건 충족에 필수적입니다.`,
                '구조': `위성 구조체에 관한 Trade-Off입니다. ${to.subarea} 결정이 발사 하중 대응과 탑재체 배치에 영향을 미칩니다.`,
                '통신': `통신 시스템에 관한 Trade-Off입니다. ${to.subarea} 결정이 데이터 다운링크와 미션 데이터 획득량을 좌우합니다.`,
                'C&DH': `명령 및 데이터 처리(C&DH)에 관한 Trade-Off입니다. ${to.subarea} 아키텍처가 온보드 처리 능력을 결정합니다.`,
                'FSW': `비행 소프트웨어(FSW)에 관한 Trade-Off입니다. ${to.subarea} 설계가 시스템 신뢰성과 자율성에 영향을 미칩니다.`,
                'FPGA': `FPGA 기반 처리에 관한 Trade-Off입니다. Q8S OBC의 ${to.subarea} 활용이 실시간 처리 성능을 결정합니다.`,
                '영상처리': `온보드 영상 처리에 관한 Trade-Off입니다. AI 기반 ${to.subarea} 결정이 타겟 식별 성능에 직결됩니다.`,
                '카메라': `카메라 시스템에 관한 Trade-Off입니다. ${to.subarea} 선택이 SSA 미션의 핵심 성능을 좌우합니다.`,
                '검증': `시험 및 검증에 관한 Trade-Off입니다. ${to.subarea} 전략이 일정, 비용, 품질 간 균형을 결정합니다.`,
                '조달': `부품 및 시스템 조달에 관한 Trade-Off입니다. ${to.subarea} 결정이 일정 리스크와 비용에 영향을 미칩니다.`,
                '일정': `프로젝트 일정에 관한 Trade-Off입니다. 2027년 발사 목표를 위한 ${to.subarea} 관리가 중요합니다.`,
                '비용': `프로젝트 비용에 관한 Trade-Off입니다. ${to.subarea} 결정이 예산 배분과 우선순위에 영향을 미칩니다.`,
                '팀': `팀 구성 및 역량에 관한 Trade-Off입니다. ${to.subarea} 결정이 개발 효율성에 영향을 미칩니다.`,
                '위험': `리스크 관리에 관한 Trade-Off입니다. ${to.subarea} 접근법이 프로젝트 성공 확률에 영향을 미칩니다.`,
                '발사': `발사 관련 Trade-Off입니다. 누리-6호 ${to.subarea} 요구사항 충족이 필수적입니다.`,
                '운용': `임무 운용에 관한 Trade-Off입니다. ${to.subarea} 계획이 미션 수행 효율성을 결정합니다.`,
                '규제': `규제 및 인허가에 관한 Trade-Off입니다. ${to.subarea} 준수가 발사 승인에 필수적입니다.`,
                '확장': `미래 확장성에 관한 Trade-Off입니다. ${to.subarea} 고려가 후속 미션에 영향을 미칩니다.`
            };
            
            let desc = areaDescriptions[to.area] || `${to.area} 영역의 ${to.subarea}에 관한 Trade-Off입니다.`;
            
            // tradeoff 질문을 기반으로 추가 설명
            const tradeoffLower = to.tradeoff.toLowerCase();
            
            if (tradeoffLower.includes('vs') || tradeoffLower.includes('또는') || tradeoffLower.includes('선택')) {
                desc += ' 여러 대안 중 최적의 솔루션을 선택해야 합니다.';
            }
            if (tradeoffLower.includes('성능') && tradeoffLower.includes('비용')) {
                desc += ' 성능과 비용 간의 균형점을 찾는 것이 핵심입니다.';
            }
            if (tradeoffLower.includes('무게') || tradeoffLower.includes('질량')) {
                desc += ' 6U CubeSat의 질량 제약(12kg)을 고려해야 합니다.';
            }
            if (tradeoffLower.includes('전력')) {
                desc += ' 전력 예산과 운용 시나리오를 함께 고려해야 합니다.';
            }
            if (tradeoffLower.includes('신뢰') || tradeoffLower.includes('안전')) {
                desc += ' 미션 성공률과 안전성이 주요 고려사항입니다.';
            }
            
            return desc;
        }

        function updateTOPanel(id) {
            const to = toNodeMap[id];
            if (!to) return;
            
            const clusterInfo = clusterColors[to.cluster] || clusterColors['-'];
            
            document.getElementById('panelType').textContent = `TRADE-OFF · ${to.area}`;
            document.getElementById('panelType').style.color = clusterInfo.hex;
            document.getElementById('panelId').textContent = to.id;
            document.getElementById('panelId').style.color = clusterInfo.hex;
            document.getElementById('panelTitle').textContent = to.title;
            
            // Tags with Edit Button
            let tagsHtml = `<button class="edit-btn" onclick="editToNode('${to.id}')">✏️ 편집</button>`;
            tagsHtml += `<span class="status-tag" style="background:${clusterInfo.hex}22; color:${clusterInfo.hex}">${to.cluster} ${clusterInfo.name}</span>`;
            tagsHtml += `<span class="status-tag ${to.status === '확정' ? 'status-confirmed' : 'status-tbd'}">${to.status}</span>`;
            if (to.note.includes('허브')) tagsHtml += `<span class="status-tag status-tbd">⭐ Hub</span>`;
            document.getElementById('panelTags').innerHTML = tagsHtml;
            
            // 연결된 TO 찾기
            const connectedTOs = [];
            toLinks.forEach(link => {
                if (link.source === id && toNodeMap[link.target]) connectedTOs.push(link.target);
                if (link.target === id && toNodeMap[link.source]) connectedTOs.push(link.source);
            });
            
            // 연관 SRD 찾기
            const linkedSRDs = [];
            for (const srdId in srdToMapping) {
                if (srdToMapping[srdId].includes(id)) linkedSRDs.push(srdId);
            }
            
            updatePanelContent('to', to, connectedTOs, linkedSRDs);
        }

        function updatePanelContent(type, data, list1 = [], list2 = []) {
            const content = document.getElementById('panelContent');
            
            if (currentTab === 'detail') {
                if (type === 'srd') {
                    content.innerHTML = `
                        <!-- Question-Based Derivation Chain -->
                        ${(data.focus || data.fundamental_q || data.why_risk || data.followon_q || data.resolution) ? `
                        <div class="panel-section" style="background: linear-gradient(135deg, rgba(59,130,246,0.1), rgba(34,211,238,0.05)); border-radius: 8px; padding: 12px; margin-bottom: 12px;">
                            <div class="section-title" style="color:#60a5fa;">📋 Question-Based Derivation</div>
                            
                            ${data.focus ? `
                            <div style="margin-bottom: 10px;">
                                <div style="color:#94a3b8; font-size:10px; margin-bottom:2px;">📍 Focus</div>
                                <div style="color:#2dd4bf; font-size:12px; font-weight:500;">${data.focus}</div>
                            </div>` : ''}
                            
                            ${data.fundamental_q || data.question ? `
                            <div style="margin-bottom: 10px;">
                                <div style="color:#94a3b8; font-size:10px; margin-bottom:2px;">❓ Fundamental Question</div>
                                <div style="color:#fbbf24; font-size:12px;">${data.fundamental_q || data.question}</div>
                            </div>` : ''}
                            
                            ${data.why_risk ? `
                            <div style="margin-bottom: 10px;">
                                <div style="color:#94a3b8; font-size:10px; margin-bottom:2px;">⚠️ Why / Risk</div>
                                <div style="color:#f87171; font-size:11px;">${data.why_risk}</div>
                            </div>` : ''}
                            
                            ${data.followon_q ? `
                            <div style="margin-bottom: 10px;">
                                <div style="color:#94a3b8; font-size:10px; margin-bottom:2px;">➡️ Follow-on Question</div>
                                <div style="color:#a78bfa; font-size:11px;">${data.followon_q}</div>
                            </div>` : ''}
                            
                            ${data.resolution ? `
                            <div>
                                <div style="color:#94a3b8; font-size:10px; margin-bottom:2px;">✅ Resolution</div>
                                <div style="color:#4ade80; font-size:11px;">${data.resolution}</div>
                            </div>` : ''}
                        </div>
                        ` : ''}
                        
                        ${data.shall ? `
                        <div class="panel-section">
                            <div class="section-title">📜 Shall Statement</div>
                            <div class="info-box" style="border-color: rgba(59,130,246,0.3); background: rgba(59,130,246,0.1); font-size:11px;">${data.shall}</div>
                        </div>
                        ` : ''}
                        
                        <div class="panel-section">
                            <div class="section-title">📝 설명</div>
                            <div class="info-box">${data.desc || '설명 없음'}</div>
                        </div>
                        
                        <div class="panel-section">
                            <div class="section-title">📊 정보</div>
                            <div class="info-grid">
                                <div class="info-item"><div class="label">타입</div><div class="value">${nodeStyles[data.type].label}</div></div>
                                <div class="info-item"><div class="label">검증방법</div><div class="value">${data.ver || 'N/A'}</div></div>
                                <div class="info-item"><div class="label">연관 TO</div><div class="value">${list1.length}개</div></div>
                                <div class="info-item"><div class="label">하위 항목</div><div class="value">${data.children?.length || 0}개</div></div>
                            </div>
                        </div>
                        
                        ${(data.threshold || data.objective) ? `
                        <div class="panel-section">
                            <div class="section-title">🎯 성능 기준</div>
                            <div class="info-grid">
                                ${data.threshold ? `<div class="info-item"><div class="label">Threshold</div><div class="value">${data.threshold} ${data.unit || ''}</div></div>` : ''}
                                ${data.objective ? `<div class="info-item"><div class="label">Objective</div><div class="value">${data.objective} ${data.unit || ''}</div></div>` : ''}
                            </div>
                        </div>
                        ` : ''}
                    `;
                } else {
                    const clusterInfo = clusterColors[data.cluster] || clusterColors['-'];
                    const isHub = data.note.includes('허브');
                    
                    // 우선순위 색상
                    const priorityColor = data.priority === '상' ? '#ef4444' : (data.priority === '중' ? '#f59e0b' : '#22c55e');
                    
                    // 상태 색상
                    const statusColor = data.status === '확정' ? '#22c55e' : (data.status === 'TBD' ? '#f59e0b' : '#64748b');
                    
                    // 결정시기 색상
                    const timingColor = data.timing === 'PDR 전' ? '#ef4444' : (data.timing === 'PDR' ? '#f59e0b' : '#3b82f6');
                    
                    content.innerHTML = `
                        <div class="panel-section">
                            <div class="section-title">📖 이 Trade-Off는?</div>
                            <div class="info-box" style="font-size: 12px; line-height: 1.7; background: rgba(59,130,246,0.08); border-color: rgba(59,130,246,0.3);">
                                ${getTODescription(data)}
                            </div>
                        </div>
                        
                        <div class="panel-section">
                            <div class="section-title">⚖️ 핵심 질문</div>
                            <div class="info-box" style="font-size: 13px; line-height: 1.6; background: rgba(251,191,36,0.08); border-color: rgba(251,191,36,0.3);">${data.tradeoff}</div>
                        </div>
                        
                        ${isHub ? `
                        <div class="panel-section">
                            <div class="section-title">⭐ 핵심 허브 노드</div>
                            <div class="info-box" style="border-color: rgba(239,68,68,0.4); background: rgba(239,68,68,0.1); font-size: 11px;">
                                <strong>주의!</strong> 이 Trade-Off는 <strong>${data.connections}개</strong>의 다른 결정과 연결된 핵심 허브입니다.
                                이 결정이 변경되면 연쇄적으로 많은 설계 변경이 필요할 수 있습니다.
                            </div>
                        </div>
                        ` : ''}
                        
                        <div class="panel-section">
                            <div class="section-title">🎯 클러스터: <span style="color:${clusterInfo.hex}">${data.cluster} ${clusterInfo.name}</span></div>
                            <div class="info-box" style="border-color: ${clusterInfo.hex}40; background: ${clusterInfo.hex}10;">
                                ${getClusterDescription(data.cluster)}
                            </div>
                        </div>
                        
                        <div class="panel-section">
                            <div class="section-title">📊 의사결정 정보</div>
                            <div class="info-grid">
                                <div class="info-item">
                                    <div class="label">우선순위</div>
                                    <div class="value" style="color:${priorityColor}; font-weight:600;">${data.priority}</div>
                                </div>
                                <div class="info-item">
                                    <div class="label">결정시기</div>
                                    <div class="value" style="color:${timingColor}; font-weight:600;">${data.timing}</div>
                                </div>
                                <div class="info-item">
                                    <div class="label">상태</div>
                                    <div class="value" style="color:${statusColor}; font-weight:600;">${data.status}</div>
                                </div>
                                <div class="info-item">
                                    <div class="label">연결수</div>
                                    <div class="value">${data.connections}개</div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="panel-section">
                            <div class="section-title">📁 분류</div>
                            <div class="info-grid">
                                <div class="info-item"><div class="label">영역</div><div class="value">${data.area}</div></div>
                                <div class="info-item"><div class="label">세부영역</div><div class="value">${data.subarea}</div></div>
                            </div>
                        </div>
                        
                        <div class="panel-section">
                            <div class="section-title">🔗 관련 키워드</div>
                            <div class="keyword-tags">
                                ${data.related.split(',').map(k => `<span class="keyword-tag">${k.trim()}</span>`).join('')}
                            </div>
                        </div>
                        
                        ${data.note ? `
                        <div class="panel-section">
                            <div class="section-title">📝 비고</div>
                            <div class="info-box" style="font-size: 11px;">${data.note}</div>
                        </div>
                        ` : ''}
                        
                        ${list1.length > 0 ? `
                        <div class="panel-section">
                            <div class="section-title">🔄 연결된 Trade-Off (${list1.length}개)</div>
                            <div class="conn-list" style="max-height: 200px; overflow-y: auto;">
                                ${list1.map(toId => {
                                    const to = toNodeMap[toId];
                                    const ci = clusterColors[to?.cluster] || clusterColors['-'];
                                    return `<div class="conn-item" onclick="selectTO('${toId}')">
                                        <span class="conn-id">${toId}</span>
                                        <span class="conn-title">${to?.title || ''}</span>
                                        <span class="conn-cluster" style="background:${ci.hex}22; color:${ci.hex}">${to?.cluster || '-'}</span>
                                    </div>`;
                                }).join('')}
                            </div>
                        </div>
                        ` : ''}
                    `;
                }
            } else { // conn tab
                if (type === 'srd') {
                    content.innerHTML = `
                        <div class="panel-section">
                            <div class="section-title">🔗 연관 Trade-Off (${list1.length})</div>
                            <div class="conn-list" style="max-height: 400px; overflow-y: auto;">
                                ${list1.length > 0 ? list1.map(toId => {
                                    const to = toNodeMap[toId];
                                    const ci = clusterColors[to?.cluster] || clusterColors['-'];
                                    return `<div class="conn-item" onclick="selectTO('${toId}')">
                                        <span class="conn-id">${toId}</span>
                                        <span class="conn-title">${to?.title || ''}</span>
                                        <span class="conn-cluster" style="background:${ci.hex}22; color:${ci.hex}">${to?.cluster || '-'}</span>
                                    </div>`;
                                }).join('') : '<div style="color:#64748b; font-size:11px; padding:10px;">연관 TO 없음</div>'}
                            </div>
                        </div>
                    `;
                } else {
                    content.innerHTML = `
                        <div class="panel-section">
                            <div class="section-title">🔗 연결된 TO (${list1.length})</div>
                            <div class="conn-list" style="max-height: 250px; overflow-y: auto;">
                                ${list1.length > 0 ? list1.map(toId => {
                                    const to = toNodeMap[toId];
                                    const ci = clusterColors[to?.cluster] || clusterColors['-'];
                                    return `<div class="conn-item" onclick="selectTO('${toId}')">
                                        <span class="conn-id">${toId}</span>
                                        <span class="conn-title">${to?.title || ''}</span>
                                        <span class="conn-cluster" style="background:${ci.hex}22; color:${ci.hex}">${to?.cluster || '-'}</span>
                                    </div>`;
                                }).join('') : '<div style="color:#64748b; font-size:11px; padding:10px;">연결된 TO 없음</div>'}
                            </div>
                        </div>
                        <div class="panel-section">
                            <div class="section-title">📁 연관 SRD (${list2.length})</div>
                            <div class="conn-list" style="max-height: 200px; overflow-y: auto;">
                                ${list2.length > 0 ? list2.map(srdId => {
                                    const srd = srdNodeMap[srdId];
                                    const st = nodeStyles[srd?.type];
                                    return `<div class="conn-item" onclick="selectSRD('${srdId}')">
                                        <span class="conn-id" style="color:${st?.color || '#64748b'}">${srdId}</span>
                                        <span class="conn-title">${srd?.title || ''}</span>
                                    </div>`;
                                }).join('') : '<div style="color:#64748b; font-size:11px; padding:10px;">연관 SRD 없음</div>'}
                            </div>
                        </div>
                    `;
                }
            }
        }

        function resetPanel() {
            document.getElementById('panelType').textContent = '-';
            document.getElementById('panelType').style.color = '#64748b';
            document.getElementById('panelId').textContent = 'Select a Node';
            document.getElementById('panelId').style.color = '#3b82f6';
            document.getElementById('panelTitle').textContent = 'Click any node to view details';
            document.getElementById('panelTags').innerHTML = '';
            document.getElementById('panelContent').innerHTML = `
                <div class="empty-state">
                    <div class="icon">🎯</div>
                    <div class="text">노드를 클릭하여<br>상세 정보를 확인하세요</div>
                </div>
            `;
        }

        function switchTab(tab) {
            currentTab = tab;
            document.querySelectorAll('.panel-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
            updatePanel();
        }

        // ========== 필터링 ==========
        function filterCluster(cluster) {
            activeCluster = cluster;
            document.querySelectorAll('.filter-item[data-cluster]').forEach(el => {
                el.classList.toggle('active', el.dataset.cluster === cluster);
                el.classList.remove('dimmed');
            });
            
            if (cluster !== 'all') {
                document.querySelectorAll('.filter-item[data-cluster]').forEach(el => {
                    if (el.dataset.cluster !== cluster && el.dataset.cluster !== 'all') {
                        el.classList.add('dimmed');
                    }
                });
            }
        }

        function filterSRD(mode) {
            // 향후 SRD 타입별 필터 구현
        }

        function toggleHubOnly() {
            hubOnlyMode = !hubOnlyMode;
            const btn = document.getElementById('toggleHubBtn');
            btn.classList.toggle('active', hubOnlyMode);
            btn.textContent = hubOnlyMode ? '⭐ Hub Only ON' : '⭐ Hub Only';
        }

        function toggleLinks() {
            linksVisible = !linksVisible;
            const btn = document.getElementById('toggleLinksBtn');
            btn.classList.toggle('active', linksVisible);
            btn.textContent = linksVisible ? '🔗 Links ON' : '🔗 Links OFF';
        }

        function handleSearch(query) {
            searchQuery = query.trim().toLowerCase();
            
            if (currentView === '2d') {
                render2D();
            }
            
            // 검색 결과 카운트 및 표시
            const searchBadge = document.getElementById('searchResultBadge');
            const searchCountEl = document.getElementById('searchCount');
            
            if (searchQuery.length >= 2) {
                // SRD 검색
                const matchedSRD = srdNodes.filter(n => 
                    n.id.toLowerCase().includes(searchQuery) ||
                    n.title.toLowerCase().includes(searchQuery) ||
                    (n.desc && n.desc.toLowerCase().includes(searchQuery))
                );
                
                // TO 검색
                const matchedTO = toData.filter(t =>
                    t.id.toLowerCase().includes(searchQuery) ||
                    t.title.toLowerCase().includes(searchQuery) ||
                    t.tradeoff.toLowerCase().includes(searchQuery) ||
                    t.related.toLowerCase().includes(searchQuery)
                );
                
                const totalMatched = matchedSRD.length + matchedTO.length;
                
                // 검색 결과 배지 표시
                searchBadge.style.display = 'flex';
                searchCountEl.textContent = totalMatched;
                
                // 첫 번째 결과 자동 선택
                if (matchedSRD.length > 0 && matchedTO.length === 0) {
                    selectSRD(matchedSRD[0].id);
                } else if (matchedTO.length > 0 && matchedSRD.length === 0) {
                    selectTO(matchedTO[0].id);
                }
            } else {
                searchBadge.style.display = 'none';
            }
        }

        // ========== 뷰 전환 ==========
        // ========== 모바일 관련 함수 ==========
        function isMobile() {
            return window.innerWidth <= 768;
        }
        
        function toggleMobileMenu() {
            const panel = document.getElementById('filterPanel');
            const overlay = document.querySelector('.mobile-overlay');
            
            panel.classList.toggle('open');
            overlay.classList.toggle('visible');
            
            // 모바일 메뉴 헤더 표시
            const mobileHeader = panel.querySelector('.mobile-menu-header');
            if (mobileHeader) {
                mobileHeader.style.display = 'block';
            }
        }
        
        function closeMobileMenu() {
            document.getElementById('filterPanel').classList.remove('open');
            document.querySelector('.mobile-overlay').classList.remove('visible');
        }
        
        function togglePanel() {
            const panel = document.getElementById('detailPanel');
            panel.classList.toggle('expanded');
        }
        
        function expandPanel() {
            if (isMobile()) {
                document.getElementById('detailPanel').classList.add('expanded');
            }
        }
        
        function collapsePanel() {
            if (isMobile()) {
                document.getElementById('detailPanel').classList.remove('expanded');
            }
        }
        
        // 모바일 초기화
        function initMobile() {
            // 터치 이벤트로 패널 스와이프
            const panel = document.getElementById('detailPanel');
            let startY = 0;
            
            panel.addEventListener('touchstart', (e) => {
                startY = e.touches[0].clientY;
            }, { passive: true });
            
            panel.addEventListener('touchend', (e) => {
                const endY = e.changedTouches[0].clientY;
                const diff = endY - startY;
                
                if (Math.abs(diff) > 50) {
                    if (diff > 0) {
                        collapsePanel();
                    } else {
                        expandPanel();
                    }
                }
            }, { passive: true });
        }
        
        // 윈도우 리사이즈 대응
        window.addEventListener('resize', () => {
            if (!isMobile()) {
                closeMobileMenu();
                document.getElementById('detailPanel').classList.remove('expanded');
            }
        });
        
        function switchView(view) {
            currentView = view;
            
            document.getElementById('btn-2d').classList.toggle('active', view === '2d');
            document.getElementById('btn-3d').classList.toggle('active', view === '3d');
            document.getElementById('view-2d').classList.toggle('view-hidden', view !== '2d');
            document.getElementById('view-3d').classList.toggle('view-hidden', view !== '3d');
            document.getElementById('controls3d').classList.toggle('visible', view === '3d');
            
            if (view === '3d' && !scene) {
                initThreeJS();
            }
            
            updateZoomIndicator();
        }

        function updateZoomIndicator() {
            const zoom = currentView === '2d' 
                ? Math.round(transform2d.scale * 100) 
                : Math.round((180 - spherical.radius) / 150 * 100 + 20);
            document.getElementById('zoomVal').textContent = zoom + '%';
        }

        function updateCounts() {
            document.getElementById('srdCount').textContent = srdNodes.length;
            document.getElementById('toCount').textContent = toData.length;
            document.getElementById('linkCount').textContent = srdLinks.length + toLinks.length;
            
            // 클러스터별 카운트
            const counts = { 'all': toData.length };
            toData.forEach(to => {
                counts[to.cluster] = (counts[to.cluster] || 0) + 1;
            });
            
            Object.keys(counts).forEach(c => {
                const el = document.getElementById(`count-${c}`);
                if (el) el.textContent = counts[c];
            });
            
            document.getElementById('count-srd-all').textContent = srdNodes.length;
        }

        // ========== 리사이즈 ==========
        function handleResize() {
            if (currentView === '3d' && renderer && camera) {
                const container = document.getElementById('container-3d');
                const width = container.clientWidth;
                const height = container.clientHeight;
                camera.aspect = width / height;
                camera.updateProjectionMatrix();
                renderer.setSize(width, height);
            }
        }

