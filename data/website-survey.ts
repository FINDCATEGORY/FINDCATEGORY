import type { InquiryBudgetRange, InquiryProjectType, InquiryTimeline } from "@/lib/validations/inquiry"

export type SurveyCategoryId = "web" | "design" | "video" | "art"
export type BuildModeId = "custom" | "template"

export interface SurveyChoiceOption {
  id: string
  label: string
  description?: string
  badge?: string
  /** 선택 시 같은 단계의 다른 항목들을 해제하는 배타적 옵션 여부 */
  exclusive?: boolean
  /** 선택 시 직접 입력 필드를 활성화하는 기타 옵션 여부 */
  isOther?: boolean
  /** 분위기/스타일 칩 미리보기용 컬러 점(선택) */
  swatchColors?: string[]
}

export interface SurveyCategoryEntry {
  id: SurveyCategoryId
  projectType: InquiryProjectType
  title: string
  shortTitle: string
  subtitle: string
  tags: string[]
  accentDot: string
}

export interface CategorySurveyConfig {
  id: SurveyCategoryId
  label: string
  step1: {
    question: string
    description: string
    options: Array<{
      id: BuildModeId
      code: "A" | "B"
      title: string
      subtitle: string
      badge: string
      highlights: string[]
    }>
  }
  step2: {
    question: string
    description: string
    options: SurveyChoiceOption[]
    otherPlaceholder: string
    /** 홈페이지 제작 B(템플릿 커스텀) 선택 시 갤러리 화면으로 분기 여부 */
    hasTemplateGallery?: boolean
  }
  step3: {
    question: string
    description: string
    brandLabel: string
    brandPlaceholder: string
    introLabel: string
    introPlaceholder: string
    quickExamples: string[]
  }
  step4: {
    question: string
    description: string
    options: SurveyChoiceOption[]
  }
  step5: {
    question: string
    description: string
    options: SurveyChoiceOption[]
    defaultSelectedIds: string[]
  }
  step6: {
    question: string
    description: string
    options: SurveyChoiceOption[]
  }
  step7: {
    question: string
    description: string
    styleLabel: string
    styles: SurveyChoiceOption[]
    urlLabel: string
    urlPlaceholder: string
    urlHint: string
  }
  step8: {
    question: string
    description: string
    options: SurveyChoiceOption[]
  }
  step9: {
    question: string
    description: string
  }
  step10: {
    question: string
    description: string
    submitCta: string
  }
}

export const SURVEY_ENTRY_CATEGORIES: SurveyCategoryEntry[] = [
  {
    id: "web",
    projectType: "ai-web",
    title: "홈페이지 제작",
    shortTitle: "홈페이지",
    subtitle: "AI 맞춤 웹사이트 · 기존 템플릿 커스텀",
    tags: ["AI 맞춤 설계", "템플릿 커스텀", "쇼핑몰·랜딩"],
    accentDot: "bg-blue-500",
  },
  {
    id: "design",
    projectType: "design",
    title: "디자인",
    shortTitle: "디자인",
    subtitle: "로고·브랜딩 · 상세페이지 · SNS · 인쇄물",
    tags: ["브랜드 BI/CI", "상세페이지", "SNS·인쇄물"],
    accentDot: "bg-violet-500",
  },
  {
    id: "video",
    projectType: "video",
    title: "영상",
    shortTitle: "영상",
    subtitle: "브랜드 필름 · 숏폼(릴스/쇼츠) · 모션그래픽",
    tags: ["홍보 영상", "릴스·쇼츠", "모션그래픽"],
    accentDot: "bg-rose-500",
  },
  {
    id: "art",
    projectType: "art-drawing",
    title: "아트드로잉",
    shortTitle: "아트드로잉",
    subtitle: "커스텀 일러스트 · 굿즈 원화 · 인물·공간 드로잉",
    tags: ["맞춤 일러스트", "굿즈 아트워크", "인물·공간 드로잉"],
    accentDot: "bg-emerald-500",
  },
]

export const SURVEY_SCHEDULE_OPTIONS: Array<{
  id: InquiryTimeline
  label: string
  hint: string
}> = [
  { id: "within-1w", label: "1주 이내 (빠른 제작)", hint: "핵심 구성 위주로 신속 오픈" },
  { id: "2-3w", label: "2~3주 이내", hint: "표준 기획 · 디자인 · 제작" },
  { id: "over-1m", label: "1개월 이상", hint: "충분한 리서치와 높은 완성도" },
  { id: "flexible", label: "일정 협의 가능", hint: "상담 후 최적 일정 조율" },
]

export const SURVEY_BUDGET_TIERS: Array<{
  id: InquiryBudgetRange
  label: string
  hint: string
}> = [
  { id: "under-50", label: "50만 원 미만", hint: "간단한 단일 제작 · 경량 커스텀" },
  { id: "50-100", label: "50만~100만 원", hint: "템플릿 커스텀 · 랜딩 · 기본 패키지" },
  { id: "100-300", label: "100만~300만 원", hint: "AI 맞춤 제작 · 브랜드 패키지" },
  { id: "over-300", label: "300만 원 이상", hint: "고도화 기능 · 풀 프로덕션" },
  { id: "undecided", label: "견적 상담 후 결정", hint: "기획 정리 후 합리적 견적 제안" },
]

export const STEP_SHORT_LABELS: Record<number, string> = {
  0: "의뢰 분야",
  1: "제작 방식",
  2: "목적 · 유형",
  3: "비즈니스 소개",
  4: "핵심 타겟",
  5: "구성 · 품목",
  6: "필수 기능 · 옵션",
  7: "분위기 · 레퍼런스",
  8: "보유 자료",
  9: "일정 · 예산",
  10: "연락처 · 접수",
}

export const CATEGORY_SURVEY_CONFIGS: Record<SurveyCategoryId, CategorySurveyConfig> = {
  web: {
    id: "web",
    label: "홈페이지 제작",
    step1: {
      question: "어떤 방식으로 홈페이지를 시작할까요?",
      description: "원하시는 제작 방식을 선택해 주세요. 선택에 맞춰 다음 단계가 연결됩니다.",
      options: [
        {
          id: "custom",
          code: "A",
          title: "내 비즈니스에 맞춘 새로운 웹사이트 제작",
          subtitle: "AI 맞춤 설계로 브랜드에 꼭 맞는 구조와 디자인을 새로 만듭니다.",
          badge: "AI 맞춤 설계",
          highlights: ["브랜드 맞춤 기획", "차별화된 레이아웃", "유연한 기능 확장"],
        },
        {
          id: "template",
          code: "B",
          title: "검증된 레이아웃의 기존 템플릿 선택 후 커스텀",
          subtitle: "완성도 높은 템플릿을 먼저 고르고, 내 브랜드 내용과 컬러로 빠르게 바꿉니다.",
          badge: "템플릿 커스텀",
          highlights: ["템플릿 먼저 선택", "합리적인 비용", "빠른 오픈 가능"],
        },
      ],
    },
    step2: {
      question: "만드시려는 웹사이트의 가장 큰 목적은 무엇인가요?",
      description: "가장 가까운 목적을 하나 선택해 주세요.",
      hasTemplateGallery: true,
      otherPlaceholder: "예) 사내 아카이브, 행사 안내 및 티켓 예매 사이트 등",
      options: [
        {
          id: "brand-official",
          label: "기업 / 브랜드 공식 홈페이지",
          description: "회사·브랜드의 신뢰도와 정체성을 보여주는 공식 사이트",
        },
        {
          id: "product-landing",
          label: "제품 / 서비스 소개 (랜딩페이지)",
          description: "핵심 장점을 강조하고 상담·신청 전환에 집중한 페이지",
        },
        {
          id: "commerce-booking",
          label: "쇼핑몰 / 예약 및 결제 연동 사이트",
          description: "상품 판매, 장바구니, 예약·결제 흐름이 필요한 사이트",
        },
        {
          id: "portfolio-personal",
          label: "포트폴리오 / 개인 브랜딩",
          description: "작업물, 경력, 크리에이터 브랜드를 돋보이게 하는 사이트",
        },
        {
          id: "other",
          label: "기타 (직접 입력)",
          description: "위 항목 외에 원하시는 웹사이트 목적을 적어주세요",
          isOther: true,
        },
      ],
    },
    step3: {
      question: "어떤 업종인가요? 브랜드(회사) 이름과 주요 사업을 간단히 알려주세요.",
      description: "한두 줄로 편하게 적어 주시면 업종에 딱 맞는 구성으로 제안해 드립니다.",
      brandLabel: "브랜드 / 회사명",
      brandPlaceholder: "예) 패브릭 아카이브",
      introLabel: "업종 및 주요 사업 소개 (1~2줄)",
      introPlaceholder: "예) 고품질 원단 큐레이션 및 패션 소재 매거진",
      quickExamples: [
        "패션·라이프스타일 브랜드",
        "IT·AI 솔루션 스타트업",
        "F&B·카페·공간 스튜디오",
        "전문 서비스·컨설팅·병의원",
      ],
    },
    step4: {
      question: "이 웹사이트에 주로 방문할 고객은 누구인가요?",
      description: "핵심 방문자에 맞춰 문구 톤과 화면 흐름을 설계합니다.",
      options: [
        {
          id: "b2c",
          label: "일반 소비자 (B2C)",
          description: "제품을 직접 구매하거나 서비스를 이용하는 개인 고객",
        },
        {
          id: "b2b",
          label: "기업 및 파트너사 (B2B)",
          description: "제휴, 납품, 도입 문의를 검토하는 기업 담당자",
        },
        {
          id: "investor-recruit",
          label: "투자자 및 채용 지원자",
          description: "기업의 비전, 성장 지표, 팀 문화를 확인하려는 방문자",
        },
        {
          id: "community",
          label: "특정 취향/관심사 커뮤니티",
          description: "취향·콘텐츠·팬덤을 공유하고 소통하는 타겟층",
        },
      ],
    },
    step5: {
      question: "웹사이트에 꼭 들어가야 할 메뉴(페이지)를 모두 골라주세요.",
      description: "필요한 페이지를 자유롭게 복수 선택해 주세요.",
      defaultSelectedIds: ["web-home"],
      options: [
        { id: "web-home", label: "메인 (홈)", badge: "기본" },
        { id: "web-about", label: "회사 / 브랜드 소개" },
        { id: "web-service", label: "서비스 / 제품 안내" },
        { id: "web-portfolio", label: "포트폴리오 / 구축 사례" },
        { id: "web-blog", label: "공지사항 / 블로그 (매거진)" },
        { id: "web-contact", label: "고객 문의 / 견적 요청 폼" },
        { id: "web-location", label: "오시는 길" },
      ],
    },
    step6: {
      question: "디자인 외에 꼭 필요한 기능이 있다면 선택해 주세요.",
      description: "필요한 기능을 모두 골라 주세요. (복수 선택 가능)",
      options: [
        { id: "feat-inquiry", label: "온라인 문의 및 상담 신청 폼" },
        { id: "feat-chat", label: "실시간 채팅 상담 (채널톡, 카카오톡 등)" },
        { id: "feat-payment", label: "온라인 결제 / 장바구니" },
        { id: "feat-booking", label: "예약 / 일정 관리 시스템" },
        { id: "feat-i18n", label: "다국어 지원 (영문, 일문 등)" },
        { id: "feat-auth", label: "회원 가입 / 로그인 기능" },
        {
          id: "feat-info-only",
          label: "특별한 기능 없이 정보 전달만 필요해요",
          description: "선택 시 다른 기능 선택이 해제됩니다",
          exclusive: true,
        },
      ],
    },
    step7: {
      question: "선호하는 디자인 분위기와 참고하고 싶은 사이트가 있다면 알려주세요.",
      description: "원하는 무드를 고르고, 마음에 드는 참고 주소가 있다면 함께 남겨주세요.",
      styleLabel: "선호하는 디자인 분위기 (복수 선택)",
      styles: [
        {
          id: "minimal",
          label: "미니멀 · 깔끔한",
          description: "여백과 정돈된 타이포그래피 중심",
          swatchColors: ["#f8fafc", "#cbd5e1", "#0f172a"],
        },
        {
          id: "trust",
          label: "신뢰감 · 비즈니스",
          description: "안정적이고 전문적인 기업 무드",
          swatchColors: ["#eff6ff", "#2563eb", "#1e3a8a"],
        },
        {
          id: "editorial",
          label: "감성적 · 매거진",
          description: "화보와 스토리텔링이 돋보이는 무드",
          swatchColors: ["#faf5ff", "#d6d3d1", "#44403c"],
        },
        {
          id: "trendy",
          label: "트렌디 · 다크모드",
          description: "세련된 다크 톤과 감각적인 포인트",
          swatchColors: ["#18181b", "#6366f1", "#22d3ee"],
        },
        {
          id: "vivid",
          label: "화려한 · 역동적",
          description: "생동감 있는 컬러와 강렬한 인터랙션",
          swatchColors: ["#fff1f2", "#f43f5e", "#f59e0b"],
        },
      ],
      urlLabel: "참고 웹사이트 URL (선택 사항 · 최대 2개)",
      urlPlaceholder: "https://example.com (마음에 드는 사이트 주소)",
      urlHint: "https:// 없이 도메인만 입력해도 자동 인식됩니다. 없으시면 비워두고 넘어가세요.",
    },
    step8: {
      question: "홈페이지에 넣을 로고, 텍스트, 이미지 자료는 얼마나 준비되어 있나요?",
      description: "준비 상태에 맞춰 기획·콘텐츠 지원 범위를 함께 안내해 드립니다.",
      options: [
        {
          id: "ready-all",
          label: "로고, 문구, 사진 모두 준비되어 있어요",
          description: "준비된 자료를 바탕으로 빠르게 디자인·개발에 착수할 수 있어요",
          badge: "빠른 착수",
        },
        {
          id: "ready-partial",
          label: "로고와 기본 내용만 있고, 이미지나 상세 문구는 AI/전문가 도움이 필요해요",
          description: "핵심 정보를 바탕으로 부족한 문구와 비주얼을 함께 채워드립니다",
          badge: "AI·전문가 보완",
        },
        {
          id: "ready-none",
          label: "아무것도 없어요. 기획부터 문구, 이미지까지 모두 새로 만들어야 해요",
          description: "브랜드 인터뷰부터 카피라이팅·이미지 제작까지 원스톱으로 진행합니다",
          badge: "원스톱 기획",
        },
      ],
    },
    step9: {
      question: "희망하시는 오픈 시기와 예상 예산 범위는 어느 정도인가요?",
      description: "정확하지 않아도 괜찮습니다. 가장 가까운 항목을 선택해 주세요.",
    },
    step10: {
      question: "입력하신 내용을 바탕으로 맞춤 시안과 견적서를 보내드릴게요. 어디로 연락드릴까요?",
      description: "접수 즉시 전용 1:1 상담방이 열리며, 담당자가 빠르게 검토 후 안내해 드립니다.",
      submitCta: "내 맞춤 홈페이지 견적 및 AI 기획안 받기",
    },
  },

  design: {
    id: "design",
    label: "디자인",
    step1: {
      question: "어떤 방식으로 디자인을 시작할까요?",
      description: "새로 제작할지, 기존 디자인을 개선할지 선택해 주세요.",
      options: [
        {
          id: "custom",
          code: "A",
          title: "내 브랜드에 맞춘 완전 신규 디자인 제작",
          subtitle: "브랜드 콘셉트에 맞춰 로고, 상세페이지, 홍보물 등을 처음부터 새로 설계합니다.",
          badge: "신규 디자인",
          highlights: ["맞춤 콘셉트 기획", "오리지널 비주얼", "브랜드 톤 통일"],
        },
        {
          id: "template",
          code: "B",
          title: "기존 디자인 리뉴얼 / 레이아웃 수정",
          subtitle: "현재 사용 중인 로고, 상세페이지, 인쇄물 등의 퀄리티와 구성을 새롭게 개선합니다.",
          badge: "리뉴얼·개선",
          highlights: ["기존 자산 활용", "가독성·전환 개선", "신속한 업그레이드"],
        },
      ],
    },
    step2: {
      question: "의뢰하시는 디자인의 가장 큰 목적은 무엇인가요?",
      description: "가장 우선적으로 해결하고 싶은 목적을 선택해 주세요.",
      otherPlaceholder: "예) 전시 부스 그래픽, 브랜드 굿즈 패키지 등",
      options: [
        {
          id: "design-identity",
          label: "브랜드 아이덴티티 구축 (로고 · BI/CI)",
          description: "브랜드의 첫인상을 결정하는 로고와 컬러·폰트 시스템 제작",
        },
        {
          id: "design-commerce",
          label: "매출 전환용 상세페이지 · 웹/커머스 디자인",
          description: "스마트스토어, 자사몰, 와디즈 등 구매 전환을 높이는 디자인",
        },
        {
          id: "design-sns",
          label: "SNS · 온라인 마케팅 홍보 소재",
          description: "인스타그램 피드, 카드뉴스, 광고 배너, 유튜브 썸네일 등",
        },
        {
          id: "design-print",
          label: "오프라인 인쇄 · 패키지 · 매장 홍보물",
          description: "명함, 브로슈어, 포스터, 패키지, 메뉴판 등 실물 제작용 디자인",
        },
        {
          id: "other",
          label: "기타 (직접 입력)",
          description: "위 항목 외 원하시는 디자인 목적을 직접 적어주세요",
          isOther: true,
        },
      ],
    },
    step3: {
      question: "어떤 업종인가요? 브랜드(회사) 이름과 주요 사업을 간단히 알려주세요.",
      description: "브랜드의 특징을 알려주시면 톤앤매너에 딱 맞는 시안을 제안해 드립니다.",
      brandLabel: "브랜드 / 회사명",
      brandPlaceholder: "예) 아틀리에 모노",
      introLabel: "업종 및 주요 제품·서비스 소개 (1~2줄)",
      introPlaceholder: "예) 천연 향료 기반의 프리미엄 핸드크림·디퓨저 라이프스타일 브랜드",
      quickExamples: [
        "뷰티·코스메틱 브랜드",
        "식품·F&B·카페",
        "패션·잡화·커머스",
        "IT·교육·전문 서비스",
      ],
    },
    step4: {
      question: "이 디자인을 주로 보게 될 핵심 고객은 누구인가요?",
      description: "타겟 고객의 취향에 맞춰 컬러, 서체, 비주얼 강도를 맞춥니다.",
      options: [
        {
          id: "b2c",
          label: "일반 소비자 (B2C)",
          description: "제품을 직접 고르고 구매하는 개인 소비자",
        },
        {
          id: "b2b",
          label: "기업 및 파트너사 (B2B)",
          description: "제안서, 브로슈어, 브랜드 신뢰도를 확인하는 기업 고객",
        },
        {
          id: "sns-mz",
          label: "SNS · 온라인 잠재 고객",
          description: "모바일 피드·광고에서 빠르게 시선을 사로잡아야 하는 고객층",
        },
        {
          id: "offline-visitor",
          label: "오프라인 매장 · 전시 방문객",
          description: "실물 패키지, 포스터, 공간 사인을 직접 경험하는 방문객",
        },
      ],
    },
    step5: {
      question: "필요한 디자인 품목을 모두 골라주세요.",
      description: "함께 제작하고 싶은 항목을 모두 선택해 주세요. (복수 선택)",
      defaultSelectedIds: [],
      options: [
        { id: "des-logo", label: "로고 · 심볼 (BI/CI)" },
        { id: "des-card", label: "명함 · 브랜드 가이드" },
        { id: "des-detail", label: "상세페이지 디자인" },
        { id: "des-banner", label: "웹 · 이벤트 배너 / 팝업" },
        { id: "des-sns", label: "SNS 카드뉴스 · 썸네일 · 피드" },
        { id: "des-package", label: "패키지 · 라벨 · 굿즈" },
        { id: "des-print", label: "브로슈어 · 포스터 · 메뉴판" },
      ],
    },
    step6: {
      question: "디자인 외에 함께 필요한 옵션이 있다면 선택해 주세요.",
      description: "필요한 지원 사항을 모두 선택해 주세요. (복수 선택)",
      options: [
        { id: "dopt-source", label: "원본 파일 제공 (AI / PSD / Figma)" },
        { id: "dopt-print-guide", label: "인쇄 · 제작 발주용 파일 세팅 및 가이드" },
        { id: "dopt-copy", label: "카피라이팅 · 홍보 문구 정리" },
        { id: "dopt-i18n", label: "다국어 버전 제작 (영문 등)" },
        { id: "dopt-resize", label: "SNS · 광고 매체별 리사이징 패키지" },
        {
          id: "dopt-basic-only",
          label: "기본 완성 파일 (PNG / JPG / PDF)만 필요해요",
          description: "선택 시 다른 추가 옵션이 해제됩니다",
          exclusive: true,
        },
      ],
    },
    step7: {
      question: "선호하는 디자인 분위기와 참고할 링크가 있다면 알려주세요.",
      description: "원하시는 무드를 선택하고, 참고 이미지나 브랜드 주소가 있다면 함께 적어주세요.",
      styleLabel: "선호하는 디자인 분위기 (복수 선택)",
      styles: [
        {
          id: "minimal",
          label: "미니멀 · 깔끔한",
          description: "군더더기 없고 세련된 여백 중심",
          swatchColors: ["#f8fafc", "#cbd5e1", "#0f172a"],
        },
        {
          id: "trust",
          label: "신뢰감 · 비즈니스",
          description: "정돈되고 무게감 있는 전문적인 느낌",
          swatchColors: ["#eff6ff", "#2563eb", "#1e3a8a"],
        },
        {
          id: "editorial",
          label: "감성적 · 매거진",
          description: "따뜻하고 무드 있는 에디토리얼 감성",
          swatchColors: ["#faf5ff", "#d6d3d1", "#44403c"],
        },
        {
          id: "trendy",
          label: "트렌디 · 다크모드",
          description: "힙하고 모던한 스트릿·테크 무드",
          swatchColors: ["#18181b", "#6366f1", "#22d3ee"],
        },
        {
          id: "vivid",
          label: "화려한 · 팝/비비드",
          description: "시선을 확 끄는 선명한 색감과 그래픽",
          swatchColors: ["#fff1f2", "#f43f5e", "#f59e0b"],
        },
      ],
      urlLabel: "참고 디자인 / 브랜드 URL (선택 사항 · 최대 2개)",
      urlPlaceholder: "https://instagram.com/... 또는 참고 사이트 주소",
      urlHint: "핀터레스트, 인스타그램, 참고 브랜드 사이트 링크 등을 자유롭게 남겨주세요.",
    },
    step8: {
      question: "디자인에 사용할 로고, 문구, 사진 자료는 얼마나 준비되어 있나요?",
      description: "현재 자료 준비 수준에 맞춰 작업 방식을 제안해 드립니다.",
      options: [
        {
          id: "ready-all",
          label: "로고, 문구, 사진 자료가 모두 준비되어 있어요",
          description: "전달 주신 자료로 바로 시안 제작에 들어갈 수 있어요",
          badge: "빠른 착수",
        },
        {
          id: "ready-partial",
          label: "기본 내용만 있고, 이미지 소스나 문구 정리는 AI/전문가 도움이 필요해요",
          description: "핵심 내용만 주시면 레이아웃 문구와 이미지 보완을 함께 도와드려요",
          badge: "AI·전문가 보완",
        },
        {
          id: "ready-none",
          label: "아무것도 없어요. 콘셉트 기획부터 문구, 이미지까지 모두 새로 필요해요",
          description: "방향성 기획부터 비주얼 제작까지 처음부터 끝까지 맡겨주세요",
          badge: "원스톱 기획",
        },
      ],
    },
    step9: {
      question: "희망하시는 완료 시기와 예상 예산 범위는 어느 정도인가요?",
      description: "일정과 예산에 맞춰 가장 효율적인 디자인 패키지를 제안해 드립니다.",
    },
    step10: {
      question: "입력하신 내용을 바탕으로 맞춤 디자인 시안 방향과 견적서를 보내드릴게요. 어디로 연락드릴까요?",
      description: "접수 즉시 전용 1:1 상담방이 열리며, 담당 디자이너가 확인 후 안내해 드립니다.",
      submitCta: "내 맞춤 디자인 견적 및 기획안 받기",
    },
  },

  video: {
    id: "video",
    label: "영상",
    step1: {
      question: "어떤 방식으로 영상을 제작할까요?",
      description: "신규 촬영부터 진행할지, 기존 소스로 편집·모션만 진행할지 골라주세요.",
      options: [
        {
          id: "custom",
          code: "A",
          title: "기획 · 촬영 · 편집까지 올인원 신규 제작",
          subtitle: "아이디어 기획부터 촬영, 편집, 색보정, 사운드까지 한 번에 제작합니다.",
          badge: "올인원 제작",
          highlights: ["기획·스토리보드", "전문 촬영 진행", "고품질 후반 작업"],
        },
        {
          id: "template",
          code: "B",
          title: "보유 중인 영상/이미지 기반 편집 · 모션그래픽",
          subtitle: "이미 찍어둔 영상이나 사진 소스를 활용해 감각적인 홍보·숏폼 영상으로 완성합니다.",
          badge: "편집·모션 특화",
          highlights: ["촬영 비용 절감", "빠른 납기 가능", "숏폼·모션 최적화"],
        },
      ],
    },
    step2: {
      question: "만드시려는 영상의 가장 큰 목적은 무엇인가요?",
      description: "영상이 사용될 주된 목적을 선택해 주세요.",
      otherPlaceholder: "예) 크라우드 펀딩 영상, 전시회 미디어 월 영상 등",
      options: [
        {
          id: "video-brand-film",
          label: "브랜드 · 기업 신뢰도 제고 (홍보 필름)",
          description: "브랜드의 철학과 공간을 감각적으로 담아내는 대표 영상",
        },
        {
          id: "video-product-ad",
          label: "제품 · 서비스 매력 어필 (광고 / 소개 영상)",
          description: "제품의 특징과 사용 장면을 돋보이게 만드는 마케팅 영상",
        },
        {
          id: "video-shortform",
          label: "SNS 확산 · 유입용 숏폼 (릴스 / 쇼츠 / 틱톡)",
          description: "짧고 강렬한 템포로 조회수와 유입을 높이는 세로형 콘텐츠",
        },
        {
          id: "video-event",
          label: "행사 · 인터뷰 기록 및 스케치",
          description: "팝업스토어, 컨퍼런스, 대표·고객 인터뷰를 생생하게 담는 영상",
        },
        {
          id: "other",
          label: "기타 (직접 입력)",
          description: "위 항목 외에 제작하려는 영상 목적을 적어주세요",
          isOther: true,
        },
      ],
    },
    step3: {
      question: "어떤 업종인가요? 브랜드(회사) 이름과 영상에 담고 싶은 핵심 내용을 알려주세요.",
      description: "간단히 소개해 주시면 어울리는 연출 방식과 러닝타임을 제안해 드립니다.",
      brandLabel: "브랜드 / 회사명",
      brandPlaceholder: "예) 노르딕 로스터스",
      introLabel: "업종 및 영상 핵심 주제 (1~2줄)",
      introPlaceholder: "예) 스페셜티 원두 로스팅 공간과 신제품 드립백 런칭 홍보 영상",
      quickExamples: [
        "신제품 런칭 홍보",
        "브랜드 공간·매장 스케치",
        "앱·웹 서비스 소개",
        "대표·팀원 인터뷰",
      ],
    },
    step4: {
      question: "이 영상을 주로 시청할 타겟은 누구인가요?",
      description: "시청 환경(모바일·PC·행사장)과 타겟에 맞춰 편집 템포와 자막을 설계합니다.",
      options: [
        {
          id: "b2c",
          label: "일반 소비자 (B2C)",
          description: "제품·브랜드에 관심을 갖고 구매로 이어질 일반 시청자",
        },
        {
          id: "b2b",
          label: "기업 및 파트너사 (B2B)",
          description: "기업 소개서, 미팅, 전시회에서 신뢰도를 확인할 비즈니스 고객",
        },
        {
          id: "sns-shortform",
          label: "SNS · 숏폼 시청자 (유튜브 · 인스타 · 틱톡)",
          description: "첫 3초 안에 시선을 사로잡아야 하는 모바일 SNS 유저",
        },
        {
          id: "event-internal",
          label: "행사 참석자 · 채용 지원자 · 내부 구성원",
          description: "행사장 스크린, 채용 페이지 등에서 시청할 대상",
        },
      ],
    },
    step5: {
      question: "필요한 영상 형태와 구성을 모두 골라주세요.",
      description: "제작하고 싶은 영상 포맷을 모두 선택해 주세요. (복수 선택)",
      defaultSelectedIds: [],
      options: [
        { id: "vid-brand", label: "브랜드 · 기업 홍보 영상 (1~3분)" },
        { id: "vid-product", label: "제품 · 서비스 소개 영상" },
        { id: "vid-short", label: "숏폼 콘텐츠 (15~60초 세로형)" },
        { id: "vid-interview", label: "인터뷰 · 현장 스케치" },
        { id: "vid-motion", label: "로고 인트로 · 모션그래픽" },
        { id: "vid-edit", label: "컷편집 · 자막 · 사운드 보정" },
      ],
    },
    step6: {
      question: "영상 제작 시 함께 필요한 옵션을 선택해 주세요.",
      description: "필요한 제작 지원 항목을 모두 골라 주세요. (복수 선택)",
      options: [
        { id: "vopt-story", label: "기획안 · 스토리보드 작성" },
        { id: "vopt-voice", label: "전문 성우 / AI 내레이션" },
        { id: "vopt-casting", label: "모델 · 촬영 장소 섭외" },
        { id: "vopt-sub-i18n", label: "다국어 자막 (영문 / 일문 등)" },
        { id: "vopt-ratio", label: "가로형 + 세로형 멀티 비율 납품" },
        { id: "vopt-clean", label: "클린본 (자막 없는 원본) 함께 제공" },
        {
          id: "vopt-basic-only",
          label: "기본 완성 편집본 납품만 필요해요",
          description: "선택 시 다른 추가 옵션이 해제됩니다",
          exclusive: true,
        },
      ],
    },
    step7: {
      question: "선호하는 영상 분위기와 참고하고 싶은 영상 링크가 있다면 알려주세요.",
      description: "원하는 편집 톤을 고르고, 레퍼런스 유튜브/인스타 링크가 있다면 남겨주세요.",
      styleLabel: "선호하는 영상 분위기 (복수 선택)",
      styles: [
        {
          id: "cinematic",
          label: "시네마틱 · 감성적",
          description: "영화 같은 색감과 잔잔한 무드",
          swatchColors: ["#1e293b", "#64748b", "#d97706"],
        },
        {
          id: "trust",
          label: "깔끔 · 신뢰감",
          description: "명확한 정보 전달과 정돈된 구성",
          swatchColors: ["#eff6ff", "#2563eb", "#1e3a8a"],
        },
        {
          id: "trendy",
          label: "트렌디 · 빠른 컷",
          description: "리드미컬한 전환과 감각적인 숏폼 템포",
          swatchColors: ["#18181b", "#ec4899", "#8b5cf6"],
        },
        {
          id: "friendly",
          label: "유쾌 · 친근한",
          description: "밝고 자연스러운 브이로그·인터뷰 톤",
          swatchColors: ["#fefce8", "#facc15", "#22c55e"],
        },
        {
          id: "dynamic",
          label: "역동적 · 모션 강조",
          description: "타이포그래피와 그래픽 애니메이션 중심",
          swatchColors: ["#fff1f2", "#f43f5e", "#06b6d4"],
        },
      ],
      urlLabel: "참고 영상 URL (선택 사항 · 최대 2개)",
      urlPlaceholder: "https://youtube.com/... 또는 인스타그램 릴스 링크",
      urlHint: "비슷한 느낌의 유튜브, 릴스, 비메오 링크가 있다면 큰 도움이 됩니다.",
    },
    step8: {
      question: "영상에 사용할 기획안, 촬영 소스, 자료는 얼마나 준비되어 있나요?",
      description: "현재 준비 현황에 맞춰 기획·촬영 범위를 조율해 드립니다.",
      options: [
        {
          id: "ready-all",
          label: "대본(기획안)과 촬영 소스/자료가 모두 준비되어 있어요",
          description: "전달 주신 소스로 즉시 편집·후반 작업에 들어갈 수 있어요",
          badge: "빠른 착수",
        },
        {
          id: "ready-partial",
          label: "기본 콘셉트만 있고, 스토리보드나 촬영·소스는 도움이 필요해요",
          description: "방향성을 구체화하고 필요한 촬영·스톡 소스를 함께 보완해요",
          badge: "기획·촬영 보완",
        },
        {
          id: "ready-none",
          label: "아무것도 없어요. 아이디어 기획부터 촬영·편집까지 전부 맡길래요",
          description: "브랜드에 맞는 영상 콘셉트 제안부터 완성까지 원스톱으로 진행합니다",
          badge: "원스톱 프로덕션",
        },
      ],
    },
    step9: {
      question: "희망하시는 납품 시기와 예상 예산 범위는 어느 정도인가요?",
      description: "일정과 예산에 맞춰 최적의 촬영·편집 구성을 제안해 드립니다.",
    },
    step10: {
      question: "입력하신 내용을 바탕으로 맞춤 영상 기획안과 견적서를 보내드릴게요. 어디로 연락드릴까요?",
      description: "접수 즉시 전용 1:1 상담방이 열리며, 담당 PD가 확인 후 안내해 드립니다.",
      submitCta: "내 맞춤 영상 견적 및 기획안 받기",
    },
  },

  art: {
    id: "art",
    label: "아트드로잉",
    step1: {
      question: "어떤 방식으로 아트드로잉을 시작할까요?",
      description: "새로 창작할지, 기존 사진·캐릭터를 바탕으로 그릴지 선택해 주세요.",
      options: [
        {
          id: "custom",
          code: "A",
          title: "브랜드 · 콘셉트 맞춤 오리지널 신규 드로잉",
          subtitle: "브랜드의 스토리와 무드에 맞춘 세상에 하나뿐인 일러스트·아트워크를 창작합니다.",
          badge: "오리지널 원화",
          highlights: ["맞춤 콘셉트 스케치", "독창적 화풍 연출", "브랜드 자산 구축"],
        },
        {
          id: "template",
          code: "B",
          title: "기존 사진 · 캐릭터 · 시안 기반 리드로잉 / 변형",
          subtitle: "보유하신 사진, 공간 외관, 기존 캐릭터를 감각적인 드로잉 스타일로 재해석합니다.",
          badge: "사진·시안 기반",
          highlights: ["원본 특징 살리기", "일관된 스타일 변환", "빠른 시안 확인"],
        },
      ],
    },
    step2: {
      question: "의뢰하시는 그림(아트워크)의 가장 큰 목적은 무엇인가요?",
      description: "그림이 가장 중심적으로 쓰일 용도를 선택해 주세요.",
      otherPlaceholder: "예) 앨범 커버 아트워크, 전시 포스터 원화 등",
      options: [
        {
          id: "art-keyvisual",
          label: "브랜드 키비주얼 · 캠페인 일러스트",
          description: "웹사이트 메인, 시즌 캠페인, 브랜드 대표 이미지로 활용",
        },
        {
          id: "art-goods-pkg",
          label: "패키지 · 굿즈 (엽서 · 포스터 · 에코백) 제작",
          description: "상품 포장 패턴, 굿즈 인쇄에 들어갈 고해상도 아트워크",
        },
        {
          id: "art-editorial",
          label: "출판 · 매거진 · 웹 콘텐츠 삽화",
          description: "책 표지, 사보, 칼럼, 브랜드 매거진용 감성 일러스트",
        },
        {
          id: "art-portrait-space",
          label: "인물 · 반려동물 · 매장 공간 맞춤 드로잉",
          description: "카페·매장 외관 스케치, 초상화, 기념일·웨딩 드로잉",
        },
        {
          id: "other",
          label: "기타 (직접 입력)",
          description: "위 항목 외 원하시는 드로잉 목적을 적어주세요",
          isOther: true,
        },
      ],
    },
    step3: {
      question: "어떤 브랜드(또는 주제)인가요? 그림에 담고 싶은 이야기를 간단히 알려주세요.",
      description: "분위기나 꼭 들어가야 할 소재(인물, 동물, 건물, 오브제 등)를 편하게 적어주세요.",
      brandLabel: "브랜드 / 프로젝트명 (또는 성함)",
      brandPlaceholder: "예) 르블랑 베이커리",
      introLabel: "그림에 담고 싶은 소재 및 이야기 (1~2줄)",
      introPlaceholder: "예) 따뜻한 아침 햇살이 드는 유럽풍 빵집 외관과 크루아상 패턴 일러스트",
      quickExamples: [
        "카페·매장 외관 스케치",
        "브랜드 마스코트 캐릭터",
        "패키지·엽서 굿즈 원화",
        "웨딩·기념일 인물 드로잉",
      ],
    },
    step4: {
      question: "이 아트워크를 주로 만나게 될 대상은 누구인가요?",
      description: "보는 사람의 감성에 맞게 선의 굵기, 색감, 디테일을 조율합니다.",
      options: [
        {
          id: "b2c-fandom",
          label: "일반 소비자 · 브랜드 팬덤 (굿즈/패키지)",
          description: "소장 욕구를 자극하는 감각적인 패키지와 굿즈를 만나는 고객",
        },
        {
          id: "b2b-reader",
          label: "브랜드 고객사 · 매거진 독자",
          description: "웹사이트, 출판물, 캠페인에서 브랜드 스토리를 접하는 독자",
        },
        {
          id: "sns-follower",
          label: "SNS · 온라인 커뮤니티 팔로워",
          description: "인스타그램·프로필·콘텐츠로 공유되고 확산될 온라인 타겟",
        },
        {
          id: "personal-gift",
          label: "개인 소장 · 특별한 선물 대상자",
          description: "기념일, 액자 인테리어, 소중한 사람에게 선물할 용도",
        },
      ],
    },
    step5: {
      question: "필요한 아트워크 품목을 모두 골라주세요.",
      description: "제작을 원하시는 구성을 모두 선택해 주세요. (복수 선택)",
      defaultSelectedIds: [],
      options: [
        { id: "art-kv", label: "브랜드 키비주얼 · 메인 일러스트" },
        { id: "art-char", label: "캐릭터 · 마스코트 개발" },
        { id: "art-pattern", label: "패키지 · 패턴 아트워크" },
        { id: "art-goods", label: "포스터 · 엽서 · 에코백 굿즈 원화" },
        { id: "art-person", label: "인물 · 반려동물 드로잉" },
        { id: "art-space", label: "매장 · 건축 · 공간 외관 스케치" },
      ],
    },
    step6: {
      question: "그림 작업 시 함께 필요한 옵션을 선택해 주세요.",
      description: "활용 목적에 필요한 파일 및 라이선스 옵션을 골라주세요. (복수 선택)",
      options: [
        { id: "aopt-commercial", label: "상업적 이용 라이선스 (판매·광고·패키지)" },
        { id: "aopt-cmyk", label: "인쇄 · 굿즈용 고해상도 / CMYK 변환 파일" },
        { id: "aopt-source", label: "레이어 분리 원본 파일 (PSD / AI)" },
        { id: "aopt-color", label: "컬러 바리에이션 추가 (2~3안)" },
        { id: "aopt-motion", label: "간단한 움직이는 모션 (GIF / 루프 영상)" },
        {
          id: "aopt-basic-only",
          label: "기본 디지털 이미지 파일 (PNG / JPG)만 필요해요",
          description: "선택 시 다른 추가 옵션이 해제됩니다",
          exclusive: true,
        },
      ],
    },
    step7: {
      question: "선호하는 그림 화풍과 참고 링크가 있다면 알려주세요.",
      description: "원하시는 화풍을 고르고, 참고할 이미지나 작가 무드 링크가 있다면 남겨주세요.",
      styleLabel: "선호하는 화풍 · 분위기 (복수 선택)",
      styles: [
        {
          id: "line-minimal",
          label: "미니멀 · 라인드로잉",
          description: "담백하고 감각적인 펜선 위주",
          swatchColors: ["#ffffff", "#94a3b8", "#0f172a"],
        },
        {
          id: "watercolor",
          label: "따뜻한 · 수채화 / 파스텔",
          description: "부드러운 질감과 포근한 색감",
          swatchColors: ["#fff7ed", "#fdba74", "#fb7185"],
        },
        {
          id: "vintage",
          label: "빈티지 · 에디토리얼",
          description: "유럽 포스터·매거진 감성의 클래식 무드",
          swatchColors: ["#fef3c7", "#b45309", "#1c1917"],
        },
        {
          id: "pop-vivid",
          label: "팝 · 키치 · 비비드",
          description: "톡톡 튀는 컬러와 위트 있는 캐릭터성",
          swatchColors: ["#fdf2f8", "#ec4899", "#3b82f6"],
        },
        {
          id: "detailed",
          label: "정밀 · 디테일 일러스트",
          description: "풍부한 묘사와 완성도 높은 회화적 표현",
          swatchColors: ["#ecfdf5", "#059669", "#064e3b"],
        },
      ],
      urlLabel: "참고 이미지 / 무드보드 URL (선택 사항 · 최대 2개)",
      urlPlaceholder: "https://pinterest.com/... 또는 참고 인스타그램 주소",
      urlHint: "마음에 드는 화풍의 링크를 남겨주시면 스케치 방향을 훨씬 정확히 맞출 수 있어요.",
    },
    step8: {
      question: "그림 작업에 참고할 사진, 구도, 콘셉트 자료는 얼마나 준비되어 있나요?",
      description: "자료 준비 상태에 따라 러프 스케치 단계를 유연하게 진행합니다.",
      options: [
        {
          id: "ready-all",
          label: "참고 사진, 구도, 콘셉트가 모두 준비되어 있어요",
          description: "보내주신 자료를 바탕으로 바로 스케치 작업에 들어갈 수 있어요",
          badge: "빠른 착수",
        },
        {
          id: "ready-partial",
          label: "대략적인 아이디어만 있고, 구도나 콘셉트 제안이 필요해요",
          description: "아이디어를 바탕으로 어울리는 구도와 컬러 시안을 함께 잡아드려요",
          badge: "콘셉트 보완",
        },
        {
          id: "ready-none",
          label: "아무것도 없어요. 브랜드 분위기에 맞춰 처음부터 제안받고 싶어요",
          description: "브랜드 무드 분석부터 소재·화풍 기획까지 처음부터 함께 만들어갑니다",
          badge: "원스톱 기획",
        },
      ],
    },
    step9: {
      question: "희망하시는 완성 시기와 예상 예산 범위는 어느 정도인가요?",
      description: "활용 일정과 예산에 맞춰 최적의 드로잉 구성을 제안해 드립니다.",
    },
    step10: {
      question: "입력하신 내용을 바탕으로 맞춤 아트드로잉 시안 방향과 견적서를 보내드릴게요. 어디로 연락드릴까요?",
      description: "접수 즉시 전용 1:1 상담방이 열리며, 담당 아티스트가 확인 후 안내해 드립니다.",
      submitCta: "내 맞춤 아트드로잉 견적 및 시안 받기",
    },
  },
}

export function getSurveyCategoryEntry(id: SurveyCategoryId): SurveyCategoryEntry {
  return (
    SURVEY_ENTRY_CATEGORIES.find((item) => item.id === id) || SURVEY_ENTRY_CATEGORIES[0]
  )
}
