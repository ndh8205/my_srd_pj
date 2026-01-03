        // ========== SRD 데이터 ==========
        const nodeStyles = {
            root: { color: '#fde047', label: 'MISSION', emphasis: true },
            objective: { color: '#67e8f9', label: 'OBJECTIVE', emphasis: true },
            requirement: { color: '#a5b4fc', label: 'REQ' },
            constraint: { color: '#fda4af', label: 'BARRIER' },
            solution: { color: '#86efac', label: 'SOLUTION' },
            component: { color: '#cbd5e1', label: 'COMPONENT' },
            hardware: { color: '#dc2626', label: '📦 HW', emphasis: true },
            software: { color: '#2563eb', label: '💻 SW', emphasis: true }
        };

        const treeData = {
            id: "M0", type: "root", title: "GAIMSat-1 SSA Mission",
            category: "Mission", status: "Draft", priority: "M",
            focus: "미션 정의",
            fundamental_q: "왜 이 위성을 쏘는가?",
            why_risk: "우주 상황 인식 없이 운용 시 충돌/재진입 위험",
            followon_q: "어떤 능력이 필요한가?",
            resolution: "능동 SSA 기술 실증 + 근접 촬영 수행",
            desc: "능동 우주감시 기술 실증 및 근접 관측 수행",
            children: [
                { 
                    id: "OBJ-1", type: "objective", title: "우주 물체 광학 탐지 및 식별",
                    category: "SSA", status: "Draft", priority: "M",
                    focus: "탐지/식별 목표",
                    fundamental_q: "어떤 목표를 달성해야 하는가?",
                    why_risk: "비협조 물체 식별 불가 시 SSA 목적 달성 실패",
                    followon_q: "어떤 광학 성능이 필요한가?",
                    resolution: "SNR>10, GSD<1m 광학계 + AI 탐지",
                    desc: "비협조 우주물체 탐지, 추적, 근접 촬영",
                    toKeywords: ["광학", "카메라", "센서", "탐지", "영상", "해상도"],
                    children: [
                        { 
                            id: "REQ-OPT", type: "requirement", title: "광학계 감도/해상도",
                            category: "SSA", status: "Draft", priority: "M",
                            fundamental_q: "어떤 광학 성능이 필요한가?",
                            why_risk: "광학 성능 미달 시 타겟 식별 불가",
                            resolution: "SNR>10, GSD<1m @ 100m 달성",
                            shall: "The system shall achieve SNR > 10 and GSD < 1m at 100m range",
                            desc: "SNR > 10, GSD < 1m @ 100m",
                            threshold: "10", objective: "15", unit: "SNR", ver: "T",
                            toKeywords: ["광학", "해상도", "센서", "SSA", "NAV", "TO-001", "TO-002"],
                            children: [
                                { id: "HW-CAM", type: "hardware", title: "SSA Optical Payload", 
                                  category: "SSA", status: "Draft", priority: "M",
                                  fundamental_q: "어떤 카메라를 선정하는가?",
                                  why_risk: "카메라 선정 오류 시 광학 성능 미달",
                                  resolution: "고해상도 CMOS + 망원 렌즈",
                                  ver: "T", desc: "고해상도 SSA 이미저",
                                  owner: "광학팀",
                                  actions: [
                                      { task: "카메라 후보 선정", status: "WIP" },
                                      { task: "렌즈 광학 설계", status: "TODO" },
                                      { task: "열진공 시험 계획", status: "TODO" }
                                  ],
                                  toKeywords: ["TO-004", "TO-005", "TO-006"] },
                                { 
                                    id: "REQ-STABLE", type: "requirement", title: "정밀 지향 및 추적",
                                    category: "AOCS", status: "Draft", priority: "M",
                                    fundamental_q: "어떻게 지향을 유지하는가?",
                                    why_risk: "지향 불안정 시 이미지 블러",
                                    resolution: "고정밀 ADCS + 진동 저감",
                                    shall: "The system shall maintain pointing < 0.01° and stability < 10 arcsec",
                                    desc: "Pointing < 0.01°, Stability < 10 arcsec",
                                    threshold: "0.01", objective: "0.005", unit: "deg", ver: "T",
                                    toKeywords: ["ADCS", "지향", "안정", "Star Tracker", "RW", "TO-011"],
                                    children: [
                                        { id: "HW-ADCS", type: "hardware", title: "High-Perf ADCS", 
                                          category: "AOCS", status: "Draft", priority: "M",
                                          fundamental_q: "어떤 ADCS 구성을 쓰나?",
                                          why_risk: "ADCS 선정 오류 시 지향 정밀도 미달",
                                          resolution: "Momentum Space 3-axis + Star Tracker",
                                          ver: "A", desc: "Momentum Space 3-axis ADCS",
                                          owner: "AOCS팀",
                                          actions: [
                                              { task: "Momentum Space 발주", status: "TODO" },
                                              { task: "Star Tracker 선정", status: "WIP" },
                                              { task: "RW 토크 검증", status: "TODO" }
                                          ],
                                          toKeywords: ["TO-008", "TO-011", "TO-012"] }
                                    ]
                                }
                            ]
                        },
                        { 
                            id: "BAR-DATA", type: "constraint", title: "데이터 효율성 문제",
                            category: "C&DH", status: "Draft", priority: "S",
                            fundamental_q: "데이터 다운링크를 어떻게 해결하나?",
                            why_risk: "다운링크 제약 시 미션 데이터 손실",
                            resolution: "온보드 AI 처리로 데이터 절감",
                            desc: "다운링크 제약, 저장 한계",
                            toKeywords: ["데이터", "통신", "전송", "저장", "압축"],
                            children: [
                                { 
                                    id: "SOL-AI", type: "solution", title: "Smart SSA (On-board AI)",
                                    category: "C&DH", status: "Draft", priority: "M",
                                    fundamental_q: "어떤 온보드 처리가 필요한가?",
                                    why_risk: "처리 불가 시 실시간 탐지 실패",
                                    resolution: "FPGA 기반 영상처리 + AI 추론",
                                    desc: "온보드 탐지/추적으로 데이터 절감", ver: "D",
                                    toKeywords: ["FPGA", "영상처리", "AI", "온보드", "자율"],
                                    children: [
                                        { 
                                            id: "HW-GPU", type: "hardware", title: "Xiphos Q8S", 
                                            category: "C&DH", status: "Draft", priority: "M",
                                            fundamental_q: "어떤 OBC/연산 플랫폼을 쓰나?",
                                            why_risk: "연산 플랫폼 선정 오류 시 AI 처리 불가",
                                            resolution: "Xiphos Q8S (Zynq FPGA + ARM)",
                                            ver: "T", desc: "Zynq FPGA + ARM OBC",
                                            owner: "C&DH팀",
                                            actions: [
                                                { task: "Q8S 발주/수령", status: "Done" },
                                                { task: "BSP 포팅", status: "WIP" },
                                                { task: "cFS 통합", status: "TODO" }
                                            ],
                                            toKeywords: ["Q8S", "FPGA", "OBC", "처리", "TO-019", "TO-023"],
                                            children: [
                                                { 
                                                    id: "BAR-THERM", type: "constraint", title: "고발열/전력 제약",
                                                    category: "TCS", status: "Draft", priority: "S",
                                                    fundamental_q: "발열과 전력을 어떻게 관리하나?",
                                                    why_risk: "열관리 실패 시 시스템 오동작",
                                                    resolution: "방열판 + 전력 스케줄링",
                                                    desc: "5W 상시, 열관리 필수",
                                                    threshold: "5", unit: "W",
                                                    toKeywords: ["열", "전력", "방열", "EPS", "TO-019", "TO-020"],
                                                    children: [
                                                        { id: "SOL-INFRA", type: "solution", title: "Robust Bus System", 
                                                          category: "TCS", status: "Draft", priority: "S",
                                                          ver: "A", desc: "전력/열 마진 설계" }
                                                    ]
                                                }
                                            ]
                                        },
                                        {
                                            id: "SW-SSA", type: "software", title: "ssa_app (cFS)",
                                            category: "C&DH", status: "Draft", priority: "M",
                                            fundamental_q: "SSA 처리 SW를 어떻게 구현하나?",
                                            why_risk: "SW 미구현 시 자율 탐지 불가",
                                            resolution: "cFS 기반 ssa_app 개발",
                                            ver: "D", desc: "탐지/추적 알고리즘 cFS App",
                                            framework: "cFS",
                                            owner: "SW팀",
                                            actions: [
                                                { task: "탐지 알고리즘 구현", status: "WIP" },
                                                { task: "추적 로직 개발", status: "TODO" },
                                                { task: "FPGA 가속 포팅", status: "TODO" },
                                                { task: "단위 테스트", status: "TODO" }
                                            ],
                                            toKeywords: ["AI", "탐지", "추적", "cFS"]
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                },
                { 
                    id: "OBJ-2", type: "objective", title: "능동적 궤도 대응",
                    category: "MAN", status: "Draft", priority: "M",
                    focus: "기동/접근 능력",
                    fundamental_q: "어떻게 접근할 것인가?",
                    why_risk: "기동 불가 시 목표 관측 기회 상실",
                    followon_q: "얼마나 기동할 수 있어야 하는가?",
                    resolution: "ECSP로 ΔV>50m/s 확보 + RCS 자세제어",
                    desc: "자율 랑데뷰 및 근접 운용",
                    toKeywords: ["추진", "궤도", "접근", "기동", "RCS"],
                    children: [
                        { 
                            id: "REQ-MAN", type: "requirement", title: "궤도 천이 능력 (ΔV)",
                            category: "PROP", status: "Draft", priority: "M",
                            fundamental_q: "얼마나 기동할 수 있어야 하는가?",
                            why_risk: "ΔV 부족 시 타겟 접근 불가",
                            resolution: "ECSP로 50m/s 이상 확보",
                            shall: "The system shall provide ΔV > 50 m/s with multiple maneuver capability",
                            desc: "ΔV > 50 m/s, 다회 기동",
                            threshold: "50", objective: "70", unit: "m/s", ver: "T",
                            toKeywords: ["ECSP", "추진", "ΔV", "기동", "TO-003"],
                            children: [
                                { 
                                    id: "HW-THR", type: "hardware", title: "ECSP Thruster System", 
                                    category: "PROP", status: "Draft", priority: "M",
                                    fundamental_q: "어떤 추진 시스템을 쓸 것인가?",
                                    why_risk: "추진 선택 오류 시 ΔV/질량 목표 미달",
                                    resolution: "ECSP (궤도천이 + RCS 겸용)",
                                    ver: "T", desc: "전기화학 고체추진 - 궤도기동/자세제어 겸용",
                                    owner: "추진팀",
                                    actions: [
                                        { task: "Procion 계약/발주", status: "WIP" },
                                        { task: "추력 시험 계획", status: "TODO" },
                                        { task: "RCS 배치 최적화", status: "Done" },
                                        { task: "Range Safety 문서", status: "TODO" }
                                    ],
                                    toKeywords: ["ECSP", "추력", "추진", "점화", "RCS", "TO-004", "TO-018"],
                                    children: [
                                        { 
                                            id: "REQ-SAFE", type: "constraint", title: "Range Safety 준수",
                                            category: "PROP", status: "Draft", priority: "M",
                                            fundamental_q: "발사장 안전 요구를 어떻게 충족하나?",
                                            why_risk: "안전 미충족 시 발사 불허",
                                            resolution: "비폭발 설계 + 3-inhibit",
                                            shall: "The system shall comply with range safety requirements",
                                            desc: "비폭발 설계, 안전 인터록", ver: "I",
                                            toKeywords: ["안전", "Range", "분리"],
                                            children: [
                                                { id: "SOL-INHIBIT", type: "solution", title: "Non-Explosive Design", 
                                                  category: "PROP", status: "Draft", priority: "M",
                                                  ver: "I", desc: "기계식 안전장치, 3-inhibit" }
                                            ]
                                        }
                                    ]
                                },
                                {
                                    id: "SW-GNC", type: "software", title: "gnc_app (cFS)",
                                    category: "GNC", status: "Draft", priority: "M",
                                    fundamental_q: "GNC SW를 어떻게 구현하나?",
                                    why_risk: "GNC 미구현 시 자율 기동 불가",
                                    resolution: "cFS 기반 gnc_app 개발",
                                    ver: "D", desc: "궤도 기동 계획/실행 cFS App",
                                    framework: "cFS",
                                    owner: "GNC팀",
                                    actions: [
                                        { task: "기동 계획 알고리즘", status: "TODO" },
                                        { task: "추력기 명령 인터페이스", status: "TODO" },
                                        { task: "안전 모드 로직", status: "TODO" }
                                    ],
                                    toKeywords: ["GNC", "기동", "cFS"]
                                }
                            ]
                        },
                        { 
                            id: "REQ-NAV", type: "requirement", title: "상대 항법 정밀도",
                            category: "NAV", status: "Draft", priority: "M",
                            fundamental_q: "타겟 위치를 어떻게 알아내는가?",
                            why_risk: "항법 정밀도 미달 시 충돌/미션 실패",
                            resolution: "영상 기반 MSCKF + IMU 융합",
                            shall: "The system shall achieve relative navigation accuracy < 1m at 100m range",
                            desc: "< 1m @ 100m range",
                            threshold: "1", objective: "0.5", unit: "m", ver: "A",
                            toKeywords: ["항법", "MSCKF", "센서퓨전", "상대", "TO-014"],
                            children: [
                                { id: "HW-NAVSEN", type: "hardware", title: "NAV Camera + IMU", 
                                  category: "NAV", status: "Draft", priority: "M",
                                  fundamental_q: "어떤 센서 조합이 필요한가?",
                                  why_risk: "센서 선정 오류 시 정밀도 미달",
                                  resolution: "광각 카메라 + MEMS IMU",
                                  ver: "T", desc: "영상 기반 상대 항법 센서",
                                  owner: "GNC팀",
                                  actions: [
                                      { task: "NAV 카메라 선정", status: "WIP" },
                                      { task: "IMU 선정", status: "Done" },
                                      { task: "캘리브레이션 절차", status: "TODO" }
                                  ],
                                  toKeywords: ["TO-001", "TO-002"] },
                                { id: "SW-NAV", type: "software", title: "nav_app (cFS)",
                                  category: "NAV", status: "Draft", priority: "M",
                                  fundamental_q: "항법 SW를 어떻게 구현하나?",
                                  why_risk: "항법 SW 미구현 시 자율 접근 불가",
                                  resolution: "cFS 기반 MSCKF 구현",
                                  ver: "D", desc: "MSCKF 기반 상대 항법 cFS App",
                                  framework: "cFS",
                                  owner: "GNC팀",
                                  actions: [
                                      { task: "MSCKF 알고리즘 구현", status: "WIP" },
                                      { task: "센서 융합 로직", status: "TODO" },
                                      { task: "필터 튜닝", status: "TODO" },
                                      { task: "HIL 검증", status: "TODO" }
                                  ],
                                  toKeywords: ["MSCKF", "항법", "cFS", "TO-014"] }
                            ]
                        }
                    ]
                }
            ]
        };

        // 클러스터 색상
        const clusterColors = {
            'C1': { hex: '#f472b6', rgb: 0xf472b6, name: '탐지-항법-제어' },
            'C2': { hex: '#fb923c', rgb: 0xfb923c, name: '추진-전력-열' },
            'C3': { hex: '#a78bfa', rgb: 0xa78bfa, name: '센서배치-구조' },
            'C4': { hex: '#2dd4bf', rgb: 0x2dd4bf, name: '통신-자율성' },
            'C5': { hex: '#94a3b8', rgb: 0x94a3b8, name: '신뢰성-검증' },
            'C6': { hex: '#60a5fa', rgb: 0x60a5fa, name: '목표접근' },
            '-': { hex: '#475569', rgb: 0x475569, name: '미분류' }
        };

        // ========== TRADE-OFF 데이터 (340개) ==========
        const toData = [
            // A. 미션/운용 (TO-001 ~ TO-032)
            { id: "TO-001", area: "미션/운용", subarea: "탐색", title: "NAV Camera FOV↔해상도", tradeoff: "광시야(탐색용이) ↔ 협시야(해상도)", related: "ADCS, 항법, 광학", connections: 18, cluster: "C1", status: "TBD", priority: "Phase2", timing: "PDR전", note: "핵심허브" },
            { id: "TO-002", area: "미션/운용", subarea: "탐색", title: "NAV Camera 감도↔프레임레이트", tradeoff: "고감도(암물체) ↔ 고프레임(추적)", related: "영상항법, FPGA", connections: 8, cluster: "C1", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-003", area: "미션/운용", subarea: "TLE", title: "TLE 정밀도", tradeoff: "공개TLE(무료) ↔ 상용(정밀)", related: "탐색FOV, 운용", connections: 5, cluster: "C6", status: "TBD", priority: "Phase1", timing: "PDR전", note: "" },
            { id: "TO-004", area: "미션/운용", subarea: "SSA Imager", title: "SSA Imager 고정↔짐벌", tradeoff: "고정(단순) ↔ 짐벌(유연)", related: "ADCS, 구조", connections: 7, cluster: "C1", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-005", area: "미션/운용", subarea: "카메라", title: "카메라 수", tradeoff: "단일(단순) ↔ 다중(중복)", related: "질량, 전력", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-006", area: "미션/운용", subarea: "배치", title: "카메라 장착면", tradeoff: "+X(전방) ↔ 타면", related: "자세기동, 태양회피", connections: 6, cluster: "C3", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-007", area: "미션/운용", subarea: "배치", title: "시야 중첩↔간섭", tradeoff: "중첩(커버) ↔ 분리(간섭회피)", related: "구조", connections: 4, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-008", area: "미션/운용", subarea: "배치", title: "Star Tracker 배치", tradeoff: "Sun exclusion ↔ 시야확보", related: "ADCS가용성", connections: 6, cluster: "C3", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-009", area: "미션/운용", subarea: "배치", title: "안테나 배치", tradeoff: "통신지향 ↔ 센서간섭", related: "링크버짓", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-010", area: "미션/운용", subarea: "배치", title: "태양전지 배치", tradeoff: "발전량 ↔ 센서시야간섭", related: "EPS, 열설계", connections: 6, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-011", area: "미션/운용", subarea: "ADCS성능", title: "지향 정밀도", tradeoff: "정밀도 ↔ 안정화시간", related: "촬영기회", connections: 9, cluster: "C1", status: "TBD", priority: "Phase2", timing: "PDR전", note: "주요허브" },
            { id: "TO-012", area: "미션/운용", subarea: "ADCS성능", title: "슬루율", tradeoff: "빠른기동 ↔ 진동/잔동", related: "이미지품질", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-013", area: "미션/운용", subarea: "ADCS성능", title: "모드 전환", tradeoff: "탐색모드 ↔ 추적모드", related: "SW복잡도", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-014", area: "미션/운용", subarea: "ADCS성능", title: "센서 퓨전", tradeoff: "정밀도 ↔ 연산부하", related: "C&DH처리량", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-015", area: "미션/운용", subarea: "추진", title: "ΔV 예산", tradeoff: "접근횟수 ↔ 수명", related: "임무기회", connections: 8, cluster: "C2", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-016", area: "미션/운용", subarea: "추진", title: "추력 크기", tradeoff: "기동시간 ↔ 정밀도", related: "근접안전", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-017", area: "미션/운용", subarea: "추진", title: "ECSP 점화", tradeoff: "연속 ↔ 펄스", related: "제어정밀도", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-018", area: "미션/운용", subarea: "추진", title: "추력기 배치", tradeoff: "CoM정렬 ↔ 구조제약", related: "자세교란", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-019", area: "미션/운용", subarea: "전력", title: "FPGA 연산부하", tradeoff: "처리량 ↔ 발열/전력", related: "열설계, 배터리", connections: 8, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "주요허브" },
            { id: "TO-020", area: "미션/운용", subarea: "전력", title: "피크 전력", tradeoff: "동시운용 ↔ 순차운용", related: "운용시나리오", connections: 7, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-021", area: "미션/운용", subarea: "전력", title: "배터리 용량", tradeoff: "일식대응 ↔ 질량", related: "질량예산", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-022", area: "미션/운용", subarea: "전력", title: "태양전지 면적", tradeoff: "발전량 ↔ 전개복잡도", related: "신뢰성", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-023", area: "미션/운용", subarea: "데이터", title: "온보드 처리", tradeoff: "전송량↓ ↔ 연산↑", related: "전력, C&DH", connections: 7, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-024", area: "미션/운용", subarea: "데이터", title: "저장 용량", tradeoff: "버퍼 ↔ 질량/전력", related: "다운링크빈도", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-025", area: "미션/운용", subarea: "데이터", title: "S-band 속도", tradeoff: "데이터량 ↔ 안테나/전력", related: "링크버짓", connections: 6, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-026", area: "미션/운용", subarea: "데이터", title: "지상국 패스", tradeoff: "자율운용 ↔ 지상의존", related: "SW복잡도", connections: 6, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-027", area: "미션/운용", subarea: "열", title: "FPGA 방열", tradeoff: "성능유지 ↔ 열집중", related: "듀티제한", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-028", area: "미션/운용", subarea: "열", title: "카메라 냉각", tradeoff: "암전류 ↔ 히터전력", related: "센서성능", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-029", area: "미션/운용", subarea: "열", title: "패시브↔액티브", tradeoff: "단순 ↔ 성능", related: "질량, 신뢰성", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-030", area: "미션/운용", subarea: "접근전략", title: "빠른접근↔안전마진", tradeoff: "속도 ↔ 충돌위험", related: "ΔV, 제어", connections: 7, cluster: "C6", status: "TBD", priority: "Phase1", timing: "PDR전", note: "" },
            { id: "TO-031", area: "미션/운용", subarea: "촬영", title: "촬영 타이밍", tradeoff: "조명최적 ↔ 기회빈도", related: "궤도역학", connections: 5, cluster: "C6", status: "TBD", priority: "Phase2", timing: "CDR전", note: "" },
            { id: "TO-032", area: "미션/운용", subarea: "자율성", title: "자율성 수준", tradeoff: "지상개입 ↔ 온보드판단", related: "SW, 검증복잡도", connections: 7, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            // B~D (TO-033 ~ TO-058)
            { id: "TO-033", area: "항법", subarea: "MSCKF", title: "MSCKF 복잡도", tradeoff: "정밀도 ↔ 연산량", related: "C&DH, 전력", connections: 8, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "주요허브" },
            { id: "TO-034", area: "항법", subarea: "FPGA", title: "FPGA 리소스 할당", tradeoff: "정확도 ↔ 추론속도", related: "활용률", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-035", area: "항법", subarea: "센서퓨전", title: "센서퓨전 주기", tradeoff: "갱신률 ↔ 지연", related: "제어안정성", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-036", area: "항법", subarea: "자율", title: "자율판단 범위", tradeoff: "자율성 ↔ 검증복잡도", related: "안전성", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-037", area: "항법", subarea: "FSW", title: "cFS 커스텀", tradeoff: "유연성 ↔ 검증부담", related: "일정", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-038", area: "신뢰성", subarea: "고장", title: "단일점 고장", tradeoff: "중복화 ↔ 질량/비용", related: "시스템전체", connections: 10, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "핵심허브" },
            { id: "TO-039", area: "신뢰성", subarea: "센서", title: "센서 백업", tradeoff: "이중화 ↔ 복잡도", related: "ADCS, 항법", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-040", area: "신뢰성", subarea: "모드", title: "세이프모드", tradeoff: "보수적 ↔ 임무손실", related: "운용", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-041", area: "인터페이스", subarea: "버스", title: "버스 표준", tradeoff: "범용(CAN) ↔ 고속(SpaceWire)", related: "데이터량, 비용", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-042", area: "인터페이스", subarea: "페이로드", title: "페이로드-버스", tradeoff: "통합 ↔ 분리", related: "개발독립성", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-043", area: "인터페이스", subarea: "커넥터", title: "커넥터 수", tradeoff: "통합 ↔ 분리", related: "조립성, 신뢰성", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-044", area: "인터페이스", subarea: "분리", title: "분리 시퀀스", tradeoff: "빠른전개 ↔ 안전대기", related: "초기운용", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-045", area: "인터페이스", subarea: "수납", title: "수납 형상", tradeoff: "6U규격 ↔ 확장구조", related: "발사체I/F", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-046", area: "인터페이스", subarea: "진동", title: "진동 설계", tradeoff: "마진 ↔ 질량", related: "구조", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-047", area: "환경", subarea: "궤도", title: "궤도 고도", tradeoff: "수명 ↔ 접근성", related: "ΔV, 드래그", connections: 5, cluster: "-", status: "확정", priority: "-", timing: "-", note: "530km SSO" },
            { id: "TO-048", area: "환경", subarea: "방사선", title: "방사선 차폐", tradeoff: "신뢰성 ↔ 질량", related: "전자부품선정", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-049", area: "환경", subarea: "PMD", title: "PMD (궤도이탈)", tradeoff: "규정준수 ↔ ΔV예산", related: "추진", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-050", area: "지상", subarea: "지상국", title: "지상국 수", tradeoff: "접촉빈도 ↔ 비용", related: "자율성요구", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-051", area: "지상", subarea: "관제", title: "관제 자동화", tradeoff: "인력 ↔ SW개발", related: "운용비용", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-052", area: "지상", subarea: "TLE", title: "TLE 소스", tradeoff: "공개(무료) ↔ 상용(정밀)", related: "항법정확도", connections: 5, cluster: "C6", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-053", area: "안전", subarea: "Range", title: "Range Safety", tradeoff: "안전마진 ↔ 성능제약", related: "추진설계", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-054", area: "안전", subarea: "충돌", title: "충돌회피", tradeoff: "보수적기동 ↔ ΔV소모", related: "운용", connections: 6, cluster: "C6", status: "TBD", priority: "Phase2", timing: "CDR전", note: "" },
            { id: "TO-055", area: "안전", subarea: "데브리", title: "데브리 생성방지", tradeoff: "설계복잡도 ↔ 규제준수", related: "PMD", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-056", area: "검증", subarea: "HWIL", title: "HWIL 범위", tradeoff: "충실도 ↔ 비용/일정", related: "일정", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-057", area: "검증", subarea: "환경시험", title: "환경시험 수준", tradeoff: "Qual ↔ Proto", related: "비용", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-058", area: "검증", subarea: "SW", title: "SW 검증", tradeoff: "커버리지 ↔ 일정", related: "품질", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            // E. ADCS (TO-059 ~ TO-130)
            { id: "TO-059", area: "ADCS", subarea: "아키텍처", title: "ADCS 아키텍처", tradeoff: "통합 ↔ 분산", related: "버스I/F", connections: 6, cluster: "C1", status: "확정", priority: "-", timing: "-", note: "통합선택" },
            { id: "TO-060", area: "ADCS", subarea: "센서", title: "Sun Sensor 수", tradeoff: "커버리지 ↔ 비용", related: "세이프모드", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-061", area: "ADCS", subarea: "센서", title: "Magnetometer 수", tradeoff: "정확도 ↔ 비용", related: "교정", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-062", area: "ADCS", subarea: "센서", title: "Star Tracker 수", tradeoff: "가용성 ↔ 비용", related: "시야", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-063", area: "ADCS", subarea: "센서", title: "IMU 등급", tradeoff: "정밀도 ↔ 비용/전력", related: "항법", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-064", area: "ADCS", subarea: "알고리즘", title: "자세결정 알고리즘", tradeoff: "EKF ↔ UKF ↔ 상보필터", related: "연산량", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-065", area: "ADCS", subarea: "알고리즘", title: "제어 알고리즘", tradeoff: "PD ↔ LQR ↔ MPC", related: "연산량, 성능", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-066", area: "ADCS", subarea: "모드", title: "Safe Mode", tradeoff: "Sun-pointing ↔ B-dot", related: "전력안전", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-067", area: "ADCS", subarea: "모드", title: "Detumble 시간", tradeoff: "빠른안정 ↔ 전력소모", related: "MTQ크기", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-068", area: "ADCS", subarea: "기동", title: "슬루기동 프로파일", tradeoff: "시간최적 ↔ 연료최적", related: "RW 포화", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-069", area: "ADCS", subarea: "기동", title: "대각기동 허용", tradeoff: "효율 ↔ 제약조건", related: "태양회피", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-070", area: "ADCS", subarea: "언로딩", title: "RW 언로딩 주기", tradeoff: "빈도 ↔ RCS소모", related: "추진예산", connections: 7, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-071", area: "ADCS", subarea: "언로딩", title: "MTQ↔RCS 언로딩", tradeoff: "무소모 ↔ 빠름", related: "RW포화", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-072", area: "ADCS", subarea: "정밀도", title: "Pointing 정밀도", tradeoff: "성능 ↔ 센서/액추에이터", related: "임무요구", connections: 8, cluster: "C1", status: "TBD", priority: "Phase2", timing: "PDR전", note: "주요허브" },
            { id: "TO-073", area: "ADCS", subarea: "정밀도", title: "Stability 정밀도", tradeoff: "성능 ↔ jitter관리", related: "영상품질", connections: 7, cluster: "C1", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-074", area: "ADCS", subarea: "정밀도", title: "Knowledge 정밀도", tradeoff: "성능 ↔ 센서비용", related: "Star Tracker", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-075", area: "ADCS", subarea: "교란", title: "Jitter 관리", tradeoff: "수동감쇠 ↔ 능동제어", related: "구조설계", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-076", area: "ADCS", subarea: "교란", title: "Thruster 교란보상", tradeoff: "사전모델 ↔ 실시간추정", related: "제어복잡도", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-077", area: "ADCS", subarea: "ST", title: "ST FOV", tradeoff: "감도 ↔ 별카탈로그", related: "가용성", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-078", area: "ADCS", subarea: "ST", title: "ST 갱신률", tradeoff: "정밀도 ↔ 전력", related: "자세결정", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-079", area: "ADCS", subarea: "ST", title: "ST Lost-in-Space", tradeoff: "속도 ↔ 정확도", related: "초기포획", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-080", area: "ADCS", subarea: "Sun", title: "Sun Sensor 배치", tradeoff: "4π커버 ↔ 비용", related: "Safe mode", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-081", area: "ADCS", subarea: "Sun", title: "Sun Exclusion 각도", tradeoff: "여유 ↔ 운용제약", related: "ST, 카메라", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-082", area: "ADCS", subarea: "Mag", title: "Magnetometer 교정", tradeoff: "정밀도 ↔ 복잡도", related: "MTQ효율", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-083", area: "ADCS", subarea: "GPS", title: "GPS 사용여부", tradeoff: "절대위치 ↔ 비용/전력", related: "궤도결정", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-084", area: "ADCS", subarea: "GPS", title: "GPS 안테나", tradeoff: "감도 ↔ 배치제약", related: "시야", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-085", area: "ADCS", subarea: "SW", title: "ADCS SW 플랫폼", tradeoff: "자체개발 ↔ 구매", related: "비용, 일정", connections: 5, cluster: "C1", status: "확정", priority: "-", timing: "-", note: "MomentumSpace" },
            { id: "TO-086", area: "ADCS", subarea: "SW", title: "ADCS 갱신주기", tradeoff: "성능 ↔ 연산부하", related: "C&DH", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-087", area: "ADCS", subarea: "SW", title: "ADCS-FSW 인터페이스", tradeoff: "통합 ↔ 분리", related: "개발효율", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-088", area: "ADCS", subarea: "시험", title: "ADCS HWIL", tradeoff: "충실도 ↔ 비용", related: "검증신뢰도", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-089", area: "ADCS", subarea: "시험", title: "Air-bearing 시험", tradeoff: "1축 ↔ 3축", related: "검증범위", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-090", area: "ADCS", subarea: "시험", title: "Star Tracker 검증", tradeoff: "야외 ↔ 실내모사", related: "비용, 정확도", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-091", area: "근접운용", subarea: "접근", title: "최소 접근거리", tradeoff: "해상도 ↔ 안전", related: "충돌위험", connections: 12, cluster: "C6", status: "TBD", priority: "Phase1", timing: "PDR전", note: "핵심허브" },
            { id: "TO-092", area: "근접운용", subarea: "접근", title: "접근 속도", tradeoff: "시간 ↔ 안전마진", related: "ΔV", connections: 7, cluster: "C6", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-093", area: "근접운용", subarea: "접근", title: "접근 각도", tradeoff: "조명조건 ↔ 궤도제약", related: "촬영품질", connections: 6, cluster: "C6", status: "TBD", priority: "Phase2", timing: "CDR전", note: "" },
            { id: "TO-094", area: "근접운용", subarea: "기동", title: "Keep-out zone", tradeoff: "안전 ↔ 임무제약", related: "자율판단", connections: 6, cluster: "C6", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-095", area: "근접운용", subarea: "기동", title: "CAM (충돌회피)", tradeoff: "자율 ↔ 지상확인", related: "대응시간", connections: 7, cluster: "C6", status: "TBD", priority: "Phase2", timing: "CDR전", note: "" },
            { id: "TO-096", area: "근접운용", subarea: "기동", title: "Safe Hold 조건", tradeoff: "민감도 ↔ 임무연속", related: "이상감지", connections: 5, cluster: "C6", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-097", area: "근접운용", subarea: "항법", title: "상대항법 센서", tradeoff: "카메라 ↔ LiDAR", related: "비용, 정밀도", connections: 7, cluster: "C1", status: "확정", priority: "-", timing: "-", note: "카메라기반" },
            { id: "TO-098", area: "근접운용", subarea: "항법", title: "항법 갱신률", tradeoff: "정밀도 ↔ 연산", related: "제어안정성", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-099", area: "근접운용", subarea: "항법", title: "형상 추정", tradeoff: "온보드 ↔ 지상처리", related: "자율성", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-100", area: "근접운용", subarea: "항법", title: "조명 적응", tradeoff: "HDR ↔ 단일노출", related: "영상처리", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-101", area: "근접운용", subarea: "자율", title: "자율 판단 범위", tradeoff: "자율성 ↔ 위험", related: "SW복잡도", connections: 6, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-102", area: "근접운용", subarea: "자율", title: "지상 개입 주기", tradeoff: "안전 ↔ 대응지연", related: "링크가용성", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-103", area: "근접운용", subarea: "자율", title: "이상 감지 민감도", tradeoff: "안전 ↔ 오경보", related: "운용효율", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-104", area: "근접운용", subarea: "촬영", title: "촬영 해상도", tradeoff: "품질 ↔ 거리제약", related: "렌즈설계", connections: 6, cluster: "C6", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-105", area: "근접운용", subarea: "촬영", title: "촬영 주기", tradeoff: "데이터양 ↔ 커버리지", related: "저장, 전송", connections: 5, cluster: "C6", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-106", area: "근접운용", subarea: "촬영", title: "동영상↔정지화상", tradeoff: "연속성 ↔ 해상도", related: "데이터량", connections: 5, cluster: "C6", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-107", area: "근접운용", subarea: "타겟", title: "타겟 협조성", tradeoff: "협조(ID) ↔ 비협조", related: "항법복잡도", connections: 5, cluster: "C6", status: "TBD", priority: "Phase1", timing: "PDR전", note: "" },
            { id: "TO-108", area: "근접운용", subarea: "타겟", title: "타겟 크기범위", tradeoff: "대형위성 ↔ 소형데브리", related: "센서설계", connections: 5, cluster: "C6", status: "TBD", priority: "Phase1", timing: "PDR전", note: "" },
            { id: "TO-109", area: "근접운용", subarea: "통신", title: "근접중 통신", tradeoff: "실시간 ↔ 저장후전송", related: "링크버짓", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-110", area: "근접운용", subarea: "법률", title: "접근 허가", tradeoff: "사전조율 ↔ 국제규범", related: "법적이슈", connections: 4, cluster: "-", status: "TBD", priority: "Phase1", timing: "PDR전", note: "" },
            { id: "TO-111", area: "RW", subarea: "선정", title: "RW 제조사", tradeoff: "비용 ↔ 성능/신뢰성", related: "공급망", connections: 6, cluster: "C1", status: "확정", priority: "-", timing: "-", note: "MomentumSpace" },
            { id: "TO-112", area: "RW", subarea: "선정", title: "RW 모멘텀 용량", tradeoff: "크기 ↔ 교란내성", related: "언로딩주기", connections: 7, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-113", area: "RW", subarea: "선정", title: "Momentum 단일공급", tradeoff: "통합 ↔ 위험분산", related: "조달", connections: 10, cluster: "C1", status: "확정", priority: "-", timing: "-", note: "핵심허브" },
            { id: "TO-114", area: "RW", subarea: "토크", title: "RW 토크 크기", tradeoff: "기동속도 ↔ 전력", related: "슬루성능", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-115", area: "RW", subarea: "토크", title: "RW Max RPM", tradeoff: "용량 ↔ jitter", related: "진동", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-116", area: "RW", subarea: "토크", title: "RW 바이어스 속도", tradeoff: "zero-crossing회피 ↔ 복잡도", related: "jitter", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-117", area: "RW", subarea: "배치", title: "RW 배치각", tradeoff: "효율 ↔ 중복성", related: "토크분배", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-118", area: "RW", subarea: "배치", title: "RW CoM 정렬", tradeoff: "교란최소 ↔ 공간제약", related: "구조", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-119", area: "RW", subarea: "수량", title: "RW 수량 3축/4축", tradeoff: "중복성 ↔ 비용/질량", related: "FDIR", connections: 12, cluster: "C1", status: "확정", priority: "-", timing: "-", note: "핵심허브" },
            { id: "TO-120", area: "RW", subarea: "I/F", title: "RW 인터페이스", tradeoff: "CAN ↔ RS-422", related: "ADCS버스", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-121", area: "MTQ", subarea: "선정", title: "MTQ 제조사", tradeoff: "비용 ↔ 성능", related: "공급망", connections: 4, cluster: "C1", status: "확정", priority: "-", timing: "-", note: "SSTL" },
            { id: "TO-122", area: "MTQ", subarea: "성능", title: "MTQ 다이폴모멘트", tradeoff: "토크 ↔ 전력/질량", related: "Detumble", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-123", area: "MTQ", subarea: "배치", title: "MTQ 축 배치", tradeoff: "3축직교 ↔ 비직교", related: "제어복잡도", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-124", area: "MTQ", subarea: "용도", title: "MTQ 용도", tradeoff: "Detumble전용 ↔ 언로딩겸용", related: "RCS예산", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-125", area: "MTQ", subarea: "간섭", title: "MTQ-센서 간섭", tradeoff: "동시운용 ↔ 순차운용", related: "Magnetometer", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-126", area: "ADCS", subarea: "모드전환", title: "모드전환 조건", tradeoff: "자동 ↔ 지상확인", related: "운용유연성", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-127", area: "ADCS", subarea: "캘리브", title: "온궤도 캘리브", tradeoff: "정밀도 ↔ 복잡도", related: "센서정렬", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-128", area: "ADCS", subarea: "FDIR", title: "ADCS FDIR 전략", tradeoff: "자율복구 ↔ 지상개입", related: "가용성", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-129", area: "RCS", subarea: "용도", title: "RCS 다목적", tradeoff: "자세+궤도 ↔ 자세전용", related: "추진예산", connections: 14, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "핵심허브" },
            { id: "TO-130", area: "RCS", subarea: "선정", title: "RCS 추력크기", tradeoff: "제어정밀도 ↔ 응답속도", related: "MIB", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            // F~H. RCS/추진/ECSP (TO-131 ~ TO-200)
            { id: "TO-131", area: "RCS", subarea: "배치", title: "RCS 노즐 수", tradeoff: "중복성 ↔ 복잡도", related: "FDIR", connections: 6, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "8노즐" },
            { id: "TO-132", area: "RCS", subarea: "배치", title: "RCS 배치 대칭", tradeoff: "순수토크 ↔ 공간제약", related: "CoM정렬", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-133", area: "RCS", subarea: "배치", title: "RCS Cant 각도", tradeoff: "효율 ↔ 6DOF제어", related: "추력손실", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-134", area: "RCS", subarea: "추진제", title: "RCS 추진제", tradeoff: "N2(안전) ↔ 고성능", related: "Isp, 안전", connections: 6, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "N2선택" },
            { id: "TO-135", area: "RCS", subarea: "추진제", title: "RCS 탱크 압력", tradeoff: "용량 ↔ 구조질량", related: "MEOP", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-136", area: "RCS", subarea: "제어", title: "RCS MIB", tradeoff: "정밀도 ↔ 밸브응답", related: "최소임펄스", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-137", area: "RCS", subarea: "제어", title: "RCS PWM 제어", tradeoff: "연속 ↔ ON/OFF", related: "효율", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-138", area: "RCS", subarea: "밸브", title: "RCS 밸브 수명", tradeoff: "사이클수 ↔ 비용", related: "미션수명", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-139", area: "RCS", subarea: "밸브", title: "RCS 밸브 이중화", tradeoff: "신뢰성 ↔ 질량", related: "FDIR", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-140", area: "RCS", subarea: "열", title: "RCS 히터", tradeoff: "동결방지 ↔ 전력", related: "열설계", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-141", area: "RCS", subarea: "열", title: "냉각 대기시간", tradeoff: "성능 ↔ 운용제약", related: "ECSP운용", connections: 11, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "핵심허브" },
            { id: "TO-142", area: "RCS", subarea: "시험", title: "RCS 시험범위", tradeoff: "충실도 ↔ 비용", related: "인증", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-143", area: "ECSP", subarea: "선정", title: "ECSP 제조사", tradeoff: "비용 ↔ TRL", related: "공급망", connections: 6, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "Procion선정" },
            { id: "TO-144", area: "ECSP", subarea: "성능", title: "ECSP 추력크기", tradeoff: "기동시간 ↔ 효율", related: "궤도기동", connections: 7, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-145", area: "ECSP", subarea: "성능", title: "ECSP Isp", tradeoff: "효율 ↔ 시스템복잡도", related: "ΔV", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-146", area: "ECSP", subarea: "성능", title: "ECSP 총임펄스", tradeoff: "임무수명 ↔ 질량", related: "ΔV예산", connections: 7, cluster: "C2", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-147", area: "ECSP", subarea: "점화", title: "ECSP 점화전류", tradeoff: "신뢰성 ↔ EPS부담", related: "피크전력", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-148", area: "ECSP", subarea: "점화", title: "ECSP 점화횟수", tradeoff: "기동유연성 ↔ 신뢰성", related: "임무운용", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-149", area: "ECSP", subarea: "점화", title: "점화 시퀀스", tradeoff: "동시 ↔ 순차", related: "추력벡터", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-150", area: "ECSP", subarea: "안전", title: "ECSP 안전장치", tradeoff: "인터록수 ↔ 복잡도", related: "Range Safety", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-151", area: "ECSP", subarea: "안전", title: "ECSP Arm 시퀀스", tradeoff: "안전 ↔ 응답시간", related: "운용", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-152", area: "ECSP", subarea: "배치", title: "ECSP 위치", tradeoff: "CoM정렬 ↔ 열간섭", related: "구조", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-153", area: "ECSP", subarea: "배치", title: "ECSP 노즐방향", tradeoff: "-X(후방) ↔ 가변", related: "기동유연성", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-154", area: "ECSP", subarea: "열", title: "ECSP 방열", tradeoff: "패시브 ↔ 액티브", related: "열설계", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-155", area: "ECSP", subarea: "열", title: "ECSP 예열", tradeoff: "성능 ↔ 전력", related: "점화신뢰성", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-156", area: "ECSP", subarea: "I/F", title: "ECSP 인터페이스", tradeoff: "디지털 ↔ 이산", related: "제어복잡도", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-157", area: "ECSP", subarea: "시험", title: "ECSP 지상시험", tradeoff: "실점화 ↔ 시뮬", related: "인증", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-158", area: "ECSP", subarea: "예산", title: "ΔV 마진", tradeoff: "여유 ↔ 질량", related: "임무유연성", connections: 6, cluster: "C2", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-159", area: "추진통합", subarea: "조합", title: "ECSP+RCS 조합", tradeoff: "통합 ↔ 분리", related: "시스템복잡도", connections: 6, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "분리운용" },
            { id: "TO-160", area: "추진통합", subarea: "전환", title: "추진모드 전환", tradeoff: "자동 ↔ 지상확인", related: "운용", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            // I. EPS (TO-161 ~ TO-200)
            { id: "TO-161", area: "EPS", subarea: "아키텍처", title: "EPS 아키텍처", tradeoff: "중앙집중 ↔ 분산", related: "신뢰성", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-162", area: "EPS", subarea: "버스전압", title: "버스 전압", tradeoff: "효율 ↔ 부품가용", related: "전력변환", connections: 5, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "28V" },
            { id: "TO-163", area: "EPS", subarea: "버스전압", title: "버스 안정화", tradeoff: "규정↔비규정", related: "부하민감도", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-164", area: "EPS", subarea: "태양전지", title: "태양전지 타입", tradeoff: "효율 ↔ 비용", related: "발전량", connections: 5, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "3J GaAs" },
            { id: "TO-165", area: "EPS", subarea: "태양전지", title: "태양전지 전개", tradeoff: "고정 ↔ 전개", related: "발전량, 신뢰성", connections: 6, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "전개형" },
            { id: "TO-166", area: "EPS", subarea: "태양전지", title: "전개 메커니즘", tradeoff: "단순 ↔ 다단계", related: "신뢰성", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-167", area: "EPS", subarea: "태양전지", title: "태양전지 구동", tradeoff: "고정 ↔ 1축추적", related: "발전최적화", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-168", area: "EPS", subarea: "배터리", title: "배터리 케미스트리", tradeoff: "에너지밀도 ↔ 안전", related: "용량", connections: 5, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "Li-ion" },
            { id: "TO-169", area: "EPS", subarea: "배터리", title: "배터리 용량", tradeoff: "일식대응 ↔ 질량", related: "DoD", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-170", area: "EPS", subarea: "배터리", title: "배터리 이중화", tradeoff: "신뢰성 ↔ 질량", related: "FDIR", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-171", area: "EPS", subarea: "배터리", title: "배터리 DoD", tradeoff: "용량활용 ↔ 수명", related: "사이클수", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-172", area: "EPS", subarea: "배터리", title: "배터리 히터", tradeoff: "온도유지 ↔ 전력", related: "열설계", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-173", area: "EPS", subarea: "PCDU", title: "PCDU 채널수", tradeoff: "유연성 ↔ 복잡도", related: "부하관리", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-174", area: "EPS", subarea: "보호", title: "과전류 보호", tradeoff: "민감도 ↔ 오동작", related: "부하보호", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-175", area: "EPS", subarea: "보호", title: "부하 스위칭", tradeoff: "하드웨어 ↔ 소프트웨어", related: "응답속도", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-176", area: "EPS", subarea: "마진", title: "전력 마진", tradeoff: "여유 ↔ 효율", related: "운용유연성", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-177", area: "EPS", subarea: "피크", title: "피크 전력관리", tradeoff: "동시운용 ↔ 시간분리", related: "운용시나리오", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-178", area: "EPS", subarea: "모니터링", title: "전력 모니터링", tradeoff: "상세도 ↔ 복잡도", related: "이상감지", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-179", area: "EPS", subarea: "접지", title: "접지 설계", tradeoff: "단일점 ↔ 다중점", related: "EMC", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-180", area: "EPS", subarea: "시험", title: "EPS 시험범위", tradeoff: "충실도 ↔ 비용", related: "인증", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-181", area: "열설계", subarea: "방식", title: "열제어 방식", tradeoff: "패시브 ↔ 액티브", related: "전력, 질량", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-182", area: "열설계", subarea: "방식", title: "히터 용량", tradeoff: "온도마진 ↔ 전력", related: "일식대응", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-183", area: "열설계", subarea: "방열", title: "방열판 면적", tradeoff: "방열능력 ↔ 공간", related: "레이아웃", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-184", area: "열설계", subarea: "방열", title: "방열판 위치", tradeoff: "열원근접 ↔ 시야간섭", related: "센서배치", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-185", area: "열설계", subarea: "단열", title: "MLI 적용범위", tradeoff: "단열 ↔ 질량/비용", related: "열손실", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-186", area: "열설계", subarea: "단열", title: "열스트랩", tradeoff: "열전도 ↔ 질량", related: "국소냉각", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-187", area: "열설계", subarea: "Q8S", title: "Q8S 방열", tradeoff: "전도 ↔ 복사", related: "발열관리", connections: 7, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-188", area: "열설계", subarea: "Q8S", title: "Q8S 듀티사이클", tradeoff: "처리량 ↔ 발열제한", related: "임무운용", connections: 6, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-189", area: "열설계", subarea: "카메라", title: "카메라 열관리", tradeoff: "냉각 ↔ 히터", related: "센서성능", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-190", area: "열설계", subarea: "배터리", title: "배터리 열관리", tradeoff: "온도범위 ↔ 전력", related: "수명", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-191", area: "열설계", subarea: "ECSP", title: "ECSP 열관리", tradeoff: "방열 ↔ 예열", related: "점화신뢰", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-192", area: "열설계", subarea: "ECSP", title: "ECSP 점화후 냉각", tradeoff: "대기시간 ↔ 운용제약", related: "궤도기동", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-193", area: "열설계", subarea: "해석", title: "열해석 충실도", tradeoff: "정확도 ↔ 해석시간", related: "설계반복", connections: 4, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-194", area: "열설계", subarea: "시험", title: "열진공 시험", tradeoff: "시간 ↔ 검증범위", related: "인증", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-195", area: "열설계", subarea: "마진", title: "열마진 설정", tradeoff: "보수적 ↔ 효율", related: "설계자유도", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-196", area: "열설계", subarea: "코팅", title: "열코팅 선정", tradeoff: "방사율 ↔ 흡수율", related: "열균형", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-197", area: "열설계", subarea: "코팅", title: "코팅 열화", tradeoff: "BOL↔EOL", related: "마진설정", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-198", area: "열설계", subarea: "히터", title: "히터 이중화", tradeoff: "신뢰성 ↔ 질량", related: "FDIR", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-199", area: "열설계", subarea: "히터", title: "히터 제어", tradeoff: "SW ↔ 서모스탯", related: "단순성", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-200", area: "열설계", subarea: "센서", title: "온도센서 수", tradeoff: "모니터링 ↔ 복잡도", related: "텔레메트리", connections: 4, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            // J~M. 구조/통신/C&DH/SW (TO-201 ~ TO-280)
            { id: "TO-201", area: "구조", subarea: "형상", title: "6U 형상최적화", tradeoff: "내부공간 ↔ 표면적", related: "열설계", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-202", area: "구조", subarea: "형상", title: "전개구조물", tradeoff: "기능 ↔ 신뢰성", related: "태양전지, 안테나", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-203", area: "구조", subarea: "재질", title: "구조 재질", tradeoff: "강성 ↔ 질량", related: "Al vs CFRP", connections: 5, cluster: "C3", status: "확정", priority: "-", timing: "-", note: "Al6061" },
            { id: "TO-204", area: "구조", subarea: "재질", title: "열팽창계수", tradeoff: "정밀정렬 ↔ 비용", related: "센서마운트", connections: 4, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-205", area: "구조", subarea: "레이아웃", title: "내부 레이아웃", tradeoff: "접근성 ↔ 질량효율", related: "조립성", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-206", area: "구조", subarea: "레이아웃", title: "보드 배치", tradeoff: "열분산 ↔ 케이블", related: "EMC", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-207", area: "구조", subarea: "CoM", title: "CoM 위치", tradeoff: "기하중심 ↔ 추력정렬", related: "자세교란", connections: 6, cluster: "C3", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-208", area: "구조", subarea: "CoM", title: "CoM 마진", tradeoff: "정밀도 ↔ 설계자유도", related: "제어복잡도", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-209", area: "구조", subarea: "관성", title: "관성모멘트 대칭", tradeoff: "제어단순 ↔ 배치제약", related: "ADCS", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-210", area: "구조", subarea: "강성", title: "1차 고유진동수", tradeoff: "강성 ↔ 질량", related: "발사환경", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-211", area: "구조", subarea: "분리", title: "디스펜서 인터페이스", tradeoff: "표준 ↔ 맞춤", related: "발사체", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-212", area: "구조", subarea: "분리", title: "분리 스프링", tradeoff: "속도 ↔ 충격", related: "초기자세", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-213", area: "구조", subarea: "시험", title: "구조시험 수준", tradeoff: "Qual ↔ Acceptance", related: "인증", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-214", area: "구조", subarea: "시험", title: "진동시험 축", tradeoff: "3축 ↔ 1축", related: "비용/일정", connections: 4, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-215", area: "구조", subarea: "마진", title: "구조 안전계수", tradeoff: "보수적 ↔ 질량효율", related: "설계마진", connections: 4, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-216", area: "통신", subarea: "링크", title: "다운링크 속도", tradeoff: "데이터량 ↔ 링크마진", related: "안테나/전력", connections: 6, cluster: "C4", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-217", area: "통신", subarea: "링크", title: "업링크 속도", tradeoff: "명령량 ↔ 단순성", related: "운용", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-218", area: "통신", subarea: "주파수", title: "주파수 대역", tradeoff: "S/X/Ka", related: "데이터량, 비용", connections: 5, cluster: "C4", status: "확정", priority: "-", timing: "-", note: "S-band" },
            { id: "TO-219", area: "통신", subarea: "주파수", title: "주파수 할당", tradeoff: "전용 ↔ 공유", related: "간섭", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-220", area: "통신", subarea: "안테나", title: "안테나 타입", tradeoff: "패치 ↔ 헬릭스", related: "지향성, 커버리지", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-221", area: "통신", subarea: "안테나", title: "안테나 수", tradeoff: "커버리지 ↔ 복잡도", related: "운용유연성", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-222", area: "통신", subarea: "안테나", title: "안테나 배치", tradeoff: "시야 ↔ 간섭", related: "센서FOV", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-223", area: "통신", subarea: "트랜시버", title: "트랜시버 선정", tradeoff: "성능 ↔ 비용/TRL", related: "링크버짓", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-224", area: "통신", subarea: "트랜시버", title: "트랜시버 이중화", tradeoff: "신뢰성 ↔ 질량", related: "FDIR", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-225", area: "통신", subarea: "프로토콜", title: "통신 프로토콜", tradeoff: "CCSDS ↔ 독자", related: "호환성", connections: 4, cluster: "C4", status: "확정", priority: "-", timing: "-", note: "CCSDS" },
            { id: "TO-226", area: "통신", subarea: "프로토콜", title: "암호화", tradeoff: "보안 ↔ 복잡도", related: "운용", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-227", area: "통신", subarea: "운용", title: "패스당 데이터량", tradeoff: "효율 ↔ 버퍼", related: "저장용량", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-228", area: "통신", subarea: "운용", title: "자율 통신 개시", tradeoff: "자율 ↔ 지상확인", related: "전력관리", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-229", area: "통신", subarea: "지상국", title: "지상국 네트워크", tradeoff: "자체 ↔ 상용", related: "비용, 가용성", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-230", area: "통신", subarea: "지상국", title: "지상국 수", tradeoff: "접촉빈도 ↔ 비용", related: "자율성요구", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-231", area: "C&DH", subarea: "OBC", title: "OBC 선정", tradeoff: "성능 ↔ 전력/비용", related: "FSW요구", connections: 6, cluster: "C4", status: "확정", priority: "-", timing: "-", note: "Q8S" },
            { id: "TO-232", area: "C&DH", subarea: "OBC", title: "OBC 이중화", tradeoff: "신뢰성 ↔ 질량/비용", related: "FDIR", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-233", area: "C&DH", subarea: "메모리", title: "메모리 용량", tradeoff: "데이터저장 ↔ 비용", related: "다운링크빈도", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-234", area: "C&DH", subarea: "메모리", title: "메모리 이중화", tradeoff: "신뢰성 ↔ 복잡도", related: "데이터안전", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-235", area: "C&DH", subarea: "버스", title: "내부 버스", tradeoff: "SpaceWire ↔ CAN ↔ 독자", related: "데이터량", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-236", area: "C&DH", subarea: "버스", title: "버스 이중화", tradeoff: "신뢰성 ↔ 복잡도", related: "FDIR", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-237", area: "C&DH", subarea: "타이밍", title: "시간 동기화", tradeoff: "정밀도 ↔ 복잡도", related: "센서퓨전", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-238", area: "C&DH", subarea: "타이밍", title: "GPS 시간동기", tradeoff: "절대정밀 ↔ 의존성", related: "항법", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-239", area: "C&DH", subarea: "데이터", title: "텔레메트리 구조", tradeoff: "상세 ↔ 간결", related: "대역폭", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-240", area: "C&DH", subarea: "데이터", title: "데이터 압축", tradeoff: "비율 ↔ 연산", related: "전송효율", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-241", area: "FSW", subarea: "플랫폼", title: "FSW 플랫폼", tradeoff: "cFS ↔ 독자 ↔ 상용", related: "개발효율", connections: 6, cluster: "C4", status: "확정", priority: "-", timing: "-", note: "cFS" },
            { id: "TO-242", area: "FSW", subarea: "플랫폼", title: "RTOS 선정", tradeoff: "VxWorks ↔ RTEMS ↔ Linux", related: "비용, 성능", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-243", area: "FSW", subarea: "모듈화", title: "SW 모듈화", tradeoff: "재사용 ↔ 오버헤드", related: "개발효율", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-244", area: "FSW", subarea: "모듈화", title: "앱 분리수준", tradeoff: "독립성 ↔ 성능", related: "테스트", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-245", area: "FSW", subarea: "FDIR", title: "FDIR 전략", tradeoff: "자율복구 ↔ 지상개입", related: "안전성", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-246", area: "FSW", subarea: "FDIR", title: "Safe Mode 진입조건", tradeoff: "민감도 ↔ 가용성", related: "임무손실", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-247", area: "FSW", subarea: "업데이트", title: "온궤도 SW업데이트", tradeoff: "유연성 ↔ 위험", related: "운용", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-248", area: "FSW", subarea: "업데이트", title: "파라미터 업데이트", tradeoff: "유연성 ↔ 검증부담", related: "튜닝", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-249", area: "FSW", subarea: "자율성", title: "자율운용 수준", tradeoff: "지상의존 ↔ 완전자율", related: "SW복잡도", connections: 6, cluster: "C4", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-250", area: "FSW", subarea: "자율성", title: "이상감지 자율대응", tradeoff: "즉각대응 ↔ 지상확인", related: "안전성", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-251", area: "FSW", subarea: "시험", title: "SW 시험범위", tradeoff: "커버리지 ↔ 일정", related: "품질", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-252", area: "FSW", subarea: "시험", title: "SIL/HIL 비율", tradeoff: "비용 ↔ 충실도", related: "검증효율", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-253", area: "FPGA", subarea: "플랫폼", title: "FPGA 플랫폼", tradeoff: "Zynq ↔ 독립FPGA", related: "Q8S통합", connections: 5, cluster: "C1", status: "확정", priority: "-", timing: "-", note: "Zynq" },
            { id: "TO-254", area: "FPGA", subarea: "리소스", title: "FPGA 리소스 배분", tradeoff: "영상처리 ↔ 항법 ↔ 여유", related: "기능확장", connections: 11, cluster: "C1", status: "TBD", priority: "Phase3", timing: "PDR전", note: "핵심허브" },
            { id: "TO-255", area: "FPGA", subarea: "리소스", title: "BRAM 할당", tradeoff: "버퍼 ↔ 알고리즘", related: "성능", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-256", area: "FPGA", subarea: "리소스", title: "DSP 활용", tradeoff: "병렬 ↔ 순차", related: "처리속도", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-257", area: "FPGA", subarea: "전력", title: "Q8S 5W 전력", tradeoff: "성능 ↔ 열관리", related: "듀티제한", connections: 15, cluster: "C2", status: "확정", priority: "-", timing: "-", note: "핵심허브" },
            { id: "TO-258", area: "FPGA", subarea: "전력", title: "동적 전력관리", tradeoff: "절전 ↔ 지연", related: "EPS", connections: 5, cluster: "C2", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-259", area: "FPGA", subarea: "IP", title: "IP 재사용", tradeoff: "검증 ↔ 맞춤개발", related: "개발효율", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-260", area: "FPGA", subarea: "IP", title: "HLS vs HDL", tradeoff: "개발속도 ↔ 최적화", related: "리소스효율", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-261", area: "FPGA", subarea: "검증", title: "FPGA 검증전략", tradeoff: "시뮬 ↔ HWIL", related: "일정", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-262", area: "FPGA", subarea: "검증", title: "비트스트림 관리", tradeoff: "버전관리 ↔ 유연성", related: "온궤도업뎃", connections: 4, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-263", area: "영상처리", subarea: "알고리즘", title: "탐지 알고리즘", tradeoff: "정확도 ↔ 속도", related: "FPGA리소스", connections: 7, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-264", area: "영상처리", subarea: "알고리즘", title: "배경제거 방식", tradeoff: "적응 ↔ 고정", related: "조명변화", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-265", area: "영상처리", subarea: "알고리즘", title: "특징추출 방식", tradeoff: "CNN ↔ 전통비전", related: "연산량", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-266", area: "영상처리", subarea: "파이프라인", title: "처리 파이프라인", tradeoff: "지연 ↔ 처리량", related: "실시간성", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-267", area: "영상처리", subarea: "파이프라인", title: "해상도 처리", tradeoff: "풀해상도 ↔ 다운샘플", related: "정밀도, 속도", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-268", area: "영상처리", subarea: "양자화", title: "양자화 비트수", tradeoff: "정밀도 ↔ 메모리", related: "추론성능", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-269", area: "영상처리", subarea: "학습", title: "온보드 학습", tradeoff: "적응 ↔ 리소스", related: "자율성", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-270", area: "영상처리", subarea: "학습", title: "학습데이터 확보", tradeoff: "실측 ↔ 시뮬", related: "정확도", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-271", area: "영상처리", subarea: "출력", title: "처리결과 출력", tradeoff: "상세 ↔ 요약", related: "데이터량", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-272", area: "영상처리", subarea: "검증", title: "알고리즘 검증", tradeoff: "실환경 ↔ 시뮬", related: "신뢰도", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-273", area: "영상처리", subarea: "NAV", title: "특징점 추적", tradeoff: "밀도 ↔ 속도", related: "항법정밀도", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-274", area: "영상처리", subarea: "NAV", title: "스테레오 vs 모노", tradeoff: "깊이직접 ↔ SfM", related: "센서수", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-275", area: "영상처리", subarea: "융합", title: "영상-IMU 융합", tradeoff: "tight ↔ loose", related: "정밀도, 복잡도", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-276", area: "영상처리", subarea: "융합", title: "센서 시간동기", tradeoff: "HW ↔ SW보간", related: "정밀도", connections: 5, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-277", area: "카메라", subarea: "NAV", title: "NAV 카메라 해상도", tradeoff: "정밀도 ↔ 처리량", related: "FPGA", connections: 6, cluster: "C1", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-278", area: "카메라", subarea: "NAV", title: "NAV 카메라 인터페이스", tradeoff: "MIPI ↔ LVDS", related: "대역폭", connections: 4, cluster: "C1", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-279", area: "카메라", subarea: "SSA", title: "SSA 센서 타입", tradeoff: "CCD ↔ CMOS", related: "감도, 노이즈", connections: 6, cluster: "C3", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-280", area: "카메라", subarea: "SSA", title: "SSA 렌즈 설계", tradeoff: "초점거리 ↔ FOV", related: "해상도", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            // N~O. 시험/검증/조달/일정 (TO-281 ~ TO-340)
            { id: "TO-281", area: "카메라", subarea: "SSA", title: "SSA 냉각", tradeoff: "패시브 ↔ TEC", related: "전력, 노이즈", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-282", area: "카메라", subarea: "배치", title: "카메라 마운트", tradeoff: "강체 ↔ 아이소스태틱", related: "열변형", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-283", area: "카메라", subarea: "배치", title: "카메라 정렬정밀도", tradeoff: "정밀 ↔ 비용", related: "시스템정밀", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-284", area: "카메라", subarea: "광학", title: "광학계 초점조정", tradeoff: "고정 ↔ 자동", related: "다양거리", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-285", area: "카메라", subarea: "광학", title: "스트레이라이트", tradeoff: "배플 ↔ 운용제약", related: "이미지품질", connections: 5, cluster: "C3", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-286", area: "검증", subarea: "전략", title: "검증 전략", tradeoff: "Model-X ↔ Proto-X", related: "비용, 일정", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-287", area: "검증", subarea: "전략", title: "모델 철학", tradeoff: "EM+FM ↔ PFM", related: "비용", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-288", area: "검증", subarea: "환경시험", title: "환경시험 시설", tradeoff: "자체 ↔ 외부", related: "일정, 비용", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-289", area: "검증", subarea: "환경시험", title: "진동시험 수준", tradeoff: "Qual ↔ Acceptance", related: "마진", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-290", area: "검증", subarea: "환경시험", title: "열진공 사이클", tradeoff: "횟수 ↔ 비용", related: "신뢰도", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-291", area: "검증", subarea: "환경시험", title: "EMC 시험범위", tradeoff: "전체 ↔ 부분", related: "규격준수", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-292", area: "검증", subarea: "기능시험", title: "기능시험 자동화", tradeoff: "자동 ↔ 수동", related: "반복성, 비용", connections: 4, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-293", area: "검증", subarea: "기능시험", title: "통합시험 순서", tradeoff: "점진 ↔ 빅뱅", related: "위험관리", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-294", area: "검증", subarea: "시뮬레이터", title: "시뮬레이터 충실도", tradeoff: "정밀 ↔ 개발비용", related: "검증신뢰도", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-295", area: "검증", subarea: "시뮬레이터", title: "HWIL 범위", tradeoff: "전체 ↔ 부분", related: "비용", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-296", area: "검증", subarea: "시뮬레이터", title: "환경모델 정밀도", tradeoff: "정확 ↔ 연산", related: "시뮬속도", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-297", area: "검증", subarea: "문서화", title: "검증 문서화", tradeoff: "상세 ↔ 간략", related: "추적성", connections: 4, cluster: "C5", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-298", area: "검증", subarea: "리뷰", title: "리뷰 수준", tradeoff: "엄격 ↔ 간소", related: "품질, 일정", connections: 4, cluster: "C5", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-299", area: "검증", subarea: "인증", title: "인증 경로", tradeoff: "유사비행 ↔ 풀인증", related: "비용, 일정", connections: 5, cluster: "C5", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-300", area: "검증", subarea: "인증", title: "부품인증 수준", tradeoff: "Space Grade ↔ COTS", related: "비용, 위험", connections: 6, cluster: "C5", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-301", area: "조달", subarea: "전략", title: "Make or Buy", tradeoff: "자체개발 ↔ 구매", related: "역량, 비용", connections: 6, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-302", area: "조달", subarea: "전략", title: "공급업체 수", tradeoff: "단일 ↔ 다중", related: "위험분산", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-303", area: "조달", subarea: "리드타임", title: "리드타임 관리", tradeoff: "재고 ↔ JIT", related: "비용, 일정", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-304", area: "조달", subarea: "리드타임", title: "Long Lead 식별", tradeoff: "조기발주 ↔ 설계확정", related: "위험", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-305", area: "조달", subarea: "국산화", title: "국산화율", tradeoff: "자립 ↔ 성능/비용", related: "정책", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-306", area: "조달", subarea: "수출", title: "수출규제 대응", tradeoff: "회피 ↔ 라이선스", related: "일정", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-307", area: "조달", subarea: "품질", title: "입고검사 수준", tradeoff: "전수 ↔ 샘플", related: "품질, 비용", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-308", area: "일정", subarea: "마일스톤", title: "PDR 시점", tradeoff: "조기 ↔ 후기", related: "설계성숙도", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-309", area: "일정", subarea: "마일스톤", title: "CDR 시점", tradeoff: "설계동결 ↔ 유연성", related: "제작준비", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-310", area: "일정", subarea: "마진", title: "일정 마진", tradeoff: "여유 ↔ 효율", related: "위험관리", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-311", area: "일정", subarea: "병렬화", title: "개발 병렬화", tradeoff: "일정단축 ↔ 위험", related: "리소스", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-312", area: "일정", subarea: "병렬화", title: "조기통합 시점", tradeoff: "검증시간 ↔ 설계성숙", related: "재작업", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-313", area: "비용", subarea: "예산", title: "예비비 비율", tradeoff: "여유 ↔ 제약", related: "위험대응", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-314", area: "비용", subarea: "예산", title: "비용 추정방식", tradeoff: "상향 ↔ 하향", related: "정확도", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-315", area: "비용", subarea: "절감", title: "비용절감 전략", tradeoff: "성능 ↔ 비용", related: "요구사항", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-316", area: "팀", subarea: "조직", title: "팀 구성", tradeoff: "전담 ↔ 매트릭스", related: "효율", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-317", area: "팀", subarea: "조직", title: "외부협력 범위", tradeoff: "자체 ↔ 협력", related: "역량, 비용", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-318", area: "팀", subarea: "역량", title: "역량 갭 대응", tradeoff: "교육 ↔ 채용 ↔ 외주", related: "일정", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-319", area: "위험", subarea: "관리", title: "위험관리 수준", tradeoff: "상세 ↔ 간략", related: "오버헤드", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-320", area: "위험", subarea: "관리", title: "기술위험 대응", tradeoff: "회피 ↔ 수용", related: "일정, 비용", connections: 5, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-321", area: "발사", subarea: "선정", title: "발사체 선정", tradeoff: "비용 ↔ 일정가용", related: "궤도투입", connections: 5, cluster: "-", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-322", area: "발사", subarea: "선정", title: "라이드셰어 여부", tradeoff: "비용 ↔ 궤도유연", related: "궤도", connections: 5, cluster: "-", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-323", area: "발사", subarea: "캠페인", title: "발사캠페인 기간", tradeoff: "여유 ↔ 비용", related: "인력", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-324", area: "운용", subarea: "전략", title: "운용 전략", tradeoff: "자율 ↔ 지상의존", related: "인력, SW", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-325", area: "운용", subarea: "전략", title: "운용 시나리오 수", tradeoff: "다양 ↔ 단순", related: "검증부담", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-326", area: "운용", subarea: "인력", title: "운용팀 규모", tradeoff: "전담 ↔ 겸임", related: "비용", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-327", area: "운용", subarea: "인력", title: "24시간 운용", tradeoff: "연속 ↔ 근무시간", related: "인력, 자율성", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-328", area: "운용", subarea: "SW", title: "관제SW", tradeoff: "자체 ↔ 상용", related: "비용, 유연성", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-329", area: "운용", subarea: "SW", title: "자동화 수준", tradeoff: "자동 ↔ 수동", related: "인력, 개발", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-330", area: "운용", subarea: "데이터", title: "데이터 처리", tradeoff: "실시간 ↔ 후처리", related: "인프라", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-331", area: "운용", subarea: "데이터", title: "데이터 보관", tradeoff: "전체 ↔ 선별", related: "저장비용", connections: 4, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-332", area: "규제", subarea: "주파수", title: "주파수 허가", tradeoff: "조기신청 ↔ 설계확정", related: "일정", connections: 4, cluster: "-", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-333", area: "규제", subarea: "우주", title: "우주물체 등록", tradeoff: "국내 ↔ 국제", related: "법적지위", connections: 3, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-334", area: "규제", subarea: "데브리", title: "데브리 경감", tradeoff: "규정준수 ↔ 비용", related: "PMD", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-335", area: "규제", subarea: "수출", title: "기술이전 관리", tradeoff: "엄격 ↔ 효율", related: "협력", connections: 3, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-336", area: "확장", subarea: "미래", title: "후속미션 고려", tradeoff: "재사용 ↔ 최적화", related: "설계", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "PDR전", note: "" },
            { id: "TO-337", area: "확장", subarea: "미래", title: "기술실증 항목", tradeoff: "도전 ↔ 안전", related: "TRL", connections: 5, cluster: "-", status: "TBD", priority: "Phase2", timing: "PDR전", note: "" },
            { id: "TO-338", area: "확장", subarea: "상용화", title: "상용화 경로", tradeoff: "직접 ↔ 기술이전", related: "사업모델", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-339", area: "확장", subarea: "군집", title: "군집운용 고려", tradeoff: "단독 ↔ 군집", related: "통신, 자율성", connections: 5, cluster: "C4", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" },
            { id: "TO-340", area: "확장", subarea: "서비스", title: "서비스 모델", tradeoff: "데이터판매 ↔ 운용서비스", related: "사업", connections: 4, cluster: "-", status: "TBD", priority: "Phase3", timing: "CDR전", note: "" }
        ];

        // TO 연결 관계
        const toLinks = [
            { source: "TO-001", target: "TO-002" }, { source: "TO-001", target: "TO-011" }, { source: "TO-001", target: "TO-033" },
            { source: "TO-001", target: "TO-072" }, { source: "TO-001", target: "TO-097" }, { source: "TO-001", target: "TO-277" },
            { source: "TO-011", target: "TO-072" }, { source: "TO-011", target: "TO-073" }, { source: "TO-011", target: "TO-119" },
            { source: "TO-015", target: "TO-016" }, { source: "TO-015", target: "TO-129" }, { source: "TO-015", target: "TO-146" },
            { source: "TO-019", target: "TO-027" }, { source: "TO-019", target: "TO-187" }, { source: "TO-019", target: "TO-257" },
            { source: "TO-033", target: "TO-034" }, { source: "TO-033", target: "TO-254" }, { source: "TO-033", target: "TO-275" },
            { source: "TO-038", target: "TO-039" }, { source: "TO-038", target: "TO-119" }, { source: "TO-038", target: "TO-170" },
            { source: "TO-091", target: "TO-092" }, { source: "TO-091", target: "TO-094" }, { source: "TO-091", target: "TO-095" },
            { source: "TO-091", target: "TO-104" }, { source: "TO-091", target: "TO-054" },
            { source: "TO-113", target: "TO-111" }, { source: "TO-113", target: "TO-119" }, { source: "TO-113", target: "TO-121" },
            { source: "TO-119", target: "TO-112" }, { source: "TO-119", target: "TO-117" }, { source: "TO-119", target: "TO-070" },
            { source: "TO-129", target: "TO-130" }, { source: "TO-129", target: "TO-131" }, { source: "TO-129", target: "TO-141" },
            { source: "TO-129", target: "TO-070" }, { source: "TO-129", target: "TO-071" },
            { source: "TO-141", target: "TO-154" }, { source: "TO-141", target: "TO-191" }, { source: "TO-141", target: "TO-192" },
            { source: "TO-254", target: "TO-255" }, { source: "TO-254", target: "TO-256" }, { source: "TO-254", target: "TO-263" },
            { source: "TO-254", target: "TO-273" },
            { source: "TO-257", target: "TO-019" }, { source: "TO-257", target: "TO-187" }, { source: "TO-257", target: "TO-188" },
            { source: "TO-257", target: "TO-258" }, { source: "TO-257", target: "TO-177" },
            { source: "TO-072", target: "TO-073" }, { source: "TO-072", target: "TO-074" }, { source: "TO-072", target: "TO-062" },
            { source: "TO-143", target: "TO-144" }, { source: "TO-143", target: "TO-146" }, { source: "TO-143", target: "TO-150" },
            { source: "TO-161", target: "TO-162" }, { source: "TO-161", target: "TO-169" }, { source: "TO-161", target: "TO-176" },
            { source: "TO-181", target: "TO-182" }, { source: "TO-181", target: "TO-183" }, { source: "TO-181", target: "TO-187" },
            { source: "TO-231", target: "TO-253" }, { source: "TO-231", target: "TO-257" }, { source: "TO-231", target: "TO-241" },
            { source: "TO-241", target: "TO-245" }, { source: "TO-241", target: "TO-249" },
            { source: "TO-286", target: "TO-287" }, { source: "TO-286", target: "TO-294" }, { source: "TO-286", target: "TO-299" }
        ];

        // ========== 유틸리티 ==========
        // SRD 트리 평탄화
        const srdNodes = [];
        const srdLinks = [];
        function flattenTree(node, parent = null, depth = 0, siblingIdx = 0) {
            // parentId 저장
            node.parentId = parent ? parent.id : '';
            node.depth = depth;
            
            // hier_id 자동 생성 (계층 번호)
            if (!node.hier_id) {
                if (!parent) {
                    node.hier_id = '1';
                } else {
                    node.hier_id = parent.hier_id + '.' + (siblingIdx + 1);
                }
            }
            
            srdNodes.push(node);
            if (parent) srdLinks.push({ source: parent.id, target: node.id });
            if (node.children) {
                node.children.forEach((c, idx) => flattenTree(c, node, depth + 1, idx));
            }
        }
        flattenTree(treeData);

        // 노드 맵
        const srdNodeMap = {};
        srdNodes.forEach(n => srdNodeMap[n.id] = n);
        const toNodeMap = {};
        toData.forEach(t => toNodeMap[t.id] = t);

        // SRD-TO 매핑 (키워드 기반)
        const srdToMapping = {};
        srdNodes.forEach(srd => {
            srdToMapping[srd.id] = [];
            const keywords = srd.toKeywords || [];
            if (keywords.length === 0) return;
            
            toData.forEach(to => {
                const text = (to.title + ' ' + to.tradeoff + ' ' + to.related + ' ' + to.area).toLowerCase();
                const matched = keywords.some(kw => text.includes(kw.toLowerCase()));
                if (matched) srdToMapping[srd.id].push(to.id);
            });
        });

        // 상태 변수
        let currentView = '2d';
        let selectedSRDId = null;
        let selectedTOId = null;
        let activeCluster = 'all';
        let hubOnlyMode = false;
        let linksVisible = true;
        let searchQuery = '';
        let currentTab = 'detail';

