/**
 * Campus Planner - 과제 및 시험 일정 통합 관리 시스템
 * 대학 SW 프로그래밍 기초 과제 제출용 웹 애플리케이션
 * 
 * 주요 기능:
 * 1. Local Storage 기반 회원가입 / 로그인 / 로그아웃 및 다중 사용자 데이터 관리
 * 2. 과제 CRUD (과목명, 과제명, 설명, 마감일, 중요도, 완료 체크박스)
 * 3. 시험 CRUD (과목명, 시험명, 시험 일시, 시험 장소)
 * 4. 대시보드 (진행률/완료율, 오늘 할 일 체크, 이번 주 일정 요약, 마감 3일 이내 임박 알림)
 * 5. 월별 통합 캘린더 (과제: 파란색, 시험: 초록색 표시 및 클릭 시 상세 정보 모달)
 */

// ==========================================================================
// 1. 전역 상태 정의
// ==========================================================================
let currentUser = null; // 현재 로그인된 사용자 객체 { id, name, email, dept, sid }
let schedules = [];     // 현재 사용자의 일정 배열 (과제 및 시험)
let currentTab = 'dashboard'; // 현재 활성화된 탭
let calendarDate = new Date(); // 캘린더의 현재 표시 기준 날짜

// ==========================================================================
// 2. DOM 요소 참조
// ==========================================================================
// 인증 화면
const authScreen = document.getElementById('auth-screen');
const loginCard = document.getElementById('login-card');
const signupCard = document.getElementById('signup-card');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const goSignupBtn = document.getElementById('go-signup-btn');
const goLoginBtn = document.getElementById('go-login-btn');

// 메인 화면 및 사이드바
const mainScreen = document.getElementById('main-screen');
const userInitial = document.getElementById('user-initial');
const userDisplayName = document.getElementById('user-display-name');
const userDisplayDetails = document.getElementById('user-display-details');
const logoutBtn = document.getElementById('logout-btn');
const navItems = document.querySelectorAll('.nav-item');
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const sidebar = document.querySelector('.sidebar');

// 대시보드 요소
const welcomeMessage = document.getElementById('welcome-message');
const urgentAlertArea = document.getElementById('urgent-alert-area');
const urgentAlertList = document.getElementById('urgent-alert-list');
const statPendingAssignments = document.getElementById('stat-pending-assignments');
const statTotalAssignments = document.getElementById('stat-total-assignments');
const statUpcomingExams = document.getElementById('stat-upcoming-exams');
const statProgressBar = document.getElementById('stat-progress-bar');
const statProgressPercent = document.getElementById('stat-progress-percent');
const statCompletedAssignments = document.getElementById('stat-completed-assignments');
const todayTasksCount = document.getElementById('today-tasks-count');
const todayTaskList = document.getElementById('today-task-list');
const weeklySummaryList = document.getElementById('weekly-summary-list');

// 과제 탭 요소
const assignmentSearch = document.getElementById('assignment-search');
const assignmentImportanceFilter = document.getElementById('assignment-importance-filter');
const assignmentStatusFilter = document.getElementById('assignment-status-filter');
const btnOpenAssignmentModal = document.getElementById('btn-open-assignment-modal');
const assignmentListContainer = document.getElementById('assignment-list');

// 시험 탭 요소
const examSearch = document.getElementById('exam-search');
const btnOpenExamModal = document.getElementById('btn-open-exam-modal');
const examListContainer = document.getElementById('exam-list');

// 캘린더 탭 요소
const calendarTitle = document.getElementById('calendar-title');
const calendarCells = document.getElementById('calendar-cells');
const calPrevBtn = document.getElementById('cal-prev-btn');
const calNextBtn = document.getElementById('cal-next-btn');

// 모달 다이얼로그 요소
const assignmentModal = document.getElementById('assignment-modal');
const assignmentForm = document.getElementById('assignment-form');
const asmModalTitle = document.getElementById('assignment-modal-title');
const asmIdInput = document.getElementById('assignment-id');
const asmSubjectInput = document.getElementById('asm-subject');
const asmTitleInput = document.getElementById('asm-title');
const asmDescInput = document.getElementById('asm-description');
const asmDeadlineInput = document.getElementById('asm-deadline');
const asmImportanceInput = document.getElementById('asm-importance');

const examModal = document.getElementById('exam-modal');
const examForm = document.getElementById('exam-form');
const exModalTitle = document.getElementById('exam-modal-title');
const exIdInput = document.getElementById('exam-id');
const exSubjectInput = document.getElementById('ex-subject');
const exTitleInput = document.getElementById('ex-title');
const exDateInput = document.getElementById('ex-date');
const exLocationInput = document.getElementById('ex-location');

const detailModal = document.getElementById('detail-modal');
const detailTypeBadge = document.getElementById('detail-type-badge');
const detailTitle = document.getElementById('detail-title');
const detailSubject = document.getElementById('detail-subject');
const detailDate = document.getElementById('detail-date');
const detailImportance = document.getElementById('detail-importance');
const detailImportanceWrapper = document.getElementById('detail-importance-wrapper');
const detailLocation = document.getElementById('detail-location');
const detailLocationWrapper = document.getElementById('detail-location-wrapper');
const detailDesc = document.getElementById('detail-desc');
const detailEditBtn = document.getElementById('detail-edit-btn');

// ==========================================================================
// 4. 데이터 로드 및 저장 (Local Storage)
// ==========================================================================
function loadAppData() {
    const storedUser = localStorage.getItem('cp_current_user');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        // 해당 사용자의 스케줄 로드
        const userSchedules = localStorage.getItem(`cp_schedules_${currentUser.id}`);
        if (userSchedules) {
            schedules = JSON.parse(userSchedules);
            // 기존에 저장되어 있는 샘플 과제 및 시험 일정 자동 삭제 필터링
            const sampleTitles = [
                'HTML/CSS 반응형 웹사이트 기획서',
                '큐(Queue)와 스택(Stack) 구현 과제',
                '클래스 상속 구조 모델링',
                '중간고사 필기시험',
                '기말 실기 테스트'
            ];
            const originalLength = schedules.length;
            schedules = schedules.filter(item => !sampleTitles.includes(item.title));
            if (schedules.length !== originalLength) {
                saveSchedules();
            }
        } else {
            // 처음 로그인 시 빈 스케줄로 시작
            schedules = [];
            saveSchedules();
        }
        showMainScreen();
    } else {
        showAuthScreen();
    }
}

function saveSchedules() {
    if (currentUser) {
        localStorage.setItem(`cp_schedules_${currentUser.id}`, JSON.stringify(schedules));
    }
}

// ==========================================================================
// 5. 화면 네비게이션 제어
// ==========================================================================
function showAuthScreen() {
    authScreen.classList.remove('hidden');
    mainScreen.classList.add('hidden');
    loginCard.classList.remove('hidden');
    signupCard.classList.add('hidden');
}

function showMainScreen() {
    authScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
    
    // 사용자 프로필 위젯 갱신
    userInitial.textContent = currentUser.name.charAt(0);
    userDisplayName.textContent = currentUser.name;
    userDisplayDetails.textContent = `${currentUser.sid} | ${currentUser.dept}`;
    welcomeMessage.textContent = `안녕하세요, ${currentUser.name}님! 학업 계획을 확인하세요.`;
    
    switchTab('dashboard');
    renderAll();
}

function switchTab(tabId) {
    currentTab = tabId;
    
    // 사이드바 버튼 클래스 갱신
    navItems.forEach(item => {
        if (item.getAttribute('data-tab') === tabId) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    // 탭 콘텐츠 영역 갱신
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
        if (tab.id === `tab-${tabId}`) {
            tab.classList.remove('hidden');
        } else {
            tab.classList.add('hidden');
        }
    });

    // 캘린더 활성화 시 렌더링
    if (tabId === 'calendar') {
        renderCalendar();
    }

    // 모바일 사이드바 닫기
    sidebar.classList.remove('active');
    
    // 아이콘 새로고침
    lucide.createIcons();
}

// ==========================================================================
// 6. 데이터 렌더링 총괄 (대시보드, 과제 목록, 시험 목록)
// ==========================================================================
function renderAll() {
    renderDashboard();
    renderAssignments();
    renderExams();
    if (currentTab === 'calendar') {
        renderCalendar();
    }
    lucide.createIcons();
}

// 6-A. 대시보드 렌더링
function renderDashboard() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 일정 계산 변수들
    let totalAssignmentsCount = 0;
    let completedAssignmentsCount = 0;
    let pendingAssignmentsCount = 0;
    let upcomingExamsCount = 0;
    
    const urgentItems = []; // 마감 3일 이내 임박 리스트
    const todayTasks = [];  // 오늘 해야 할 일 목록
    const weeklyGroups = {}; // 요일별 묶음 (이번 주 일정 요약용)

    // 이번 주 시작일(일요일) 및 종료일(토요일) 구하기
    const currentDay = today.getDay(); 
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - currentDay);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    schedules.forEach(item => {
        const itemDateStr = item.type === 'assignment' ? item.deadline : item.date.split('T')[0];
        const parts = itemDateStr.split('-');
        const itemDate = new Date(parts[0], parts[1] - 1, parts[2]);
        
        // 날짜 차이 계산 (D-Day)
        const diffTime = itemDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (item.type === 'assignment') {
            totalAssignmentsCount++;
            if (item.completed) {
                completedAssignmentsCount++;
            } else {
                pendingAssignmentsCount++;
                // 마감 3일 이내 임박 강조 (D-0, D-1, D-2, D-3)
                if (diffDays >= 0 && diffDays <= 3) {
                    urgentItems.push({ item, diffDays });
                }
                // 오늘 마감이거나 이미 지난 미완료 과제는 오늘 꼭 해야 할 일에 표시
                if (diffDays <= 0) {
                    todayTasks.push(item);
                }
            }
        } else if (item.type === 'exam') {
            // 아직 도래하지 않은 시험일정
            if (diffDays >= 0) {
                upcomingExamsCount++;
                // 3일 이내 예정 시험도 마감 임박에 표시
                if (diffDays <= 3) {
                    urgentItems.push({ item, diffDays });
                }
            }
            // 오늘 치르는 시험은 오늘 할 일에 표시
            if (diffDays === 0) {
                todayTasks.push(item);
            }
        }

        // 이번 주 일정 요약 분류 (일요일 ~ 토요일 사이의 일정)
        if (itemDate >= startOfWeek && itemDate <= endOfWeek) {
            // 과제는 미완료인 것만 보여주거나 혹은 전부 표시 (여기서는 가독성을 위해 과제 미완료 + 모든 시험을 요약에 포함)
            if (item.type === 'exam' || (item.type === 'assignment' && !item.completed)) {
                if (!weeklyGroups[itemDateStr]) {
                    weeklyGroups[itemDateStr] = [];
                }
                weeklyGroups[itemDateStr].push(item);
            }
        }
    });

    // 1) 수치 바인딩
    statPendingAssignments.textContent = `${pendingAssignmentsCount}개`;
    statTotalAssignments.textContent = totalAssignmentsCount;
    statUpcomingExams.textContent = `${upcomingExamsCount}개`;
    statCompletedAssignments.textContent = completedAssignmentsCount;

    // 진행률 계산
    const progressPercent = totalAssignmentsCount > 0 ? Math.round((completedAssignmentsCount / totalAssignmentsCount) * 100) : 0;
    statProgressBar.style.width = `${progressPercent}%`;
    statProgressPercent.textContent = `${progressPercent}%`;

    // 2) 마감 임박 경고 배너 렌더링
    if (urgentItems.length > 0) {
        urgentAlertArea.classList.remove('hidden');
        urgentAlertList.innerHTML = urgentItems.map(({ item, diffDays }) => {
            const label = item.type === 'assignment' ? '과제' : '시험';
            const ddayLabel = diffDays === 0 ? 'D-Day' : `D-${diffDays}`;
            const badgeClass = item.type === 'assignment' ? 'badge-primary' : 'badge-warning';
            return `
                <li>
                    <span class="badge ${badgeClass}" style="margin-right: 0.5rem;">${label}</span>
                    <strong>[${escapeHTML(item.subject)}] ${escapeHTML(item.title)}</strong> - 마감까지 <strong>${ddayLabel}</strong> 남음
                </li>
            `;
        }).join('');
    } else {
        urgentAlertArea.classList.add('hidden');
    }

    // 3) 오늘 해야 할 일 목록 렌더링
    todayTasksCount.textContent = `${todayTasks.length}개`;
    if (todayTasks.length === 0) {
        todayTaskList.innerHTML = `
            <div class="empty-list-placeholder">
                <i data-lucide="check-circle" style="width:32px; height:32px; color: var(--success); margin-bottom: 0.5rem; display:block; margin-left:auto; margin-right:auto;"></i>
                오늘 예정된 중요 일정이 없습니다.
            </div>
        `;
    } else {
        todayTaskList.innerHTML = todayTasks.map(item => {
            const isCompleted = item.type === 'assignment' && item.completed;
            const checkboxHTML = item.type === 'assignment' ? `
                <div class="task-checkbox-wrapper">
                    <input type="checkbox" class="task-checkbox" ${isCompleted ? 'checked' : ''} onchange="toggleAssignmentStatus(${item.id})">
                </div>
            ` : `
                <div class="task-checkbox-wrapper">
                    <i data-lucide="alert-circle" style="color: var(--warning); width: 18px; height:18px;"></i>
                </div>
            `;
            const badgeText = item.type === 'assignment' ? '과제마감' : '시험';
            const badgeClass = item.type === 'assignment' ? 'badge-primary' : 'badge-warning';
            
            return `
                <li class="task-item ${isCompleted ? 'completed' : ''}" onclick="showDetailModal(${item.id})">
                    ${checkboxHTML}
                    <div class="task-content">
                        <div class="task-title">${escapeHTML(item.title)}</div>
                        <div class="task-meta">
                            <span class="badge ${badgeClass}">${badgeText}</span>
                            <span>${escapeHTML(item.subject)}</span>
                            ${item.type === 'exam' ? `<span>📍 ${escapeHTML(item.location)}</span>` : ''}
                        </div>
                    </div>
                </li>
            `;
        }).join('');
    }

    // 4) 이번 주 일정 요약 렌더링
    const sortedDays = Object.keys(weeklyGroups).sort();
    if (sortedDays.length === 0) {
        weeklySummaryList.innerHTML = `
            <div class="empty-list-placeholder">
                이번 주 남은 과제나 시험 일정이 없습니다.
            </div>
        `;
    } else {
        weeklySummaryList.innerHTML = sortedDays.map(dateStr => {
            const d = new Date(dateStr);
            const daysNames = ['일', '월', '화', '수', '목', '금', '토'];
            const formattedDayHeader = `${d.getMonth() + 1}월 ${d.getDate()}일 (${daysNames[d.getDay()]})`;
            
            const groupItemsHTML = weeklyGroups[dateStr].map(item => {
                const label = item.type === 'assignment' ? '과제' : '시험';
                const colorDot = item.type === 'assignment' ? 'blue' : 'green';
                return `
                    <div class="weekly-item-card" onclick="showDetailModal(${item.id})">
                        <div class="weekly-item-title">
                            <span class="dot ${colorDot}"></span>
                            ${escapeHTML(item.title)}
                        </div>
                        <div class="weekly-item-meta">
                            <span>${escapeHTML(item.subject)}</span>
                            <span>[${label}]</span>
                        </div>
                    </div>
                `;
            }).join('');

            return `
                <div class="weekly-day-group">
                    <div class="weekly-day-header">${formattedDayHeader}</div>
                    <div class="weekly-items-wrapper">
                        ${groupItemsHTML}
                    </div>
                </div>
            `;
        }).join('');
    }
}

// 6-B. 과제 관리 탭 렌더링
function renderAssignments() {
    const query = assignmentSearch.value.toLowerCase().trim();
    const impFilter = assignmentImportanceFilter.value;
    const statusFilter = assignmentStatusFilter.value;

    const filtered = schedules.filter(item => {
        if (item.type !== 'assignment') return false;
        
        // 검색 필터
        const matchesQuery = item.subject.toLowerCase().includes(query) || item.title.toLowerCase().includes(query);
        // 중요도 필터
        const matchesImportance = impFilter === 'all' || item.importance === impFilter;
        // 완료 여부 필터
        let matchesStatus = true;
        if (statusFilter === 'pending') matchesStatus = !item.completed;
        if (statusFilter === 'completed') matchesStatus = item.completed;

        return matchesQuery && matchesImportance && matchesStatus;
    });

    // 정렬: 마감일 기준 오름차순 (다가오는 것 먼저)
    filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    if (filtered.length === 0) {
        assignmentListContainer.innerHTML = `
            <div class="empty-list-placeholder" style="grid-column: 1/-1; padding: 4rem 1rem;">
                <i data-lucide="folder-open" style="width:48px; height:48px; margin-bottom:1rem; color:var(--text-muted); display:block; margin-left:auto; margin-right:auto;"></i>
                조건에 맞는 등록된 과제가 없습니다.
            </div>
        `;
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    assignmentListContainer.innerHTML = filtered.map(item => {
        const parts = item.deadline.split('-');
        const deadDate = new Date(parts[0], parts[1] - 1, parts[2]);
        const diffTime = deadDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let ddayText = '';
        let isUrgent = false;

        if (diffDays === 0) {
            ddayText = '오늘 마감 (D-Day)';
            isUrgent = true;
        } else if (diffDays > 0) {
            ddayText = `마감 D-${diffDays}`;
            if (diffDays <= 3) isUrgent = true;
        } else {
            ddayText = `마감일 초과 (D+${Math.abs(diffDays)})`;
        }

        // 중요도 배지 설정
        let impBadgeHTML = '';
        if (item.importance === '높음') {
            impBadgeHTML = `<span class="badge badge-danger">중요도: 높음</span>`;
        } else if (item.importance === '보통') {
            impBadgeHTML = `<span class="badge badge-warning">중요도: 보통</span>`;
        } else {
            impBadgeHTML = `<span class="badge badge-primary">중요도: 낮음</span>`;
        }

        return `
            <div class="item-card assignment-card ${item.completed ? 'completed' : ''}" onclick="showDetailModal(${item.id})">
                <div>
                    <div class="card-top">
                        <span class="card-subject">${escapeHTML(item.subject)}</span>
                        <div class="card-badges">
                            ${impBadgeHTML}
                            <span class="badge ${item.completed ? 'badge-primary' : 'badge-secondary'}">
                                ${item.completed ? '완료' : '진행중'}
                            </span>
                        </div>
                    </div>
                    <h3 class="card-body-title">${escapeHTML(item.title)}</h3>
                    <p class="card-desc">${escapeHTML(item.description)}</p>
                </div>
                <div class="card-meta-row" onclick="event.stopPropagation()">
                    <label class="task-checkbox-wrapper" style="display:inline-flex; align-items:center; gap:0.5rem; font-size:0.85rem; font-weight:700; cursor:pointer;">
                        <input type="checkbox" class="task-checkbox" ${item.completed ? 'checked' : ''} onchange="toggleAssignmentStatus(${item.id})">
                        과제 완료
                    </label>
                    <div class="card-actions">
                        <div class="card-date-info ${isUrgent && !item.completed ? 'urgent' : ''}" style="margin-right: 0.5rem;">
                            <i data-lucide="clock"></i>
                            <span>${ddayText} (${item.deadline})</span>
                        </div>
                        <button class="btn-icon" onclick="openEditAssignmentModal(${item.id})" title="수정">
                            <i data-lucide="edit-3" style="width:16px; height:16px;"></i>
                        </button>
                        <button class="btn-icon" onclick="deleteScheduleItem(${item.id})" title="삭제" style="color: var(--danger);">
                            <i data-lucide="trash-2" style="width:16px; height:16px;"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 6-C. 시험 관리 탭 렌더링
function renderExams() {
    const query = examSearch.value.toLowerCase().trim();

    const filtered = schedules.filter(item => {
        if (item.type !== 'exam') return false;
        return item.subject.toLowerCase().includes(query) || item.title.toLowerCase().includes(query);
    });

    // 시험 일시 기준 정렬
    filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

    if (filtered.length === 0) {
        examListContainer.innerHTML = `
            <div class="empty-list-placeholder" style="grid-column: 1/-1; padding: 4rem 1rem;">
                <i data-lucide="calendar" style="width:48px; height:48px; margin-bottom:1rem; color:var(--text-muted); display:block; margin-left:auto; margin-right:auto;"></i>
                등록된 시험 일정이 없습니다.
            </div>
        `;
        return;
    }

    examListContainer.innerHTML = filtered.map(item => {
        const examDate = new Date(item.date);
        
        // 날짜/시간 예쁘게 포맷
        const formattedDate = `${examDate.getFullYear()}-${String(examDate.getMonth()+1).padStart(2,'0')}-${String(examDate.getDate()).padStart(2,'0')}`;
        const formattedTime = `${String(examDate.getHours()).padStart(2,'0')}:${String(examDate.getMinutes()).padStart(2,'0')}`;

        return `
            <div class="item-card exam-card" onclick="showDetailModal(${item.id})">
                <div>
                    <div class="card-top">
                        <span class="card-subject">${escapeHTML(item.subject)}</span>
                        <span class="badge" style="background-color: var(--success-light); color: var(--success-dark);">시험 일정</span>
                    </div>
                    <h3 class="card-body-title">${escapeHTML(item.title)}</h3>
                    <div style="font-size:0.85rem; color:var(--text-sub); margin-bottom: 1.5rem; display:flex; flex-direction:column; gap:0.25rem;">
                        <span style="display:flex; align-items:center; gap:0.25rem;"><i data-lucide="map-pin" style="width:14px;"></i> ${escapeHTML(item.location)}</span>
                        <span style="display:flex; align-items:center; gap:0.25rem;"><i data-lucide="clock" style="width:14px;"></i> ${formattedDate} ${formattedTime}</span>
                    </div>
                </div>
                <div class="card-meta-row" onclick="event.stopPropagation()">
                    <span class="text-muted" style="font-size:0.8rem; font-weight:600;">시험 준비에 신경써주세요</span>
                    <div class="card-actions">
                        <button class="btn-icon" onclick="openEditExamModal(${item.id})" title="수정">
                            <i data-lucide="edit-3" style="width:16px; height:16px;"></i>
                        </button>
                        <button class="btn-icon" onclick="deleteScheduleItem(${item.id})" title="삭제" style="color: var(--danger);">
                            <i data-lucide="trash-2" style="width:16px; height:16px;"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ==========================================================================
// 7. 통합 캘린더 렌더링
// ==========================================================================
function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    
    // 타이틀 갱신
    calendarTitle.textContent = `${year}년 ${String(month + 1).padStart(2, '0')}월`;

    // 날짜 연산들
    const firstDayIndex = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const prevLastDate = new Date(year, month, 0).getDate();

    let cellsHTML = '';

    // 1) 이전 달 빈 공간 채우기
    for (let i = firstDayIndex; i > 0; i--) {
        const dateNum = prevLastDate - i + 1;
        cellsHTML += `
            <div class="calendar-cell other-month">
                <div class="cell-number-wrapper">
                    <span class="cell-number">${dateNum}</span>
                </div>
                <div class="calendar-cell-events"></div>
            </div>
        `;
    }

    // 2) 이번 달 일자 채우기
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let day = 1; day <= lastDate; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const cellDate = new Date(year, month, day);
        
        const isToday = (year === today.getFullYear() && month === today.getMonth() && day === today.getDate());
        const cellClass = isToday ? 'calendar-cell today' : 'calendar-cell';

        // 해당 날짜의 과제와 시험 일정 필터링
        const dayEvents = schedules.filter(item => {
            const itemDateStr = item.type === 'assignment' ? item.deadline : item.date.split('T')[0];
            return itemDateStr === dateStr;
        });

        // 이벤트 HTML 빌드
        const eventsHTML = dayEvents.map(item => {
            const isCompleted = item.type === 'assignment' && item.completed;
            const completedClass = isCompleted ? 'completed' : '';
            const prefix = item.type === 'assignment' ? (isCompleted ? '✓ ' : '✍ ') : '⚡ ';
            const itemClass = item.type === 'assignment' ? 'assignment' : 'exam';

            return `
                <div class="cal-event-badge ${itemClass} ${completedClass}" 
                     title="[${escapeHTML(item.subject)}] ${escapeHTML(item.title)}"
                     onclick="showDetailModal(${item.id}, event)">
                     ${prefix}${escapeHTML(item.title)}
                </div>
            `;
        }).join('');

        cellsHTML += `
            <div class="${cellClass}">
                <div class="cell-number-wrapper">
                    <span class="cell-number">${day}</span>
                </div>
                <div class="calendar-cell-events">
                    ${eventsHTML}
                </div>
            </div>
        `;
    }

    // 3) 다음 달 빈 공간 채우기 (전체 7열 구조 맞춤)
    const totalAddedCells = firstDayIndex + lastDate;
    const nextMonthCellsNeeded = (7 - (totalAddedCells % 7)) % 7;
    for (let i = 1; i <= nextMonthCellsNeeded; i++) {
        cellsHTML += `
            <div class="calendar-cell other-month">
                <div class="cell-number-wrapper">
                    <span class="cell-number">${i}</span>
                </div>
                <div class="calendar-cell-events"></div>
            </div>
        `;
    }

    calendarCells.innerHTML = cellsHTML;
}

// ==========================================================================
// 8. CRUD 동작 (추가, 수정, 삭제, 체크박스 토글)
// ==========================================================================

// 과제 완료 체크 박스 토글
window.toggleAssignmentStatus = function(id, event) {
    if (event) event.stopPropagation();
    const item = schedules.find(s => s.id === id);
    if (item && item.type === 'assignment') {
        item.completed = !item.completed;
        saveSchedules();
        renderAll();
    }
};

// 일정 삭제 기능
window.deleteScheduleItem = function(id) {
    if (confirm('정말로 이 일정을 삭제하시겠습니까?')) {
        schedules = schedules.filter(s => s.id !== id);
        saveSchedules();
        renderAll();
        closeModal(detailModal);
    }
};

// 과제 등록/수정 모달 열기
window.openAddAssignmentModal = function() {
    asmModalTitle.textContent = '새 과제 추가';
    assignmentForm.reset();
    asmIdInput.value = '';
    
    // 마감일 기본값 설정 (오늘 기준)
    asmDeadlineInput.value = new Date().toISOString().split('T')[0];
    
    openModal(assignmentModal);
};

window.openEditAssignmentModal = function(id) {
    const item = schedules.find(s => s.id === id);
    if (!item) return;
    
    asmModalTitle.textContent = '과제 수정';
    asmIdInput.value = item.id;
    asmSubjectInput.value = item.subject;
    asmTitleInput.value = item.title;
    asmDescInput.value = item.description;
    asmDeadlineInput.value = item.deadline;
    asmImportanceInput.value = item.importance;
    
    openModal(assignmentModal);
};

// 시험 등록/수정 모달 열기
window.openAddExamModal = function() {
    exModalTitle.textContent = '새 시험 추가';
    examForm.reset();
    exIdInput.value = '';
    
    // 시험날짜 기본값 설정 (오늘 현재시간 기준 분 단위 정규화)
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    exDateInput.value = now.toISOString().slice(0, 16);

    openModal(examModal);
};

window.openEditExamModal = function(id) {
    const item = schedules.find(s => s.id === id);
    if (!item) return;
    
    exModalTitle.textContent = '시험 일정 수정';
    exIdInput.value = item.id;
    exSubjectInput.value = item.subject;
    exTitleInput.value = item.title;
    exDateInput.value = item.date;
    exLocationInput.value = item.location;
    
    openModal(examModal);
};

// 상세 팝업창 띄우기
window.showDetailModal = function(id, event) {
    if (event) event.stopPropagation(); // 캘린더 등 셀 중복 클릭 방지
    const item = schedules.find(s => s.id === id);
    if (!item) return;

    detailTitle.textContent = item.title;
    detailSubject.textContent = item.subject;

    if (item.type === 'assignment') {
        detailTypeBadge.innerHTML = `<span class="badge badge-primary">과제</span>`;
        detailDate.textContent = `${item.deadline} 까지`;
        detailImportance.textContent = `중요도: ${item.importance}`;
        
        // 중요도 색상 배지 반영
        detailImportance.className = 'badge';
        if (item.importance === '높음') detailImportance.classList.add('badge-danger');
        else if (item.importance === '보통') detailImportance.classList.add('badge-warning');
        else detailImportance.classList.add('badge-primary');

        detailImportanceWrapper.classList.remove('hidden');
        detailLocationWrapper.classList.add('hidden');
        detailDesc.textContent = item.description || '상세 내용 없음';
        
        detailEditBtn.onclick = () => {
            closeModal(detailModal);
            openEditAssignmentModal(item.id);
        };
    } else {
        detailTypeBadge.innerHTML = `<span class="badge badge-warning" style="background-color: var(--success-light); color: var(--success-dark);">시험</span>`;
        
        const examDate = new Date(item.date);
        const formattedDate = `${examDate.getFullYear()}년 ${examDate.getMonth()+1}월 ${examDate.getDate()}일 ${String(examDate.getHours()).padStart(2,'0')}:${String(examDate.getMinutes()).padStart(2,'0')}`;
        
        detailDate.textContent = formattedDate;
        detailLocation.textContent = item.location;
        
        detailImportanceWrapper.classList.add('hidden');
        detailLocationWrapper.classList.remove('hidden');
        detailDesc.textContent = '장소와 시간을 필히 엄수하시기 바랍니다.';
        
        detailEditBtn.onclick = () => {
            closeModal(detailModal);
            openEditExamModal(item.id);
        };
    }

    openModal(detailModal);
};

// 모달 공통 함수
function openModal(modalEl) {
    modalEl.classList.remove('hidden');
    lucide.createIcons();
}

function closeModal(modalEl) {
    modalEl.classList.add('hidden');
}

// ==========================================================================
// 9. 사용자 회원가입 및 로그인 비즈니스 로직
// ==========================================================================
function getStoredUsers() {
    const users = localStorage.getItem('cp_users');
    return users ? JSON.parse(users) : [];
}

function signup(id, name, email, dept, sid, password) {
    const users = getStoredUsers();
    
    // 중복 아이디 검증
    if (users.some(u => u.id === id)) {
        alert('이미 존재하는 아이디입니다.');
        return false;
    }

    const newUser = { id, name, email, dept, sid, password };
    users.push(newUser);
    localStorage.setItem('cp_users', JSON.stringify(users));
    alert('회원가입이 완료되었습니다! 로그인해 주세요.');
    return true;
}

function login(id, password) {
    const users = getStoredUsers();
    const user = users.find(u => u.id === id && u.password === password);
    
    if (user) {
        currentUser = user;
        localStorage.setItem('cp_current_user', JSON.stringify(currentUser));
        loadAppData();
        return true;
    } else {
        alert('아이디 또는 비밀번호가 잘못되었습니다.');
        return false;
    }
}

function logout() {
    currentUser = null;
    schedules = [];
    localStorage.removeItem('cp_current_user');
    showAuthScreen();
}

// ==========================================================================
// 10. 이벤트 리스너 설정
// ==========================================================================
function setupEventListeners() {
    // 탭 클릭 이벤트 바인딩
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    // 모바일 햄버거 메뉴 토글
    mobileMenuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
    });

    // 회원가입 카드 전환 리스너
    goSignupBtn.addEventListener('click', () => {
        loginCard.classList.add('hidden');
        signupCard.classList.remove('hidden');
        signupForm.reset();
        lucide.createIcons();
    });

    goLoginBtn.addEventListener('click', () => {
        signupCard.classList.add('hidden');
        loginCard.classList.remove('hidden');
        loginForm.reset();
        lucide.createIcons();
    });

    // 로그인 실행
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('login-id').value.trim();
        const pw = document.getElementById('login-pw').value;
        login(id, pw);
    });

    // 회원가입 실행
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('signup-id').value.trim();
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const dept = document.getElementById('signup-dept').value.trim();
        const sid = document.getElementById('signup-sid').value.trim();
        const pw = document.getElementById('signup-pw').value;

        if (pw.length < 6) {
            alert('비밀번호는 영문, 숫자 조합 6자 이상이어야 합니다.');
            return;
        }

        const success = signup(id, name, email, dept, sid, pw);
        if (success) {
            signupCard.classList.add('hidden');
            loginCard.classList.remove('hidden');
            loginForm.reset();
            lucide.createIcons();
        }
    });

    // 로그아웃
    logoutBtn.addEventListener('click', logout);

    // 모달 닫기 공통 설정
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            closeModal(assignmentModal);
            closeModal(examModal);
            closeModal(detailModal);
        });
    });
    
    // 모달 바깥 백드롭 영역 클릭 시 닫기
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
        backdrop.addEventListener('click', () => {
            closeModal(assignmentModal);
            closeModal(examModal);
            closeModal(detailModal);
        });
    });

    // 과제 필터 및 실시간 검색 리스너
    assignmentSearch.addEventListener('input', renderAssignments);
    assignmentImportanceFilter.addEventListener('change', renderAssignments);
    assignmentStatusFilter.addEventListener('change', renderAssignments);
    btnOpenAssignmentModal.addEventListener('click', openAddAssignmentModal);

    // 시험 필터 및 검색 리스너
    examSearch.addEventListener('input', renderExams);
    btnOpenExamModal.addEventListener('click', openAddExamModal);

    // 캘린더 월 이동 리스너
    calPrevBtn.addEventListener('click', () => {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    });

    calNextBtn.addEventListener('click', () => {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    });

    // 과제 폼 서브밋 (추가 및 수정)
    assignmentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = asmIdInput.value;
        const subject = asmSubjectInput.value.trim();
        const title = asmTitleInput.value.trim();
        const description = asmDescInput.value.trim();
        const deadline = asmDeadlineInput.value;
        const importance = asmImportanceInput.value;

        if (id) {
            // 수정 모드
            const item = schedules.find(s => s.id === parseInt(id));
            if (item) {
                item.subject = subject;
                item.title = title;
                item.description = description;
                item.deadline = deadline;
                item.importance = importance;
            }
        } else {
            // 새 일정 등록
            const newItem = {
                id: Date.now(),
                type: 'assignment',
                subject,
                title,
                description,
                deadline,
                importance,
                completed: false
            };
            schedules.push(newItem);
        }

        saveSchedules();
        closeModal(assignmentModal);
        renderAll();
    });

    // 시험 폼 서브밋 (추가 및 수정)
    examForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = exIdInput.value;
        const subject = exSubjectInput.value.trim();
        const title = exTitleInput.value.trim();
        const date = exDateInput.value; // datetime-local format
        const location = exLocationInput.value.trim();

        if (id) {
            // 수정 모드
            const item = schedules.find(s => s.id === parseInt(id));
            if (item) {
                item.subject = subject;
                item.title = title;
                item.date = date;
                item.location = location;
            }
        } else {
            // 새 일정 등록
            const newItem = {
                id: Date.now(),
                type: 'exam',
                subject,
                title,
                date,
                location
            };
            schedules.push(newItem);
        }

        saveSchedules();
        closeModal(examModal);
        renderAll();
    });
}

// HTML 문자열 이스케이프 유틸리티 (XSS 방지)
function escapeHTML(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// ==========================================================================
// 11. 초기화 실행
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadAppData();
    // 초기 로딩 후 아이콘 렌더링
    lucide.createIcons();
});
