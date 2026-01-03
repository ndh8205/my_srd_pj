// ========== 편집 기능 ==========
        let dataChanged = false;
        
        function markDataChanged() {
            dataChanged = true;
            document.getElementById('dataChanged').classList.add('visible');
        }
        
        function clearDataChanged() {
            dataChanged = false;
            document.getElementById('dataChanged').classList.remove('visible');
        }
        
        function openModal(modalId) {
            document.getElementById(modalId).classList.add('active');
        }
        
        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
        }
        
        // SRD 편집
        function editSrdNode(id = null) {
            // 로그인 체크
            if (typeof Collab !== 'undefined' && !Collab.authenticated) {
                Collab.showNotification('로그인이 필요합니다', 'warning');
                Collab.showLoginModal();
                return;
            }
            
            const isNew = !id;
            const node = id ? srdNodeMap[id] : null;
            
            // 부모 드롭다운 동적 생성
            const parentSelect = document.getElementById('srd-parent');
            parentSelect.innerHTML = '<option value="">- 없음 (최상위) -</option>';
            srdNodes.forEach(n => {
                if (n.id !== id) { // 자기 자신 제외
                    const opt = document.createElement('option');
                    opt.value = n.id;
                    opt.textContent = `${n.id} - ${n.title || '(제목없음)'}`;
                    parentSelect.appendChild(opt);
                }
            });
            
            document.getElementById('srd-edit-id').value = isNew ? '' : id;
            document.getElementById('srd-type').value = isNew ? 'requirement' : (node.type || 'requirement');
            document.getElementById('srd-parent').value = isNew ? '' : (node.parentId || '');
            document.getElementById('srd-category').value = isNew ? '' : (node.category || '');
            document.getElementById('srd-title').value = isNew ? '' : (node.title || '');
            
            // ID 설정 (기존이면 그대로, 새로우면 자동 생성)
            if (isNew) {
                generateSrdId();
            } else {
                document.getElementById('srd-id').value = node.id;
            }
            
            // Question Chain (5 fields)
            document.getElementById('srd-focus').value = isNew ? '' : (node.focus || '');
            document.getElementById('srd-fundamental-q').value = isNew ? '' : (node.fundamental_q || node.question || '');
            document.getElementById('srd-why-risk').value = isNew ? '' : (node.why_risk || '');
            document.getElementById('srd-followon-q').value = isNew ? '' : (node.followon_q || '');
            document.getElementById('srd-resolution').value = isNew ? '' : (node.resolution || '');
            
            document.getElementById('srd-shall').value = isNew ? '' : (node.shall || '');
            document.getElementById('srd-desc').value = isNew ? '' : (node.desc || '');
            document.getElementById('srd-threshold').value = isNew ? '' : (node.threshold || '');
            document.getElementById('srd-objective').value = isNew ? '' : (node.objective || '');
            document.getElementById('srd-unit').value = isNew ? '' : (node.unit || '');
            document.getElementById('srd-ver').value = isNew ? '' : (node.ver || '');
            document.getElementById('srd-status').value = isNew ? 'Draft' : (node.status || 'Draft');
            document.getElementById('srd-priority').value = isNew ? 'M' : (node.priority || 'M');
            document.getElementById('srd-tradeoff').value = isNew ? '' : (node.toKeywords || []).join(', ');
            
            document.getElementById('srd-delete-btn').style.display = isNew ? 'none' : 'block';
            
            // 타입별 필드 표시 업데이트
            updateSrdFieldVisibility();
            
            openModal('editSrdModal');
        }
        
        // ID 자동 생성
        function generateSrdId() {
            const type = document.getElementById('srd-type').value;
            const category = document.getElementById('srd-category').value;
            
            const prefixMap = {
                'root': 'MISSION',
                'objective': 'OBJ',
                'requirement': 'REQ',
                'constraint': 'BAR',
                'solution': 'SOL',
                'component': 'COMP',
                'hardware': 'HW',
                'software': 'SW'
            };
            
            let prefix = prefixMap[type] || 'NODE';
            if (category && type !== 'root' && type !== 'objective') {
                prefix += '-' + category;
            }
            
            // 해당 접두어로 시작하는 기존 ID 개수 세기
            let maxNum = 0;
            srdNodes.forEach(n => {
                if (n.id.startsWith(prefix)) {
                    const match = n.id.match(/(\d+)$/);
                    if (match) {
                        maxNum = Math.max(maxNum, parseInt(match[1]));
                    }
                }
            });
            
            const newId = prefix + '-' + String(maxNum + 1).padStart(3, '0');
            document.getElementById('srd-id').value = newId;
        }
        
        // 타입 변경 시 호출
        function onSrdTypeChange() {
            const editId = document.getElementById('srd-edit-id').value;
            if (!editId) { // 새 노드일 때만 ID 재생성
                generateSrdId();
            }
            updateSrdFieldVisibility();
        }
        
        // 타입별 필드 표시/숨김
        function updateSrdFieldVisibility() {
            const type = document.getElementById('srd-type').value;
            const isImpl = type === 'hardware' || type === 'software';
            const isQuestion = type === 'requirement' || type === 'objective' || type === 'solution';
            
            // Title은 항상 표시 (모든 타입에서 사용)
            const titleGroup = document.getElementById('srd-title')?.closest('.form-group');
            if (titleGroup) titleGroup.style.display = 'block';
            
            // Question Chain 섹션 (requirement, objective, solution만)
            const qChainSection = document.querySelector('#editSrdModal .modal-body > div:nth-child(4)');
            if (qChainSection) {
                qChainSection.style.display = isQuestion ? 'block' : 'none';
            }
            
            // Shall/Threshold/Unit 섹션 (HW/SW에서는 덜 중요)
            const shallGroup = document.getElementById('srd-shall')?.closest('.form-group');
            const thresholdRow = document.getElementById('srd-threshold')?.closest('.form-row-3');
            if (shallGroup) shallGroup.style.opacity = isImpl ? '0.5' : '1';
            if (thresholdRow) thresholdRow.style.opacity = isImpl ? '0.5' : '1';
        }
        
        function saveSrdNode() {
            // 로그인 체크
            if (typeof Collab !== 'undefined' && !Collab.authenticated) {
                Collab.showNotification('로그인이 필요합니다', 'warning');
                return;
            }
            
            const editId = document.getElementById('srd-edit-id').value;
            const newId = document.getElementById('srd-id').value.trim();
            
            if (!newId) {
                alert('ID는 필수입니다.');
                return;
            }
            
            const nodeData = {
                id: newId,
                parentId: document.getElementById('srd-parent').value.trim(),
                type: document.getElementById('srd-type').value,
                category: document.getElementById('srd-category').value,
                title: document.getElementById('srd-title').value.trim(),
                // Question Chain (5 fields)
                focus: document.getElementById('srd-focus').value.trim(),
                fundamental_q: document.getElementById('srd-fundamental-q').value.trim(),
                why_risk: document.getElementById('srd-why-risk').value.trim(),
                followon_q: document.getElementById('srd-followon-q').value.trim(),
                resolution: document.getElementById('srd-resolution').value.trim(),
                // Legacy support
                question: document.getElementById('srd-fundamental-q').value.trim(),
                shall: document.getElementById('srd-shall').value.trim(),
                desc: document.getElementById('srd-desc').value.trim(),
                threshold: document.getElementById('srd-threshold').value.trim(),
                objective: document.getElementById('srd-objective').value.trim(),
                unit: document.getElementById('srd-unit').value.trim(),
                ver: document.getElementById('srd-ver').value,
                status: document.getElementById('srd-status').value,
                priority: document.getElementById('srd-priority').value,
                toKeywords: document.getElementById('srd-tradeoff').value.split(',').map(s => s.trim()).filter(s => s)
            };
            
            const action = editId ? 'update' : 'create';
            
            if (editId) {
                // 기존 노드 수정
                const idx = srdNodes.findIndex(n => n.id === editId);
                if (idx !== -1) {
                    srdNodes[idx] = { ...srdNodes[idx], ...nodeData };
                    srdNodeMap[newId] = srdNodes[idx];
                    if (editId !== newId) delete srdNodeMap[editId];
                }
            } else {
                // 새 노드 추가
                if (srdNodeMap[newId]) {
                    alert('이미 존재하는 ID입니다.');
                    return;
                }
                srdNodes.push(nodeData);
                srdNodeMap[newId] = nodeData;
            }
            
            // 서버에 전송
            if (typeof Collab !== 'undefined' && Collab.connected && Collab.authenticated) {
                Collab.updateSRD(newId, nodeData, action);
            }
            
            // 매핑 재구성
            rebuildSrdToMapping();
            
            markDataChanged();
            closeModal('editSrdModal');
            updateCounts();
            
            // 뷰 갱신
            if (currentView === '2d') {
                render2D();
            } else {
                init3D();
            }
            updatePanel();
        }
        
        function deleteSrdNode() {
            // 로그인 체크
            if (typeof Collab !== 'undefined' && !Collab.authenticated) {
                Collab.showNotification('로그인이 필요합니다', 'warning');
                return;
            }
            
            const editId = document.getElementById('srd-edit-id').value;
            if (!editId) return;
            
            if (!confirm(`'${editId}' 노드를 삭제하시겠습니까?`)) return;
            
            const idx = srdNodes.findIndex(n => n.id === editId);
            if (idx !== -1) {
                srdNodes.splice(idx, 1);
                delete srdNodeMap[editId];
            }
            
            // 서버에 삭제 전송
            if (typeof Collab !== 'undefined' && Collab.connected && Collab.authenticated) {
                Collab.updateSRD(editId, null, 'delete');
            }
            
            // 매핑 재구성
            rebuildSrdToMapping();
            
            selectedSRDId = null;
            markDataChanged();
            closeModal('editSrdModal');
            updateCounts();
            
            // 뷰 갱신
            if (currentView === '2d') {
                render2D();
            } else {
                init3D();
            }
            updatePanel();
        }
        
        // TradeOff 편집
        function editToNode(id = null) {
            // 로그인 체크
            if (typeof Collab !== 'undefined' && !Collab.authenticated) {
                Collab.showNotification('로그인이 필요합니다', 'warning');
                Collab.showLoginModal();
                return;
            }
            
            const isNew = !id;
            const to = id ? toData.find(t => t.id === id) : null;
            const idx = id ? toData.findIndex(t => t.id === id) : -1;
            
            document.getElementById('to-edit-idx').value = isNew ? '' : idx;
            
            // ID 자동 생성 (기존 최대 번호 + 1)
            if (isNew) {
                let maxNum = 0;
                toData.forEach(t => {
                    const match = t.id.match(/TO-(\d+)/);
                    if (match) maxNum = Math.max(maxNum, parseInt(match[1]));
                });
                document.getElementById('to-id').value = `TO-${String(maxNum + 1).padStart(3, '0')}`;
            } else {
                document.getElementById('to-id').value = to.id;
            }
            
            document.getElementById('to-cluster').value = isNew ? 'C1' : (to.cluster || '-');
            document.getElementById('to-area').value = isNew ? '' : (to.area || '');
            document.getElementById('to-subarea').value = isNew ? '' : (to.subarea || '');
            document.getElementById('to-title').value = isNew ? '' : (to.title || '');
            document.getElementById('to-tradeoff').value = isNew ? '' : (to.tradeoff || '');
            document.getElementById('to-related').value = isNew ? '' : (to.related || '');
            document.getElementById('to-status').value = isNew ? 'TBD' : (to.status || 'TBD');
            document.getElementById('to-priority').value = isNew ? 'Phase3' : (to.priority || 'Phase3');
            document.getElementById('to-timing').value = isNew ? 'CDR전' : (to.timing || 'CDR전');
            document.getElementById('to-connections').value = isNew ? '0' : (to.connections || 0);
            document.getElementById('to-note').value = isNew ? '' : (to.note || '');
            
            document.getElementById('to-delete-btn').style.display = isNew ? 'none' : 'block';
            
            openModal('editToModal');
        }
        
        function saveToNode() {
            // 로그인 체크
            if (typeof Collab !== 'undefined' && !Collab.authenticated) {
                Collab.showNotification('로그인이 필요합니다', 'warning');
                return;
            }
            
            const editIdx = document.getElementById('to-edit-idx').value;
            const newId = document.getElementById('to-id').value.trim();
            
            if (!newId) {
                alert('ID는 필수입니다.');
                return;
            }
            
            const toItem = {
                id: newId,
                area: document.getElementById('to-area').value.trim(),
                subarea: document.getElementById('to-subarea').value.trim(),
                title: document.getElementById('to-title').value.trim(),
                tradeoff: document.getElementById('to-tradeoff').value.trim(),
                related: document.getElementById('to-related').value.trim(),
                connections: parseInt(document.getElementById('to-connections').value) || 0,
                cluster: document.getElementById('to-cluster').value,
                status: document.getElementById('to-status').value,
                priority: document.getElementById('to-priority').value,
                timing: document.getElementById('to-timing').value,
                note: document.getElementById('to-note').value.trim()
            };
            
            const action = editIdx !== '' ? 'update' : 'create';
            
            if (editIdx !== '') {
                // 기존 항목 수정
                const oldId = toData[parseInt(editIdx)].id;
                toData[parseInt(editIdx)] = toItem;
                if (oldId !== newId) delete toNodeMap[oldId];
                toNodeMap[newId] = toItem;
            } else {
                // 새 항목 추가
                if (toData.find(t => t.id === newId)) {
                    alert('이미 존재하는 ID입니다.');
                    return;
                }
                toData.push(toItem);
                toNodeMap[newId] = toItem;
            }
            
            // 서버에 전송
            if (typeof Collab !== 'undefined' && Collab.connected && Collab.authenticated) {
                Collab.updateTO(newId, toItem, action);
            }
            
            // SRD-TO 매핑 재구성
            rebuildSrdToMapping();
            
            markDataChanged();
            closeModal('editToModal');
            updateCounts();
            
            // 뷰 갱신
            if (currentView === '2d') {
                render2D();
            } else {
                init3D();
            }
            updatePanel();
        }
        
        function deleteToNode() {
            // 로그인 체크
            if (typeof Collab !== 'undefined' && !Collab.authenticated) {
                Collab.showNotification('로그인이 필요합니다', 'warning');
                return;
            }
            
            const editIdx = document.getElementById('to-edit-idx').value;
            if (editIdx === '') return;
            
            const toId = toData[parseInt(editIdx)].id;
            if (!confirm(`'${toId}' 항목을 삭제하시겠습니까?`)) return;
            
            toData.splice(parseInt(editIdx), 1);
            delete toNodeMap[toId];
            
            // 서버에 삭제 전송
            if (typeof Collab !== 'undefined' && Collab.connected && Collab.authenticated) {
                Collab.updateTO(toId, null, 'delete');
            }
            
            // SRD-TO 매핑 재구성
            rebuildSrdToMapping();
            
            selectedTOId = null;
            markDataChanged();
            closeModal('editToModal');
            updateCounts();
            
            // 뷰 갱신
            if (currentView === '2d') {
                render2D();
            } else {
                init3D();
            }
            updatePanel();
        }
        
        function rebuildSrdToMapping() {
            Object.keys(srdToMapping).forEach(k => delete srdToMapping[k]);
            
            srdNodes.forEach(node => {
                if (node.toKeywords && node.toKeywords.length > 0) {
                    node.toKeywords.forEach(kw => {
                        const matchingTOs = toData.filter(to => 
                            to.id === kw || 
                            to.title.includes(kw) || 
                            to.related.includes(kw)
                        );
                        matchingTOs.forEach(to => {
                            if (!srdToMapping[node.id]) srdToMapping[node.id] = [];
                            if (!srdToMapping[node.id].includes(to.id)) {
                                srdToMapping[node.id].push(to.id);
                            }
                        });
                    });
                }
            });
        }