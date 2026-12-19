/*
 * AI·에듀테크 활용 약속 바인더 — 콘텐츠 데이터
 * 근거: 서울특별시교육청 「AI·에듀테크 공교육 도입 및 활용 가이드라인」(v1.0)
 *       5대 핵심 가치(15쪽), 중학교 활용 전·중·후 '핵심가치 스스로 확인하기'(47~48쪽)
 *
 * [추후 교체 가이드]
 * - 4컷 만화 그림: 각 가치의 comic.panels[i].image 에 상대 경로(예: "assets/comic_1_1.png")를 입력
 * - 상황 미션: 각 가치의 mission.ready 를 true 로 바꾸고 prompt / options / feedback 입력
 * - 생성형 AI로 만든 그림·목소리일 경우 caption 에 "생성형 AI로 제작" 표기
 */

window.PLEDGE_DATA = {
  // ===== 여기만 고치면 앱 전체 내용이 바뀝니다 =====
  schoolName: "목운중학교",
  schoolEmblem: "assets/school_emblem.svg", // 예: "assets/school_emblem.png" (맨 앞 / 없이 상대 경로)
  schoolEmblemIsAi: false, // 생성형 AI로 만든 그림이면 true
  appTitle: "AI·에듀테크 활용 약속",
  appSubtitle: "투명 포토카드 & 탑로더 바인더",
  guidelineBanner:
    "서울특별시교육청 「AI·에듀테크 공교육 도입 및 활용 가이드라인」을 바탕으로 만들었습니다.",
  guidelineSource:
    "서울특별시교육청 「AI·에듀테크 공교육 도입 및 활용 가이드라인」",
  pledgeStatement:
    "나는 목운중학교 학생으로서 5대 핵심 가치를 지키며, 스스로 생각하고 안전하게 AI·에듀테크를 활용하는 건강한 디지털 시민이 될 것을 다짐합니다.",
  values: [
    {
      id: "agency",
      order: "01",
      name: "주도성",
      english: "Agency",
      shortLabel: "주도성",
      accent: "#2B8BFF",
      accentSoft: "#89c2ff",
      accentGlow: "rgba(43, 139, 255, 0.36)",
      cardGradient: ["#1962d6", "#2B8BFF", "#6bb6ff"],
      badgeImage: "assets/badge_agency.png", // 예: "assets/badge_agency.png"
      badgeIsAi: true,
      tagline: "AI는 도구일 뿐, 최종 판단의 주체는 나입니다.",
      iconKey: "compass",
      originalText: "AI·에듀테크는 교육을 지원하는 도구이며, 교육의 최종 판단과 의사결정의 주체는 인간입니다. 교육공동체는 기술을 비판적으로 이해하고 주도적으로 활용합니다.",
      originalSource: "(15쪽 원문)",
      keyPoints: [
        { phase: "활용 전", text: "AI·에듀테크를 활용하기 전 스스로 먼저 생각하고 계획을 세웁니다.", source: "활용 전·47쪽" },
        { phase: "활용 중", text: "AI·에듀테크가 답변한 결과물의 원자료(뉴스, 통계, 공식 자료 등)를 직접 확인하여 비판적으로 검토합니다.", source: "활용 중·47쪽" },
        { phase: "활용 후", text: "최종 결과물에 나의 주체적인 고민과 사고 과정을 담습니다.", source: "활용 후·48쪽" },
      ],
      comic: {
        ready: true,
        title: "주도성 4컷 만화",
        guide: "",
        panels: [
          { cut: "1컷", speaker: "지호", caption: "AI가 정리해 줬네, 바로 발표에 써야지.", image: "assets/comic_agency_1.jpg", audio: "assets/voice_agency_1.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "2컷", speaker: "지호", caption: "그럴듯하니까 그냥 그대로 옮겨 적자.", image: "assets/comic_agency_2.jpg", audio: "assets/voice_agency_2.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "3컷", speaker: "민서", caption: "잠깐, 원자료가 맞는지 직접 확인해 보자.", image: "assets/comic_agency_3.jpg", audio: "assets/voice_agency_3.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "4컷", speaker: "지호", caption: "직접 확인하니까 틀린 숫자를 찾았어!", image: "assets/comic_agency_4.jpg", audio: "assets/voice_agency_4.mp3", isAiGenerated: true, audioIsAi: true },
        ],
      },
      mission: {
        ready: false,
        title: "주도성 상황 미션",
        guide: "(미션 자리)",
        sourceHint: "",
        sampleChoices: ["(선택지 A 자리)", "(선택지 B 자리)"],
      },
      promises: [
        { id: "agency-1", phase: "활용 전", text: "AI·에듀테크를 활용하기 전에 스스로 먼저 생각하고 계획을 세우겠습니다.", shortText: "활용 전 스스로 생각하고 계획 세우기", source: "(활용 전·47쪽)" },
        { id: "agency-2", phase: "활용 중", text: "AI의 답변을 그대로 믿지 않고 뉴스·통계·공식 자료 같은 원자료를 직접 확인하겠습니다.", shortText: "AI 답변의 원자료를 직접 확인하기", source: "(활용 중·47쪽)" },
        { id: "agency-3", phase: "활용 후", text: "최종 결과물에 나의 주체적인 고민과 사고 과정을 담겠습니다.", shortText: "결과물에 내 고민과 사고 과정 담기", source: "(활용 후·48쪽)" },
      ],
    },
    {
      id: "purpose",
      order: "02",
      name: "합목적성",
      english: "Purposefulness",
      shortLabel: "합목적성",
      accent: "#14C88A",
      accentSoft: "#7ef0c2",
      accentGlow: "rgba(20, 200, 138, 0.36)",
      cardGradient: ["#0a8c62", "#14C88A", "#68e8b8"],
      badgeImage: "assets/badge_purpose.png", // 예: "assets/badge_purpose.png"
      badgeIsAi: true,
      tagline: "기술보다 배움과 성장이 목적이 되게 씁니다.",
      iconKey: "target",
      originalText: "기술 도입 자체를 목적화하지 않으며, 학생의 성장과 교육의 본질에 실질적으로 기여하는 경우에 한하여 도입·활용합니다.",
      originalSource: "(15쪽 원문)",
      keyPoints: [
        { phase: "활용 전", text: "디벗과 AI·에듀테크 도구 사용 목적이 학습 목표와 명확히 연결되어 있는지 확인합니다.", source: "활용 전·47쪽" },
        { phase: "활용 중", text: "AI·에듀테크에게 바로 정답을 요구하는 것이 아니라, 먼저 스스로 고민해보며 학습에 도움이 되도록 활용합니다.", source: "활용 중·47쪽" },
        { phase: "활용 후", text: "AI·에듀테크 활용 과정에서 내가 무엇을 새롭게 배웠는지 스스로 성찰합니다.", source: "활용 후·48쪽" },
      ],
      comic: {
        ready: true,
        title: "합목적성 4컷 만화",
        guide: "",
        panels: [
          { cut: "1컷", speaker: "지호", caption: "이 문제 어렵네, 디벗을 꺼내 볼까?", image: "assets/comic_purpose_1.jpg", audio: "assets/voice_purpose_1.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "2컷", speaker: "지호", caption: "그냥 AI한테 바로 정답만 물어보자.", image: "assets/comic_purpose_2.jpg", audio: "assets/voice_purpose_2.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "3컷", speaker: "선생님", caption: "먼저 고민하고 힌트만 얻어 보면 어떨까?", image: "assets/comic_purpose_3.jpg", audio: "assets/voice_purpose_3.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "4컷", speaker: "지호", caption: "내 힘으로 풀어 보니 훨씬 잘 이해돼!", image: "assets/comic_purpose_4.jpg", audio: "assets/voice_purpose_4.mp3", isAiGenerated: true, audioIsAi: true },
        ],
      },
      mission: {
        ready: false,
        title: "합목적성 상황 미션",
        guide: "(미션 자리)",
        sourceHint: "",
        sampleChoices: ["(선택지 A 자리)", "(선택지 B 자리)"],
      },
      promises: [
        { id: "purpose-1", phase: "활용 전", text: "도구를 쓰는 목적이 오늘의 학습 목표와 이어지는지 먼저 확인하겠습니다.", shortText: "학습 목표에 맞는지 먼저 확인하기", source: "(활용 전·47쪽)" },
        { id: "purpose-2", phase: "활용 중", text: "바로 정답을 요구하지 않고, 먼저 스스로 고민하며 공부에 도움 되게 쓰겠습니다.", shortText: "정답 대신 먼저 고민하며 활용하기", source: "(활용 중·47쪽)" },
        { id: "purpose-3", phase: "활용 후", text: "활용하면서 무엇을 새롭게 배웠는지 스스로 돌아보겠습니다.", shortText: "새롭게 배운 점 스스로 돌아보기", source: "(활용 후·48쪽)" },
      ],
    },
    {
      id: "inclusion",
      order: "03",
      name: "포용성",
      english: "Inclusiveness",
      shortLabel: "포용성",
      accent: "#FF5EA8",
      accentSoft: "#ff9ec9",
      accentGlow: "rgba(255, 94, 168, 0.36)",
      cardGradient: ["#c72e7a", "#FF5EA8", "#ff99c8"],
      badgeImage: "assets/badge_inclusion.png", // 예: "assets/badge_inclusion.png"
      badgeIsAi: true,
      tagline: "누구도 빠지지 않고 함께 참여하며 성장합니다.",
      iconKey: "hands",
      originalText: "기술 활용이 특정 학생에게 유리하거나 불리하게 작용하지 않도록 하며, 모든 학생의 참여 기회를 보장하고 학습 격차 완화에 기여하는 방향으로 운영합니다.",
      originalSource: "(15쪽 원문)",
      keyPoints: [
        { phase: "활용 전", text: "AI·에듀테크 활용에 어려움을 겪는 친구가 있다면 어떻게 협력하고 함께 성장할 수 있는지 고민합니다.", source: "활용 전·47쪽" },
        { phase: "활용 중", text: "디벗과 AI·에듀테크 활용 중 타인을 존중하는 사이버 예절을 지킵니다.", source: "활용 중·47쪽" },
        { phase: "활용 후", text: "AI·에듀테크 활용을 통해 나 혼자만의 성취가 아니라, 친구들과 함께 성장하도록 합니다.", source: "활용 후·48쪽" },
      ],
      comic: {
        ready: true,
        title: "포용성 4컷 만화",
        guide: "",
        panels: [
          { cut: "1컷", speaker: "지호", caption: "내 과제는 벌써 다 했네, 제출해야지.", image: "assets/comic_inclusion_1.jpg", audio: "assets/voice_inclusion_1.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "2컷", speaker: "지호", caption: "옆자리 민서가 막혔는데 그냥 낼까?", image: "assets/comic_inclusion_2.jpg", audio: "assets/voice_inclusion_2.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "3컷", speaker: "지호", caption: "아니야, 나란히 보며 방법을 같이 찾자.", image: "assets/comic_inclusion_3.jpg", audio: "assets/voice_inclusion_3.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "4컷", speaker: "민서", caption: "고마워 지호야, 덕분에 나도 완성했어!", image: "assets/comic_inclusion_4.jpg", audio: "assets/voice_inclusion_4.mp3", isAiGenerated: true, audioIsAi: true },
        ],
      },
      mission: {
        ready: false,
        title: "포용성 상황 미션",
        guide: "(미션 자리)",
        sourceHint: "",
        sampleChoices: ["(선택지 A 자리)", "(선택지 B 자리)"],
      },
      promises: [
        { id: "inclusion-1", phase: "활용 전", text: "활용을 어려워하는 친구가 있으면 함께 돕고 협력할 방법을 고민하겠습니다.", shortText: "어려워하는 친구와 협력할 방법 찾기", source: "(활용 전·47쪽)" },
        { id: "inclusion-2", phase: "활용 중", text: "디벗과 AI·에듀테크를 쓸 때 다른 사람을 존중하는 사이버 예절을 지키겠습니다.", shortText: "타인을 존중하는 사이버 예절 지키기", source: "(활용 중·47쪽)" },
        { id: "inclusion-3", phase: "활용 후", text: "나 혼자만 잘하는 것이 아니라 친구들과 함께 성장하도록 활용하겠습니다.", shortText: "혼자가 아니라 친구와 함께 성장하기", source: "(활용 후·48쪽)" },
      ],
    },
    {
      id: "safety",
      order: "04",
      name: "안전성",
      english: "Safety",
      shortLabel: "안전성",
      accent: "#FF8A2B",
      accentSoft: "#ffbc80",
      accentGlow: "rgba(255, 138, 43, 0.38)",
      cardGradient: ["#d95f08", "#FF8A2B", "#ffc078"],
      badgeImage: "assets/badge_safety.png", // 예: "assets/badge_safety.png"
      badgeIsAi: true,
      tagline: "오류와 위험으로부터 나와 개인정보를 지킵니다.",
      iconKey: "shield",
      originalText: "교육 활동 중 발생할 수 있는 기술적 오류, 개인정보 침해, 정서적 의존 및 유해 콘텐츠 노출 등으로부터 학생의 신체적 안전, 정서적 안녕, 정보 보안을 빈틈없이 보호합니다.",
      originalSource: "(15쪽 원문)",
      keyPoints: [
        { phase: "활용 전", text: "실제 인물의 개인정보(이름, 주소, 전화번호, 계정 정보 등)를 타인이나 AI에게 노출·입력하지 않도록 합니다.", source: "활용 전·47쪽" },
        { phase: "활용 중", text: "선생님이 안내하지 않은 출처가 불분명한 외부 사이트를 함부로 클릭하여 접속하지 않습니다.", source: "활용 중·47쪽" },
        { phase: "활용 후", text: "AI의 답변에 특정 성별, 인종, 문화 등에 대한 편견이나 차별적인 내용이 포함되어 있지는 않은지 확인합니다.", source: "활용 후·48쪽" },
      ],
      comic: {
        ready: true,
        title: "안전성 4컷 만화",
        guide: "",
        panels: [
          { cut: "1컷", speaker: "지호", caption: "AI한테 동아리 홍보문 부탁해 볼까?", image: "assets/comic_safety_1.jpg", audio: "assets/voice_safety_1.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "2컷", speaker: "지호", caption: "연락처랑 친구 이름도 같이 넣어 버리자.", image: "assets/comic_safety_2.jpg", audio: "assets/voice_safety_2.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "3컷", speaker: "민서", caption: "잠깐, 실제 개인정보는 넣으면 안 돼!", image: "assets/comic_safety_3.jpg", audio: "assets/voice_safety_3.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "4컷", speaker: "지호", caption: "개인정보는 빼고 안전하게 요청 완료!", image: "assets/comic_safety_4.jpg", audio: "assets/voice_safety_4.mp3", isAiGenerated: true, audioIsAi: true },
        ],
      },
      mission: {
        ready: false,
        title: "안전성 상황 미션",
        guide: "(미션 자리)",
        sourceHint: "",
        sampleChoices: ["(선택지 A 자리)", "(선택지 B 자리)"],
      },
      promises: [
        { id: "safety-1", phase: "활용 전", text: "이름·주소·전화번호·계정 정보 같은 실제 인물의 개인정보를 AI에 입력하거나 노출하지 않겠습니다.", shortText: "개인정보를 AI에 입력·노출하지 않기", source: "(활용 전·47쪽)" },
        { id: "safety-2", phase: "활용 중", text: "선생님이 안내하지 않은 출처 불분명한 외부 사이트에 함부로 접속하지 않겠습니다.", shortText: "출처 불분명한 외부 사이트 접속 금지", source: "(활용 중·47쪽)" },
        { id: "safety-3", phase: "활용 후", text: "AI의 답변에 성별·인종·문화 등에 대한 편견이나 차별이 없는지 확인하겠습니다.", shortText: "AI 답변의 편견·차별 여부 확인하기", source: "(활용 후·48쪽)" },
      ],
    },
    {
      id: "transparency",
      order: "05",
      name: "투명성",
      english: "Transparency",
      shortLabel: "투명성",
      accent: "#8C5CFF",
      accentSoft: "#c7adff",
      accentGlow: "rgba(140, 92, 255, 0.38)",
      cardGradient: ["#5832c4", "#8C5CFF", "#bba0ff"],
      badgeImage: "assets/badge_transparency.png", // 예: "assets/badge_transparency.png"
      badgeIsAi: true,
      tagline: "AI 활용 여부와 출처를 분명하게 밝힙니다.",
      iconKey: "prism",
      originalText: "AI 활용 여부와 데이터 사용 범위를 명확히 알리고, AI가 어떻게 결과를 도출했는지 누구나 이해할 수 있도록 하여 신뢰 기반의 교육 환경을 조성합니다.",
      originalSource: "(15쪽 원문)",
      keyPoints: [
        { phase: "활용 전", text: "선생님이 사전에 안내해주신 AI·에듀테크 활용 허용 범위를 정확히 확인합니다.", source: "활용 전·47쪽" },
        { phase: "활용 중", text: "AI·에듀테크가 근거로 제시한 원자료를 나중에 출처로 밝히기 위해 정리합니다.", source: "활용 중·47쪽" },
        { phase: "활용 후", text: "과도한 AI·에듀테크 사용으로 나의 신체적·정신적 건강(수면·운동·대인 관계 등)을 해치지 않도록 합니다.", source: "활용 후·48쪽" },
      ],
      comic: {
        ready: true,
        title: "투명성 4컷 만화",
        guide: "",
        panels: [
          { cut: "1컷", speaker: "지호", caption: "AI가 찾은 자료로 보고서를 다 썼다!", image: "assets/comic_transparency_1.jpg", audio: "assets/voice_transparency_1.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "2컷", speaker: "지호", caption: "귀찮은데 출처 창은 그냥 닫아 버릴까?", image: "assets/comic_transparency_2.jpg", audio: "assets/voice_transparency_2.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "3컷", speaker: "선생님", caption: "잠깐, 근거 자료 출처는 꼭 챙겨 적자.", image: "assets/comic_transparency_3.jpg", audio: "assets/voice_transparency_3.mp3", isAiGenerated: true, audioIsAi: true },
          { cut: "4컷", speaker: "지호", caption: "원자료 출처를 깔끔하게 정리해 두었어!", image: "assets/comic_transparency_4.jpg", audio: "assets/voice_transparency_4.mp3", isAiGenerated: true, audioIsAi: true },
        ],
      },
      mission: {
        ready: false,
        title: "투명성 상황 미션",
        guide: "(미션 자리)",
        sourceHint: "",
        sampleChoices: ["(선택지 A 자리)", "(선택지 B 자리)"],
      },
      promises: [
        { id: "transparency-1", phase: "활용 전", text: "선생님이 미리 안내한 AI·에듀테크 활용 허용 범위를 정확히 확인하겠습니다.", shortText: "선생님이 안내한 허용 범위 확인하기", source: "(활용 전·47쪽)" },
        { id: "transparency-2", phase: "활용 중", text: "AI가 근거로 제시한 원자료를 나중에 출처로 밝힐 수 있게 정리하겠습니다.", shortText: "근거 원자료를 출처용으로 정리하기", source: "(활용 중·47쪽)" },
        { id: "transparency-3", phase: "활용 후", text: "지나친 사용으로 수면·운동·대인 관계 같은 나의 건강을 해치지 않도록 조절하겠습니다.", shortText: "과도한 사용을 줄여 내 건강 지키기", source: "(활용 후·48쪽)" },
      ],
    },
  ],
};
