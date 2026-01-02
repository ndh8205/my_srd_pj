        // ========== 초기화 ==========
        window.onload = function() {
            init2D();
            updateCounts();
            updateZoomIndicator();
            initMobile(); // 모바일 초기화
            
            window.addEventListener('resize', handleResize);
            
            // 키보드 단축키
            document.addEventListener('keydown', function(e) {
                // ESC: 모달 닫기
                if (e.key === 'Escape') {
                    closeModal('editSrdModal');
                    closeModal('editToModal');
                }
                
                // Ctrl+S: 저장
                if (e.ctrlKey && e.key === 's') {
                    e.preventDefault();
                    exportToExcel();
                }
                
                // Ctrl+O: 열기
                if (e.ctrlKey && e.key === 'o') {
                    e.preventDefault();
                    document.getElementById('fileInput').click();
                }
                
                // F2: 선택된 항목 편집
                if (e.key === 'F2') {
                    if (selectedSRDId) editSrdNode(selectedSRDId);
                    else if (selectedTOId) editToNode(selectedTOId);
                }
                
                // Delete: 선택 해제
                if (e.key === 'Delete' && !e.target.matches('input, textarea')) {
                    selectedSRDId = null;
                    selectedTOId = null;
                    updatePanel();
                    if (currentView === '2d') render2D();
                }
                
                // 1, 2: 뷰 전환
                if (e.key === '1' && !e.target.matches('input, textarea')) switchView('2d');
                if (e.key === '2' && !e.target.matches('input, textarea')) switchView('3d');
                
                // /: 검색 포커스
                if (e.key === '/' && !e.target.matches('input, textarea')) {
                    e.preventDefault();
                    document.getElementById('searchInput').focus();
                }
            });
            
            // 페이지 이탈 시 변경사항 경고
            window.addEventListener('beforeunload', function(e) {
                if (dataChanged) {
                    e.preventDefault();
                    e.returnValue = '저장하지 않은 변경사항이 있습니다.';
                    return e.returnValue;
                }
            });
        };
