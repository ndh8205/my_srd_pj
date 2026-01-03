        // ========== Restore & Merge Functions ==========
        
        // Restore: 파일 선택 트리거
        function restoreFromExcel() {
            document.getElementById('restoreInput').click();
        }
        
        // Merge: 파일 선택 트리거
        function mergeFromExcel() {
            document.getElementById('mergeInput').click();
        }
        
        // Restore 처리: 기존 데이터 삭제 후 엑셀 로드
        function handleRestore(event) {
            const file = event.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    
                    let srdCount = 0, toCount = 0, linkCount = 0;
                    
                    // SRD 시트 파싱
                    if (workbook.SheetNames.includes('SRD')) {
                        const srdSheet = workbook.Sheets['SRD'];
                        const srdJson = XLSX.utils.sheet_to_json(srdSheet, { range: 2, header: [
                            'id', 'hier_id', 'parent', 'type', 'category', 'allocated_to', 'title',
                            'focus', 'fundamental_q', 'why_risk', 'followon_q', 'resolution',
                            'shall', 'desc', 'threshold', 'objective', 'unit', 'ver_method',
                            'source', 'criticality', 'trade_off', 'status', 'priority', 'derived_from'
                        ] });
                        
                        const nodes = srdJson.filter(row => row.id);
                        if (nodes.length > 0) {
                            rebuildTreeData(nodes);
                            srdCount = nodes.length;
                        }
                    }
                    
                    // TradeOff 시트 파싱
                    if (workbook.SheetNames.includes('TradeOff')) {
                        const toSheet = workbook.Sheets['TradeOff'];
                        const toJson = XLSX.utils.sheet_to_json(toSheet, { range: 2, header: ['id', 'area', 'subarea', 'title', 'tradeoff', 'related', 'connections', 'cluster', 'status', 'priority', 'timing', 'note'] });
                        
                        const newToData = toJson.filter(row => row.id).map(row => ({
                            id: row.id || '',
                            area: row.area || '',
                            subarea: row.subarea || '',
                            title: row.title || '',
                            tradeoff: row.tradeoff || '',
                            related: row.related || '',
                            connections: parseInt(row.connections) || 0,
                            cluster: row.cluster || '-',
                            status: row.status || 'TBD',
                            priority: row.priority || 'Phase3',
                            timing: row.timing || 'CDR전',
                            note: row.note || ''
                        }));
                        
                        if (newToData.length > 0) {
                            // 기존 데이터 삭제 후 교체
                            toData.length = 0;
                            Object.keys(toNodeMap).forEach(k => delete toNodeMap[k]);
                            
                            toData.push(...newToData);
                            newToData.forEach(t => toNodeMap[t.id] = t);
                            toCount = newToData.length;
                        }
                    }
                    
                    // ToLinks 시트 파싱
                    if (workbook.SheetNames.includes('ToLinks')) {
                        const linksSheet = workbook.Sheets['ToLinks'];
                        const linksJson = XLSX.utils.sheet_to_json(linksSheet);
                        
                        const newLinks = linksJson.filter(row => row.source && row.target).map(row => ({
                            source: row.source,
                            target: row.target
                        }));
                        
                        if (newLinks.length > 0) {
                            toLinks.length = 0;
                            toLinks.push(...newLinks);
                            linkCount = newLinks.length;
                        }
                    }
                    
                    // 매핑 재구성
                    rebuildSrdToMapping();
                    
                    // UI 갱신
                    updateCounts();
                    if (currentView === '2d') render2D();
                    else init3D();
                    
                    markDataChanged();
                    
                    if (typeof Collab !== 'undefined') {
                        Collab.showNotification(`Restore 완료: SRD ${srdCount}개, TO ${toCount}개, Links ${linkCount}개`, 'success');
                    } else {
                        alert(`Restore 완료: SRD ${srdCount}개, TO ${toCount}개, Links ${linkCount}개`);
                    }
                    
                } catch (err) {
                    alert('파일 로드 오류: ' + err.message);
                    console.error(err);
                }
            };
            reader.readAsArrayBuffer(file);
            event.target.value = '';
        }
        
        // Merge 처리: 기존 데이터에 엑셀 추가 (중복 ID는 업데이트)
        function handleMerge(event) {
            const file = event.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    
                    let addedSrd = 0, updatedSrd = 0;
                    let addedTo = 0, updatedTo = 0;
                    let addedLinks = 0;
                    
                    // SRD 시트 파싱
                    if (workbook.SheetNames.includes('SRD')) {
                        const srdSheet = workbook.Sheets['SRD'];
                        const srdJson = XLSX.utils.sheet_to_json(srdSheet, { range: 2, header: [
                            'id', 'hier_id', 'parent', 'type', 'category', 'allocated_to', 'title',
                            'focus', 'fundamental_q', 'why_risk', 'followon_q', 'resolution',
                            'shall', 'desc', 'threshold', 'objective', 'unit', 'ver_method',
                            'source', 'criticality', 'trade_off', 'status', 'priority', 'derived_from'
                        ] });
                        
                        const nodes = srdJson.filter(row => row.id);
                        nodes.forEach(n => {
                            const nodeData = {
                                id: n.id,
                                parentId: n.parent || '',
                                type: n.type || 'requirement',
                                title: n.title || n.id,
                                category: n.category || '',
                                status: n.status || 'Draft',
                                priority: n.priority || 'M',
                                focus: n.focus || '',
                                fundamental_q: n.fundamental_q || n.question || '',
                                why_risk: n.why_risk || '',
                                followon_q: n.followon_q || '',
                                resolution: n.resolution || '',
                                question: n.fundamental_q || n.question || '',
                                shall: n.shall || '',
                                desc: n.desc || '',
                                threshold: n.threshold || '',
                                objective: n.objective || '',
                                unit: n.unit || '',
                                ver: n.ver_method || '',
                                source: n.source || '',
                                criticality: n.criticality || '',
                                derived_from: n.derived_from || '',
                                toKeywords: n.trade_off ? String(n.trade_off).split(',').map(s => s.trim()).filter(s => s) : []
                            };
                            
                            // 중복 체크
                            const existingIdx = srdNodes.findIndex(s => s.id === n.id);
                            if (existingIdx > -1) {
                                // 업데이트
                                srdNodes[existingIdx] = { ...srdNodes[existingIdx], ...nodeData };
                                srdNodeMap[n.id] = srdNodes[existingIdx];
                                updatedSrd++;
                            } else {
                                // 추가
                                srdNodes.push(nodeData);
                                srdNodeMap[n.id] = nodeData;
                                addedSrd++;
                            }
                        });
                    }
                    
                    // TradeOff 시트 파싱
                    if (workbook.SheetNames.includes('TradeOff')) {
                        const toSheet = workbook.Sheets['TradeOff'];
                        const toJson = XLSX.utils.sheet_to_json(toSheet, { range: 2, header: ['id', 'area', 'subarea', 'title', 'tradeoff', 'related', 'connections', 'cluster', 'status', 'priority', 'timing', 'note'] });
                        
                        toJson.filter(row => row.id).forEach(row => {
                            const toItem = {
                                id: row.id || '',
                                area: row.area || '',
                                subarea: row.subarea || '',
                                title: row.title || '',
                                tradeoff: row.tradeoff || '',
                                related: row.related || '',
                                connections: parseInt(row.connections) || 0,
                                cluster: row.cluster || '-',
                                status: row.status || 'TBD',
                                priority: row.priority || 'Phase3',
                                timing: row.timing || 'CDR전',
                                note: row.note || ''
                            };
                            
                            // 중복 체크
                            const existingIdx = toData.findIndex(t => t.id === row.id);
                            if (existingIdx > -1) {
                                // 업데이트
                                toData[existingIdx] = toItem;
                                toNodeMap[row.id] = toItem;
                                updatedTo++;
                            } else {
                                // 추가
                                toData.push(toItem);
                                toNodeMap[row.id] = toItem;
                                addedTo++;
                            }
                        });
                    }
                    
                    // ToLinks 시트 파싱
                    if (workbook.SheetNames.includes('ToLinks')) {
                        const linksSheet = workbook.Sheets['ToLinks'];
                        const linksJson = XLSX.utils.sheet_to_json(linksSheet);
                        
                        linksJson.filter(row => row.source && row.target).forEach(row => {
                            const exists = toLinks.some(l => l.source === row.source && l.target === row.target);
                            if (!exists) {
                                toLinks.push({ source: row.source, target: row.target });
                                addedLinks++;
                            }
                        });
                    }
                    
                    // 매핑 재구성
                    rebuildSrdToMapping();
                    
                    // UI 갱신
                    updateCounts();
                    if (currentView === '2d') render2D();
                    else init3D();
                    
                    markDataChanged();
                    
                    const msg = `Merge 완료:\nSRD: +${addedSrd} 추가, ${updatedSrd} 업데이트\nTO: +${addedTo} 추가, ${updatedTo} 업데이트\nLinks: +${addedLinks} 추가`;
                    
                    if (typeof Collab !== 'undefined') {
                        Collab.showNotification(`Merge: SRD +${addedSrd}/${updatedSrd}, TO +${addedTo}/${updatedTo}`, 'success');
                    }
                    alert(msg);
                    
                } catch (err) {
                    alert('파일 로드 오류: ' + err.message);
                    console.error(err);
                }
            };
            reader.readAsArrayBuffer(file);
            event.target.value = '';
        }

