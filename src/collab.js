/**
 * GAIMSat 실시간 협업 모듈
 */

const Collab = {
    ws: null,
    clientId: null,
    user: null,
    connected: false,
    authenticated: false,
    serverUrl: 'ws://220.67.219.112:9001',
    
    // 데이터 버전 추적
    srdVersion: 0,
    toVersion: 0,
    
    // 현재 잠금 상태
    locks: {},
    
    // 온라인 사용자
    onlineUsers: [],
    
    // 콜백
    onUpdate: null,
    onConflict: null,
    onUsersChange: null,
    onLockChange: null,

    // 연결
    connect() {
        try {
            this.ws = new WebSocket(this.serverUrl);
            
            this.ws.onopen = () => {
                console.log('[Collab] Connected');
                this.connected = true;
                this.updateStatusUI('connected');
            };
            
            this.ws.onmessage = (event) => {
                const msg = JSON.parse(event.data);
                this.handleMessage(msg);
            };
            
            this.ws.onclose = () => {
                console.log('[Collab] Disconnected');
                this.connected = false;
                this.authenticated = false;
                this.updateStatusUI('offline');
                // 재연결 시도
                setTimeout(() => {
                    if (!this.connected) {
                        this.connect();
                    }
                }, 3000);
            };
            
            this.ws.onerror = (error) => {
                console.error('[Collab] Error:', error);
            };
        } catch (e) {
            console.error('[Collab] Connection failed:', e);
        }
    },

    // Gitea 로그인
    login(username, password) {
        if (!this.connected) {
            this.showNotification('서버에 연결되지 않았습니다', 'error');
            return;
        }
        
        this.send({
            type: 'auth',
            username: username,
            password: password
        });
    },

    // 연결 해제
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.connected = false;
        this.authenticated = false;
        this.user = null;
    },

    // 메시지 처리
    handleMessage(msg) {
        console.log('[Collab] Received:', msg.type);
        
        switch (msg.type) {
            case 'init':
                this.clientId = msg.clientId;
                this.srdVersion = msg.srd.version || 0;
                this.toVersion = msg.tradeoff.version || 0;
                this.locks = msg.locks || {};
                this.onlineUsers = msg.clients || [];
                
                // 서버 데이터로 초기화 (비어있지 않으면)
                if (msg.srd.nodes && msg.srd.nodes.length > 0) {
                    this.loadServerData('srd', msg.srd.nodes);
                }
                if (msg.tradeoff.nodes && msg.tradeoff.nodes.length > 0) {
                    this.loadServerData('tradeoff', msg.tradeoff.nodes);
                }
                
                if (this.onUsersChange) this.onUsersChange(this.onlineUsers);
                this.updateOnlineUsersUI();
                break;

            case 'auth_success':
                this.authenticated = true;
                this.user = msg.user;
                // 자기 자신도 목록에 추가
                if (!this.onlineUsers.includes(msg.user)) {
                    this.onlineUsers.push(msg.user);
                }
                this.showNotification(`${msg.fullName || msg.user}님 로그인 성공`, 'success');
                this.updateStatusUI('online');
                this.updateOnlineUsersUI();
                this.updateLoginButton(true);
                this.updateSyncButton(msg.user);
                this.closeLoginModal();
                localStorage.setItem('gaimsat-user', msg.user);
                break;

            case 'auth_failed':
                this.showNotification(msg.message || '로그인 실패', 'error');
                break;

            case 'auth_required':
                this.showNotification('로그인이 필요합니다', 'warning');
                this.showLoginModal();
                break;

            case 'user_joined':
                if (!this.onlineUsers.includes(msg.user)) {
                    this.onlineUsers.push(msg.user);
                }
                this.showNotification(`${msg.user} 접속`, 'info');
                if (this.onUsersChange) this.onUsersChange(this.onlineUsers);
                this.updateOnlineUsersUI();
                break;

            case 'user_left':
                this.onlineUsers = this.onlineUsers.filter(u => u !== msg.user);
                this.showNotification(`${msg.user} 퇴장`, 'info');
                if (this.onUsersChange) this.onUsersChange(this.onlineUsers);
                this.updateOnlineUsersUI();
                break;

            case 'locked':
                this.locks[msg.lockKey] = { user: msg.user };
                if (this.onLockChange) this.onLockChange(this.locks);
                this.updateLockUI(msg.nodeType, msg.nodeId, msg.user);
                break;

            case 'unlocked':
                delete this.locks[msg.lockKey];
                if (this.onLockChange) this.onLockChange(this.locks);
                this.removeLockUI(msg.nodeType, msg.nodeId);
                break;

            case 'lock_denied':
                this.showNotification(`${msg.lockedBy}님이 편집 중입니다`, 'warning');
                break;

            case 'updated':
                this.handleUpdate(msg);
                break;

            case 'full_sync':
                // 전체 동기화 수신
                if (msg.srd && msg.srd.nodes) {
                    this.srdVersion = msg.srd.version || 0;
                    this.loadServerData('srd', msg.srd.nodes);
                }
                if (msg.tradeoff && msg.tradeoff.nodes) {
                    this.toVersion = msg.tradeoff.version || 0;
                    this.loadServerData('tradeoff', msg.tradeoff.nodes);
                }
                this.showNotification('서버 데이터 동기화 완료', 'success');
                clearDataChanged();
                break;

            case 'conflict':
                this.handleConflict(msg);
                break;

            case 'cursor':
                this.updateCursorUI(msg.user, msg.position);
                break;

            case 'chat':
                this.showChat(msg.user, msg.message);
                break;
        }
    },

    // 서버 데이터 로드 (실제 적용)
    loadServerData(dataType, nodes) {
        if (!nodes || nodes.length === 0) return;
        
        if (dataType === 'srd') {
            // 기존 데이터 클리어
            srdNodes.length = 0;
            Object.keys(srdNodeMap).forEach(k => delete srdNodeMap[k]);
            
            // 서버 데이터로 교체
            nodes.forEach(n => {
                srdNodes.push(n);
                srdNodeMap[n.id] = n;
            });
            
            console.log('[Collab] SRD loaded from server:', nodes.length, 'nodes');
        } else if (dataType === 'tradeoff') {
            // 기존 데이터 클리어
            toData.length = 0;
            Object.keys(toNodeMap).forEach(k => delete toNodeMap[k]);
            
            // 서버 데이터로 교체
            nodes.forEach(n => {
                toData.push(n);
                toNodeMap[n.id] = n;
            });
            
            console.log('[Collab] Trade-Off loaded from server:', nodes.length, 'nodes');
        }
        
        // 매핑 재구성 및 UI 갱신
        if (typeof rebuildSrdToMapping === 'function') rebuildSrdToMapping();
        if (typeof updateCounts === 'function') updateCounts();
        if (typeof render2D === 'function' && currentView === '2d') render2D();
        if (typeof init3D === 'function' && currentView === '3d') init3D();
    },

    // 업데이트 처리
    handleUpdate(msg) {
        if (msg.dataType === 'srd') {
            this.srdVersion = msg.version;
        } else {
            this.toVersion = msg.version;
        }
        
        this.showNotification(`${msg.user}님이 ${msg.nodeId} ${msg.action === 'delete' ? '삭제' : '수정'}`, 'success');
        
        if (this.onUpdate) {
            this.onUpdate(msg.dataType, msg.nodeId, msg.data, msg.action);
        }
        
        // UI 갱신
        if (typeof render2D === 'function') {
            render2D();
        }
    },

    // 충돌 처리
    handleConflict(msg) {
        console.log('[Collab] Conflict detected:', msg);
        
        if (this.onConflict) {
            this.onConflict(msg);
        }
        
        // 충돌 모달 표시
        this.showConflictModal(msg);
    },

    // 편집 잠금 요청
    requestLock(nodeType, nodeId) {
        if (!this.authenticated) {
            this.showNotification('로그인이 필요합니다', 'warning');
            this.showLoginModal();
            return false;
        }
        
        const lockKey = `${nodeType}:${nodeId}`;
        
        if (this.locks[lockKey] && this.locks[lockKey].user !== this.user) {
            this.showNotification(`${this.locks[lockKey].user}님이 편집 중`, 'warning');
            return false;
        }
        
        this.send({
            type: 'lock',
            nodeType,
            nodeId
        });
        return true;
    },

    // 편집 잠금 해제
    releaseLock(nodeType, nodeId) {
        this.send({
            type: 'unlock',
            nodeType,
            nodeId
        });
    },

    // SRD 업데이트 전송
    updateSRD(nodeId, data, action = 'update') {
        if (!this.authenticated) {
            this.showNotification('로그인이 필요합니다', 'warning');
            return;
        }
        this.send({
            type: 'update_srd',
            nodeId,
            data,
            action,
            baseVersion: this.srdVersion
        });
    },

    // Trade-Off 업데이트 전송
    updateTO(nodeId, data, action = 'update') {
        if (!this.authenticated) {
            this.showNotification('로그인이 필요합니다', 'warning');
            return;
        }
        this.send({
            type: 'update_to',
            nodeId,
            data,
            action,
            baseVersion: this.toVersion
        });
    },

    // 메시지 전송
    send(msg) {
        if (this.ws && this.connected) {
            this.ws.send(JSON.stringify(msg));
        }
    },

    // 전체 데이터 동기화 (로컬 → 서버 업로드)
    syncAllData() {
        if (!this.authenticated) {
            this.showNotification('로그인이 필요합니다', 'warning');
            return false;
        }
        
        if (!this.connected) {
            this.showNotification('서버에 연결되지 않았습니다', 'error');
            return false;
        }
        
        // WebSocket으로 전체 데이터 전송
        this.send({
            type: 'sync_all',
            srd: { nodes: srdNodes },
            tradeoff: { nodes: toData }
        });
        
        this.showNotification('서버에 동기화 중...', 'info');
        return true;
    },

    // UI 업데이트 함수들
    updateStatusUI(status) {
        const statusEl = document.getElementById('collab-status');
        if (statusEl) {
            if (status === 'online') {
                statusEl.className = 'collab-status online';
                statusEl.textContent = '● 로그인됨';
            } else if (status === 'connected') {
                statusEl.className = 'collab-status offline';
                statusEl.textContent = '○ 연결됨 (로그인 필요)';
            } else {
                statusEl.className = 'collab-status offline';
                statusEl.textContent = '○ 오프라인';
            }
        }
    },

    updateOnlineUsersUI() {
        const listEl = document.getElementById('online-users');
        if (listEl) {
            listEl.innerHTML = this.onlineUsers.map(u => 
                `<span class="online-user${u === this.user ? ' me' : ''}">${u}${u === this.user ? ' (나)' : ''}</span>`
            ).join('');
        }
        
        const countEl = document.getElementById('online-count');
        if (countEl) {
            countEl.textContent = this.onlineUsers.length;
        }
    },

    updateLoginButton(loggedIn) {
        const btn = document.getElementById('login-btn');
        if (btn) {
            if (loggedIn) {
                btn.textContent = '🚪 로그아웃';
                btn.classList.add('logged-in');
            } else {
                btn.textContent = '👤 로그인';
                btn.classList.remove('logged-in');
            }
        }
    },

    // 관리자 목록
    admins: ['ndh'],

    updateSyncButton(user) {
        const syncBtn = document.getElementById('sync-btn');
        const adminControls = document.getElementById('admin-controls');
        const userControls = document.getElementById('user-controls');
        
        const isAdmin = user && this.admins.includes(user);
        
        if (syncBtn) {
            syncBtn.style.display = isAdmin ? 'inline-block' : 'none';
        }
        if (adminControls) {
            adminControls.style.display = isAdmin ? 'flex' : 'none';
        }
        if (userControls) {
            userControls.style.display = isAdmin ? 'none' : 'flex';
        }
    },

    updateLockUI(nodeType, nodeId, user) {
        const nodeEl = document.querySelector(`[data-id="${nodeId}"]`);
        if (nodeEl) {
            nodeEl.classList.add('locked');
            nodeEl.setAttribute('data-locked-by', user);
        }
    },

    removeLockUI(nodeType, nodeId) {
        const nodeEl = document.querySelector(`[data-id="${nodeId}"]`);
        if (nodeEl) {
            nodeEl.classList.remove('locked');
            nodeEl.removeAttribute('data-locked-by');
        }
    },

    updateCursorUI(user, position) {
        // 다른 사용자 커서 표시 (선택사항)
    },

    showNotification(message, type = 'info') {
        const container = document.getElementById('notifications') || this.createNotificationContainer();
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        container.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },

    createNotificationContainer() {
        const container = document.createElement('div');
        container.id = 'notifications';
        container.style.cssText = 'position:fixed;top:50px;right:420px;z-index:10000;';
        document.body.appendChild(container);
        return container;
    },

    showChat(user, message) {
        console.log(`[Chat] ${user}: ${message}`);
    },

    // 로그인 모달
    showLoginModal() {
        if (document.getElementById('loginModal')) {
            document.getElementById('loginModal').style.display = 'flex';
            return;
        }
        
        const modalHtml = `
        <div class="modal-overlay active" id="loginModal" style="display:flex;">
            <div class="modal" style="max-width:400px;">
                <div class="modal-header">
                    <span class="modal-title">🔐 Gitea 로그인</span>
                    <button class="modal-close" onclick="Collab.closeLoginModal()">✕</button>
                </div>
                <div class="modal-body">
                    <p style="color:#94a3b8; font-size:12px; margin-bottom:16px;">
                        GAIMSat Gitea 계정으로 로그인하세요.
                    </p>
                    <div class="form-group">
                        <label class="form-label">사용자명</label>
                        <input type="text" class="form-input" id="login-username" placeholder="Gitea 사용자명">
                    </div>
                    <div class="form-group">
                        <label class="form-label">비밀번호</label>
                        <input type="password" class="form-input" id="login-password" placeholder="비밀번호" 
                               onkeypress="if(event.key==='Enter')Collab.doLogin()">
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-cancel" onclick="Collab.closeLoginModal()">취소</button>
                    <button class="btn btn-save" onclick="Collab.doLogin()">🔑 로그인</button>
                </div>
            </div>
        </div>`;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    closeLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) modal.style.display = 'none';
    },

    doLogin() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        
        if (!username || !password) {
            this.showNotification('아이디와 비밀번호를 입력하세요', 'warning');
            return;
        }
        
        this.login(username, password);
    },

    showConflictModal(conflict) {
        const modal = document.getElementById('conflictModal');
        if (!modal) {
            this.createConflictModal();
        }
        
        document.getElementById('conflict-node-id').textContent = conflict.nodeId;
        document.getElementById('conflict-server-data').textContent = JSON.stringify(conflict.serverData, null, 2);
        document.getElementById('conflict-client-data').textContent = JSON.stringify(conflict.clientData, null, 2);
        
        this.currentConflict = conflict;
        
        document.getElementById('conflictModal').style.display = 'flex';
    },

    createConflictModal() {
        const modalHtml = `
        <div class="modal-overlay" id="conflictModal" style="display:none;">
            <div class="modal" style="max-width:800px;">
                <div class="modal-header">
                    <span class="modal-title">⚠️ 충돌 감지</span>
                    <button class="modal-close" onclick="Collab.closeConflictModal()">✕</button>
                </div>
                <div class="modal-body">
                    <p style="color:#f87171;margin-bottom:15px;">
                        <strong id="conflict-node-id"></strong> 항목이 다른 사용자에 의해 수정되었습니다.
                    </p>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;">
                        <div>
                            <div style="color:#94a3b8;font-size:12px;margin-bottom:5px;">서버 버전 (최신)</div>
                            <pre id="conflict-server-data" style="background:#1e293b;padding:10px;border-radius:5px;font-size:11px;max-height:300px;overflow:auto;"></pre>
                        </div>
                        <div>
                            <div style="color:#94a3b8;font-size:12px;margin-bottom:5px;">내 버전</div>
                            <pre id="conflict-client-data" style="background:#1e293b;padding:10px;border-radius:5px;font-size:11px;max-height:300px;overflow:auto;"></pre>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn" onclick="Collab.resolveConflict('server')">서버 버전 사용</button>
                    <button class="btn" onclick="Collab.resolveConflict('client')">내 버전 사용</button>
                    <button class="btn btn-save" onclick="Collab.resolveConflict('merge')">병합</button>
                </div>
            </div>
        </div>`;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    closeConflictModal() {
        document.getElementById('conflictModal').style.display = 'none';
        this.currentConflict = null;
    },

    resolveConflict(resolution) {
        if (!this.currentConflict) return;
        
        let data;
        if (resolution === 'server') {
            data = this.currentConflict.serverData;
        } else if (resolution === 'client') {
            data = this.currentConflict.clientData;
        } else {
            data = { ...this.currentConflict.serverData, ...this.currentConflict.clientData };
        }
        
        if (this.currentConflict.dataType === 'srd') {
            this.srdVersion = this.currentConflict.serverVersion;
            this.updateSRD(this.currentConflict.nodeId, data);
        } else {
            this.toVersion = this.currentConflict.serverVersion;
            this.updateTO(this.currentConflict.nodeId, data);
        }
        
        this.closeConflictModal();
        this.showNotification('충돌 해결됨', 'success');
    }
};

// 로그인 버튼 클릭
function showCollabLogin() {
    if (Collab.authenticated) {
        if (confirm('로그아웃 하시겠습니까?')) {
            Collab.disconnect();
            Collab.updateLoginButton(false);
            Collab.updateSyncButton(null);
            localStorage.removeItem('gaimsat-user');
            Collab.connect();
        }
    } else {
        Collab.showLoginModal();
    }
}

// 동기화 버튼 클릭 (관리자 전용)
function syncToServer() {
    // 권한 체크
    if (!Collab.admins.includes(Collab.user)) {
        Collab.showNotification('관리자만 동기화할 수 있습니다', 'error');
        return;
    }
    
    if (!Collab.authenticated) {
        Collab.showNotification('로그인이 필요합니다', 'warning');
        Collab.showLoginModal();
        return;
    }
    
    // 1차 확인
    if (!confirm('⚠️ 경고: 서버 데이터를 현재 로컬 데이터로 덮어씁니다.\n\n정말 진행하시겠습니까?')) {
        return;
    }
    
    // 2차 비밀번호 확인
    const pwd = prompt('🔐 관리자 비밀번호를 입력하세요:');
    if (pwd !== 'gaimsat2026') {
        Collab.showNotification('비밀번호가 틀렸습니다', 'error');
        return;
    }
    
    // 3차 최종 확인
    const confirmText = prompt('⚠️ 최종 확인: "동기화"를 입력하세요:');
    if (confirmText !== '동기화') {
        Collab.showNotification('동기화가 취소되었습니다', 'info');
        return;
    }
    
    Collab.syncAllData();
}

// 자동 연결
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => Collab.connect(), 500);
});