        // ========== Excel Import/Export ==========
        function loadFromExcel(event) {
            const file = event.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    
                    // SRD 시트 파싱 (24 columns)
                    if (workbook.SheetNames.includes('SRD')) {
                        const srdSheet = workbook.Sheets['SRD'];
                        // 첫 행을 헤더로, 3행부터 데이터 (설명행 스킵)
                        const srdJson = XLSX.utils.sheet_to_json(srdSheet, { range: 2, header: [
                            'id', 'hier_id', 'parent', 'type', 'category', 'allocated_to', 'title',
                            'focus', 'fundamental_q', 'why_risk', 'followon_q', 'resolution',
                            'shall', 'desc', 'threshold', 'objective', 'unit', 'ver_method',
                            'source', 'criticality', 'trade_off', 'status', 'priority', 'derived_from'
                        ] });
                        
                        // treeData 재구성
                        const nodes = srdJson.filter(row => row.id);
                        if (nodes.length > 0) {
                            rebuildTreeData(nodes);
                        }
                    }
                    
                    // TradeOff 시트 파싱
                    if (workbook.SheetNames.includes('TradeOff')) {
                        const toSheet = workbook.Sheets['TradeOff'];
                        // 첫 행을 헤더로, 3행부터 데이터 (설명행 스킵)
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
                            toData.length = 0;
                            toData.push(...newToData);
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
                        }
                    }
                    
                    // toNodeMap 재구성
                    Object.keys(toNodeMap).forEach(k => delete toNodeMap[k]);
                    toData.forEach(to => toNodeMap[to.id] = to);
                    
                    // srdToMapping 재구성
                    rebuildSrdToMapping();
                    
                    // 뷰 갱신 (flattenTree가 srdNodes와 srdLinks 모두 처리)
                    srdNodes.length = 0;
                    srdLinks.length = 0;
                    flattenTree(treeData, null);
                    
                    // srdNodeMap 재구성
                    Object.keys(srdNodeMap).forEach(k => delete srdNodeMap[k]);
                    srdNodes.forEach(n => srdNodeMap[n.id] = n);
                    
                    // srdToMapping 다시 재구성 (새 srdNodes 기반)
                    rebuildSrdToMapping();
                    
                    updateCounts();
                    init2D();
                    if (scene) {
                        // 3D 씬 재초기화
                        scene = null;
                        if (currentView === '3d') initThreeJS();
                    }
                    
                    alert(`로드 완료!\nSRD: ${srdNodes.length}개\nTO: ${toData.length}개\nLinks: ${toLinks.length}개`);
                    clearDataChanged();
                } catch (err) {
                    alert('파일 로드 오류: ' + err.message);
                    console.error(err);
                }
            };
            reader.readAsArrayBuffer(file);
            event.target.value = ''; // 같은 파일 재선택 허용
        }
        
        function rebuildTreeData(nodes) {
            // 플랫 → 트리 변환
            const nodeMap = {};
            nodes.forEach(n => {
                nodeMap[n.id] = {
                    id: n.id,
                    type: n.type || 'requirement',
                    title: n.title || n.id,
                    category: n.category || '',
                    status: n.status || 'Draft',
                    priority: n.priority || 'M',
                    // Question Chain (5 fields)
                    focus: n.focus || '',
                    fundamental_q: n.fundamental_q || n.question || '',
                    why_risk: n.why_risk || '',
                    followon_q: n.followon_q || '',
                    resolution: n.resolution || '',
                    // Legacy support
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
                    toKeywords: n.trade_off ? n.trade_off.split(',').map(s => s.trim()) : [],
                    children: []
                };
            });
            
            let root = null;
            nodes.forEach(n => {
                if (n.parent && nodeMap[n.parent]) {
                    nodeMap[n.parent].children.push(nodeMap[n.id]);
                } else if (!n.parent || n.parent === '') {
                    root = nodeMap[n.id];
                }
            });
            
            if (root) {
                // treeData 객체를 새 root로 교체 (모든 필드 포함)
                Object.keys(treeData).forEach(k => delete treeData[k]);
                Object.assign(treeData, root);
            }
        }
        
        function exportToExcel() {
            const wb = XLSX.utils.book_new();
            
            // SRD 시트 (24 columns)
            const srdHeaders = ['id', 'hier_id', 'parent', 'type', 'category', 'allocated_to', 'title', 
                               'focus', 'fundamental_q', 'why_risk', 'followon_q', 'resolution',
                               'shall', 'desc', 'threshold', 'objective', 'unit', 'ver_method', 
                               'source', 'criticality', 'trade_off', 'status', 'priority', 'derived_from'];
            const srdDesc = ['고유 ID', '계층번호', '부모 ID', '노드 타입', '카테고리', '할당 대상', '제목',
                            '현재 초점', '핵심 질문', 'Why/Risk', '후속 질문', '해결 방안',
                            'Shall Statement', '상세 설명', '임계값', '목표값', '단위', '검증방법',
                            '출처', '중요도(1-5)', '연관 TO', '상태', '우선순위', '도출 근거'];
            
            const srdData = [srdHeaders, srdDesc];
            srdNodes.forEach((node, idx) => {
                srdData.push([
                    node.id,
                    node.hier_id || '',
                    node.parentId || '',
                    node.type || 'requirement',
                    node.category || '',
                    node.allocated_to || '',
                    node.title || '',
                    node.focus || '',
                    node.fundamental_q || node.question || '',
                    node.why_risk || '',
                    node.followon_q || '',
                    node.resolution || '',
                    node.shall || '',
                    node.desc || '',
                    node.threshold || '',
                    node.objective || '',
                    node.unit || '',
                    node.ver || '',
                    node.source || '',
                    node.criticality || '',
                    (node.toKeywords || []).join(','),
                    node.status || 'Draft',
                    node.priority || 'M',
                    node.derived_from || ''
                ]);
            });
            
            const srdSheet = XLSX.utils.aoa_to_sheet(srdData);
            XLSX.utils.book_append_sheet(wb, srdSheet, 'SRD');
            
            // TradeOff 시트
            const toHeaders = ['id', 'area', 'subarea', 'title', 'tradeoff', 'related', 'connections', 'cluster', 'status', 'priority', 'timing', 'note'];
            const toDesc = ['TO ID', '영역', '세부영역', '제목', '트레이드오프', '관련 시스템', '연결수', '클러스터', '상태', '우선순위', '결정시점', '비고'];
            
            const toExportData = [toHeaders, toDesc];
            toData.forEach(to => {
                toExportData.push([
                    to.id, to.area, to.subarea, to.title, to.tradeoff,
                    to.related, to.connections, to.cluster, to.status,
                    to.priority, to.timing, to.note
                ]);
            });
            
            const toSheet = XLSX.utils.aoa_to_sheet(toExportData);
            XLSX.utils.book_append_sheet(wb, toSheet, 'TradeOff');
            
            // Validation 시트
            const valData = [
                ['type', 'ver_method', 'source', 'status', 'priority', 'criticality'],
                ['root', 'T (Test)', 'Stakeholder', 'Draft', 'M (Must)', '1'],
                ['objective', 'A (Analysis)', 'Derived', 'Baselined', 'S (Should)', '2'],
                ['requirement', 'I (Inspection)', 'Regulation', 'Deleted', 'C (Could)', '3'],
                ['constraint', 'D (Demonstration)', '', '', 'W (Won\'t)', '4'],
                ['solution', '', '', '', '', '5'],
                ['component', '', '', '', '', ''],
                ['trade_off', '', '', '', '', '']
            ];
            const valSheet = XLSX.utils.aoa_to_sheet(valData);
            XLSX.utils.book_append_sheet(wb, valSheet, 'Validation');
            
            // ToLinks 시트
            const linksData = [['source', 'target']];
            toLinks.forEach(link => {
                linksData.push([link.source, link.target]);
            });
            const linksSheet = XLSX.utils.aoa_to_sheet(linksData);
            XLSX.utils.book_append_sheet(wb, linksSheet, 'ToLinks');
            
            // Summary 시트
            const clusterCounts = {};
            toData.forEach(to => {
                clusterCounts[to.cluster] = (clusterCounts[to.cluster] || 0) + 1;
            });
            
            const summaryData = [
                ['GAIMSat-1 SRD & Trade-Off Summary', ''],
                ['', ''],
                ['항목', '수량'],
                ['SRD 노드', srdNodes.length],
                ['TradeOff 항목', toData.length],
                ['TO 연결 관계', toLinks.length],
                ['', ''],
                ['클러스터별 TO', ''],
                ['C1 탐지-항법-제어', clusterCounts['C1'] || 0],
                ['C2 추진-전력-열', clusterCounts['C2'] || 0],
                ['C3 센서-구조', clusterCounts['C3'] || 0],
                ['C4 통신-자율성', clusterCounts['C4'] || 0],
                ['C5 신뢰성-검증', clusterCounts['C5'] || 0],
                ['C6 목표접근', clusterCounts['C6'] || 0],
                ['미분류', clusterCounts['-'] || 0],
                ['', ''],
                ['상태별 TO', ''],
                ['TBD', toData.filter(t => t.status === 'TBD').length],
                ['확정', toData.filter(t => t.status === '확정').length],
                ['', ''],
                ['핵심허브 TO', toData.filter(t => t.note.includes('핵심허브')).length],
                ['주요허브 TO', toData.filter(t => t.note.includes('주요허브')).length],
            ];
            const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
            XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');
            
            // 다운로드
            const timestamp = new Date().toISOString().slice(0,10).replace(/-/g,'');
            XLSX.writeFile(wb, `GAIMSat1_SRD_${timestamp}.xlsx`);
            clearDataChanged();
        }

