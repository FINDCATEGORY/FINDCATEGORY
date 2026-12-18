export type BrandingCategoryId =
  | "bi-ci"
  | "web-commerce"
  | "marketing-sns"
  | "editorial-print"

export type BrandingFilterId = "all" | BrandingCategoryId

export interface BrandingCategoryMeta {
  id: BrandingCategoryId
  label: string
  shortLabel: string
  description: string
}

export const BRANDING_CATEGORIES: BrandingCategoryMeta[] = [
  {
    id: "bi-ci",
    label: "브랜드 디자인 BI/CI",
    shortLabel: "BI / CI",
    description: "로고·심볼·컬러 시스템과 패키지·스테이셔너리 실물 적용",
  },
  {
    id: "web-commerce",
    label: "웹 · 커머스디자인",
    shortLabel: "웹 · 커머스",
    description: "전환율을 높이는 상세페이지·프로모션·스토어 비주얼",
  },
  {
    id: "marketing-sns",
    label: "마케팅 · SNS디자인",
    shortLabel: "마케팅 · SNS",
    description: "피드·카드뉴스·캠페인 키비주얼과 퍼포먼스 소재",
  },
  {
    id: "editorial-print",
    label: "편집 · 인쇄 디자인",
    shortLabel: "편집 · 인쇄",
    description: "브로슈어·리플렛·포스터·패키지 지기구조와 후가공",
  },
]

export interface Branding3DTextures {
  /** 패키지 정면 2D 디자인 이미지 (PNG/JPG) */
  front?: string
  /** 패키지 후면 2D 디자인 이미지 */
  back?: string
  /** 패키지 측면 2D 디자인 이미지 */
  side?: string
  /** 패키지 상단 플랩 2D 디자인 이미지 */
  top?: string
  /** 보틀 라벨 2D 디자인 이미지 */
  label?: string
}

export interface Branding3DConfig {
  /** Pacdora / Blender 등에서 추출한 .glb 3D 모델 경로 (입력 시 우선 로드) */
  modelUrl?: string
  /** .glb 미입력 시 사용되는 3D 스튜디오 오브젝트 프리셋 */
  preset: "cosmetic-set"
  /** 2D 이미지 파일 경로만 넣으면 3D 표면에 자동 매핑 */
  textures?: Branding3DTextures
  /** 스튜디오 배경 그라데이션 톤 */
  studioBg?: [string, string]
}

export interface BrandingGalleryCut {
  id: string
  label: string
  caption: string
  /** 3D 실시간 인터랙티브 컷 여부 */
  is3D?: boolean
  /** 실제 이미지 경로(예: /branding/solis/cut-2.jpg) 입력 시 자동 표시 */
  imageUrl?: string
  /** 실제 MP4 영상 경로 입력 시 자동 재생 */
  videoUrl?: string
  /** 2D 보조 컷 레이아웃 프리셋 */
  previewVariant: "hero" | "blueprint" | "application"
}

export interface BrandingPortfolioItem {
  id: string
  slug: string
  brand: string
  title: string
  category: BrandingCategoryId
  /** 하위 카테고리 없이 단독 라벨을 노출할 때 사용 (예: BRAND IDENTITY) */
  categoryLabel?: string
  year: string
  duration: string
  summary: string
  /** 실시간 360° 3D 뷰어 설정 (2D 텍스처 자동 매핑 + .glb 로드 하이브리드) */
  model3d?: Branding3DConfig
  /** 3D 미사용 프로젝트용 정적 대표 이미지 */
  mockupImage?: string
  specs: string[]
  palette: string[]
  deliverables: string[]
  challenge: string
  solution: string
  gallery: BrandingGalleryCut[]
  featured?: boolean
}

export const BRANDING_PORTFOLIO_ITEMS: BrandingPortfolioItem[] = [
  {
    id: "brand-muvin-coffee",
    slug: "muvin-coffee",
    brand: "MUVIN' COFFEE",
    title: "MUVIN COFFEE — Urban Commuter Brand Identity",
    category: "bi-ci",
    categoryLabel: "BRAND IDENTITY",
    year: "2026",
    duration: "5주",
    summary:
      "도쿄 우에노역의 바쁜 출근길과 여행자들을 위한 그랩앤고(Grab & Go) 커피 브랜드 MUVIN' COFFEE. 'Moving'에서 출발한 역동적 워드마크와 일러스트 캐릭터, 패키지·사이니지·지하철 OOH 캠페인까지 일관되게 구축한 브랜드 아이덴티티.",
    mockupImage: "/branding/muvin-coffee/01.webp",
    specs: ["BRAND IDENTITY", "커스텀 워드마크", "캐릭터 일러스트", "컵 · 원두 · OOH"],
    palette: ["#111111", "#BFA382", "#E5DDD0", "#F6F5F2"],
    deliverables: [
      "MUVIN' 커스텀 워드마크",
      "도쿄 커뮤터 캐릭터 일러스트",
      "테이크아웃 컵 · Shinkansen Bold 원두 패키지",
      "우에노역 사이니지 · OOH 포스터 · 토트백",
    ],
    challenge:
      "도쿄 역세권의 빠른 이동 리듬 속에서 짧은 순간에도 시선을 사로잡고, 단순한 커피 매장을 넘어 '움직이는 도시인의 일상 리추얼'로 기억될 브랜드 언어가 필요했습니다.",
    solution:
      "약간의 불규칙함으로 안정감과 속도감을 동시에 표현한 볼드 워드마크와 출근하는 직장인·여행자·신칸센 라인 일러스트를 결합해, 크래프트 컵·원두 패키지·역사 포스터·굿즈 전반에 활기찬 브랜드 무드를 완성했습니다.",
    gallery: [
      {
        id: "muvin-01",
        label: "01 Takeaway Cup Lineup",
        caption: "크래프트·화이트 테이크아웃 컵 3종과 커뮤터 일러스트 키비주얼",
        imageUrl: "/branding/muvin-coffee/01.webp",
        previewVariant: "hero",
      },
      {
        id: "muvin-02",
        label: "02 Ueno Station Coffee Stand",
        caption: "도쿄 우에노역 스탠드 스토어와 움직이는 도시인 라인 일러스트",
        imageUrl: "/branding/muvin-coffee/02.webp",
        previewVariant: "hero",
      },
      {
        id: "muvin-03",
        label: "03 Project Overview",
        caption: "MUVIN' 브랜드 스토리 및 비주얼 디렉션 오버뷰",
        imageUrl: "/branding/muvin-coffee/03.webp",
        previewVariant: "blueprint",
      },
      {
        id: "muvin-04",
        label: "04 Commuter Sticker Pack",
        caption: "WAKE WALK WORK · BEFORE THE TRAIN 도쿄 플랫폼 스티커 그래픽",
        imageUrl: "/branding/muvin-coffee/04.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-05",
        label: "05 Brand System 05",
        caption: "MUVIN' 워드마크 및 타이포그래피 어플리케이션",
        imageUrl: "/branding/muvin-coffee/05.webp",
        previewVariant: "blueprint",
      },
      {
        id: "muvin-06",
        label: "06 Brand System 06",
        caption: "일러스트 캐릭터 및 심볼 배지 시스템",
        imageUrl: "/branding/muvin-coffee/06.webp",
        previewVariant: "blueprint",
      },
      {
        id: "muvin-07",
        label: "07 Brand System 07",
        caption: "패키지 및 슬리브 확장 그래픽 디테일",
        imageUrl: "/branding/muvin-coffee/07.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-08",
        label: "08 Motion Identity",
        caption: "MUVIN' COFFEE 역동적인 모션 아이덴티티 애니메이션",
        imageUrl: "/branding/muvin-coffee/08.gif",
        previewVariant: "hero",
      },
      {
        id: "muvin-09",
        label: "09 Commuter Cup Close-up",
        caption: "7 Chome Ueno, Taito City, Tokyo — 시그니처 화이트 컵 디테일",
        imageUrl: "/branding/muvin-coffee/09.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-10",
        label: "10 Cup & Packaging Detail",
        caption: "테이크아웃 컵 및 커피 패키지 실물 연출",
        imageUrl: "/branding/muvin-coffee/10.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-11",
        label: "11 Visual Identity Application",
        caption: "브랜드 그래픽 및 인쇄물 확장 적용",
        imageUrl: "/branding/muvin-coffee/11.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-12",
        label: "12 Shinkansen Motif",
        caption: "신칸센 라인 일러스트와 우에노역 주소 타이포그래피",
        imageUrl: "/branding/muvin-coffee/12.webp",
        previewVariant: "blueprint",
      },
      {
        id: "muvin-13",
        label: "13 Brand Touchpoint 13",
        caption: "매장 및 패키지 비주얼 터치포인트",
        imageUrl: "/branding/muvin-coffee/13.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-14",
        label: "14 Brand Touchpoint 14",
        caption: "커뮤니케이션 카드 및 그래픽 에셋",
        imageUrl: "/branding/muvin-coffee/14.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-15",
        label: "15 Brand Touchpoint 15",
        caption: "테이크아웃 캐리어 및 매장 굿즈 전개",
        imageUrl: "/branding/muvin-coffee/15.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-16",
        label: "16 Shinkansen Bold Bean Box",
        caption: "SHINKANSEN BOLD 블렌드 원두 단상자 및 배송 박스 패키지",
        imageUrl: "/branding/muvin-coffee/16.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-17",
        label: "17 Packaging Detail 17",
        caption: "원두 패키지 라벨 및 타이포그래피 디테일",
        imageUrl: "/branding/muvin-coffee/17.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-18",
        label: "18 Storefront & Signage 18",
        caption: "우에노역 공간 사이니지 및 그래픽 적용",
        imageUrl: "/branding/muvin-coffee/18.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-19",
        label: "19 Ueno Station Lightbox Sign",
        caption: "UENO STATION MUVIN' 백라이트 돌출 간판 사이니지",
        imageUrl: "/branding/muvin-coffee/19.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-20",
        label: "20 Campaign Visual 20",
        caption: "도시 출근길 콘셉트 캠페인 비주얼",
        imageUrl: "/branding/muvin-coffee/20.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-21",
        label: "21 Tokyo Subway OOH Posters",
        caption: "BREWED FAST SERVED FRESH — 도쿄 지하철 역사 4연작 OOH 포스터",
        imageUrl: "/branding/muvin-coffee/21.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-22",
        label: "22 Poster Graphic 22",
        caption: "브랜드 캠페인 포스터 아트워크",
        imageUrl: "/branding/muvin-coffee/22.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-23",
        label: "23 Poster Graphic 23",
        caption: "캐릭터 일러스트 포스터 베리에이션",
        imageUrl: "/branding/muvin-coffee/23.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-24",
        label: "24 Merch & Lifestyle 24",
        caption: "브랜드 라이프스타일 굿즈 연출",
        imageUrl: "/branding/muvin-coffee/24.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-25",
        label: "25 Merch & Lifestyle 25",
        caption: "도심 속 MUVIN' 어패럴 · 소품 어플리케이션",
        imageUrl: "/branding/muvin-coffee/25.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-26",
        label: "26 Editorial Closing 26",
        caption: "브랜드 아이덴티티 아카이브 컷",
        imageUrl: "/branding/muvin-coffee/26.webp",
        previewVariant: "application",
      },
      {
        id: "muvin-27",
        label: "27 Canvas Tote Bag",
        caption: "MUVIN' 워드마크와 일러스트를 담은 캔버스 토트백 굿즈",
        imageUrl: "/branding/muvin-coffee/27.webp",
        previewVariant: "application",
      },
    ],
    featured: true,
  },
  {
    id: "brand-matiz-ceramic",
    slug: "matiz-ceramic",
    brand: "MATIZ",
    title: "Matiz — Hand Made Ceramic Studio Brand Identity",
    category: "bi-ci",
    categoryLabel: "BRAND IDENTITY",
    year: "2026",
    duration: "5주",
    summary:
      "현대적 간결함과 전통 도예 장인정신을 결합해 일상의 공간에 따뜻한 오브제를 제안하는 핸드메이드 세라믹 스튜디오 MATIZ. 유기적인 손글씨 워드마크와 점토 조형 심볼, 어스 톤 기프트 패키지 시스템까지 완성한 브랜드 아이덴티티.",
    mockupImage: "/branding/matiz-ceramic/01.webp",
    specs: ["BRAND IDENTITY", "캘리 워드마크", "어스 톤 팔레트", "기프트 패키지 · 리본"],
    palette: ["#0D0D0D", "#5C4A3E", "#A18A5B", "#F6F1E3"],
    deliverables: [
      "핸드드로잉 워드마크 & M 심볼",
      "세라믹 어스 톤 컬러 시스템",
      "4종 컬러 기프트 박스 & 리본 · 왁스 씰",
      "스튜디오 스테이셔너리 · 오브제 아카이브",
    ],
    challenge:
      "기계적 완벽함 대신 흙과 손끝의 유기적인 비정형 미학을 살리면서도, 컨템포러리 리빙 브랜드로서의 세련된 균형감과 선물용 패키지 완성도를 동시에 담아내야 했습니다.",
    solution:
      "자유로운 필압이 살아있는 Matiz 워드마크와 도자기 단면에서 착안한 M 심볼을 중심으로, Olive Beige·Dark Brown·Cream Ivory·Black 4색 팔레트와 리본·왁스 씰 기프트 박스까지 일관된 촉각적 브랜딩을 구현했습니다.",
    gallery: [
      {
        id: "matiz-01",
        label: "01 Ceramic Objects Key Visual",
        caption: "핸드메이드 세라믹 오브제 컬렉션과 Matiz 워드마크 키비주얼",
        imageUrl: "/branding/matiz-ceramic/01.webp",
        previewVariant: "hero",
      },
      {
        id: "matiz-02",
        label: "02 Hand Made Ceramic Studio",
        caption: "Matiz 브랜드 선언문, M 심볼 및 핸드드로잉 워드마크 소개",
        imageUrl: "/branding/matiz-ceramic/02.webp",
        previewVariant: "hero",
      },
      {
        id: "matiz-03",
        label: "03 Brand Story & Craft",
        caption: "현대적 미니멀리즘과 전통 도예 공예의 결합 비주얼 스토리",
        imageUrl: "/branding/matiz-ceramic/03.webp",
        previewVariant: "blueprint",
      },
      {
        id: "matiz-04",
        label: "04 Ceramic Color System",
        caption: "Olive Beige(#A18A5B) · Dark Brown(#5C4A3E) · Cream Ivory(#F6F1E3) · Black(#0D0D0D)",
        imageUrl: "/branding/matiz-ceramic/04.webp",
        previewVariant: "blueprint",
      },
      {
        id: "matiz-05",
        label: "05 Visual System 05",
        caption: "Matiz 심볼과 타이포그래피 조합 레이아웃",
        imageUrl: "/branding/matiz-ceramic/05.webp",
        previewVariant: "blueprint",
      },
      {
        id: "matiz-06",
        label: "06 Editorial Visual 06",
        caption: "유약 질감과 유기적 형태미를 강조한 브랜드 에디토리얼",
        imageUrl: "/branding/matiz-ceramic/06.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-07",
        label: "07 4-Tone Gift Box & Ribbon",
        caption: "크림·다크브라운·올리브·블랙 4종 세라믹 기프트 박스와 로고 리본",
        imageUrl: "/branding/matiz-ceramic/07.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-08",
        label: "08 Studio Application 08",
        caption: "세라믹 스튜디오 브랜드 어플리케이션 전개",
        imageUrl: "/branding/matiz-ceramic/08.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-09",
        label: "09 Studio Application 09",
        caption: "인쇄물 및 스테이셔너리 디테일 적용",
        imageUrl: "/branding/matiz-ceramic/09.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-10",
        label: "10 Packaging Detail 10",
        caption: "패키지 지기구조 및 브랜드 패턴 디테일",
        imageUrl: "/branding/matiz-ceramic/10.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-11",
        label: "11 Ceramic Object Study 11",
        caption: "수공예 도자기 컬렉션과 브랜드 그래픽 조화",
        imageUrl: "/branding/matiz-ceramic/11.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-12",
        label: "12 Ceramic Object Study 12",
        caption: "일상 공간을 채우는 따뜻한 도예 오브제 연출",
        imageUrl: "/branding/matiz-ceramic/12.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-13",
        label: "13 Brand Collateral 13",
        caption: "스튜디오 카드·태그 및 패키징 콜래터럴",
        imageUrl: "/branding/matiz-ceramic/13.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-14",
        label: "14 Spatial & Signage 14",
        caption: "오프라인 세라믹 아틀리에 공간 사이니지 연출",
        imageUrl: "/branding/matiz-ceramic/14.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-15",
        label: "15 Editorial Mood 15",
        caption: "자연광과 흙의 물성을 담은 스튜디오 무드 컷",
        imageUrl: "/branding/matiz-ceramic/15.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-16",
        label: "16 Collector Gift Set & Wax Seal",
        caption: "9피스 핸드메이드 세라믹 컬렉터 기프트 세트와 블랙 리본 · 왁스 씰",
        imageUrl: "/branding/matiz-ceramic/16.webp",
        previewVariant: "application",
      },
      {
        id: "matiz-17",
        label: "17 Brand Closing",
        caption: "Matiz Hand Made Ceramic Studio 엔딩 비주얼",
        imageUrl: "/branding/matiz-ceramic/17.webp",
        previewVariant: "hero",
      },
    ],
    featured: true,
  },
  {
    id: "brand-erra-atelier",
    slug: "erra-atelier",
    brand: "ÉRRA ATELIER",
    title: "Luxury Fashion E-commerce — Branding & Website Design",
    category: "bi-ci",
    categoryLabel: "BRAND IDENTITY",
    year: "2026",
    duration: "5주",
    summary:
      "절제된 실루엣과 조용한 럭셔리(Quiet Luxury)를 바탕으로, 워드마크·ER 모노그램·직조 라벨·스테이셔너리부터 럭셔리 이커머스 웹사이트까지 하나의 언어로 구축한 ÉRRA ATELIER 브랜드 아이덴티티.",
    mockupImage: "/branding/erra-atelier/01.webp",
    specs: ["BRAND IDENTITY", "ER 모노그램", "직조 라벨 · 명함", "이커머스 웹"],
    palette: ["#111111", "#4A2C2A", "#8B6A4E", "#E8E4DC", "#F7F6F4"],
    deliverables: [
      "워드마크 & ER 모노그램",
      "블랙 형압 스테이셔너리",
      "직조 의류 라벨 · 태그",
      "에디토리얼 룩북 & 이커머스 UI",
    ],
    challenge:
      "과장된 장식 없이 비례·소재·여백만으로 하이엔드 패션 하우스의 아우라를 각인시키고, 오프라인 아틀리에의 촉각적 경험을 온라인 커머스 여정까지 일관되게 연결해야 했습니다.",
    solution:
      "세리프 워드마크와 조형적인 ER 모노그램을 중심으로 블랙 형압 명함, 코튼 직조 라벨, 에디토리얼 룩북과 Shop the Look 중심의 PC·모바일 이커머스 경험을 통합 설계했습니다.",
    gallery: [
      {
        id: "erra-01",
        label: "01 Brand Identity Intro",
        caption: "ÉRRA ATELIER 워드마크, 직조 라벨 및 시즌 오브제 키비주얼",
        imageUrl: "/branding/erra-atelier/01.webp",
        previewVariant: "hero",
      },
      {
        id: "erra-02",
        label: "02 Monogram & Stationery",
        caption: "조형적인 ER 모노그램과 매트 블랙 형압 스테이셔너리(명함) 적용",
        imageUrl: "/branding/erra-atelier/02.webp",
        previewVariant: "hero",
      },
      {
        id: "erra-03",
        label: "03 Main Hero & Selected Products",
        caption: "풀블리드 에디토리얼 히어로와 큐레이션 중심 이커머스 메인 페이지",
        imageUrl: "/branding/erra-atelier/03.webp",
        previewVariant: "application",
      },
      {
        id: "erra-04",
        label: "04 Collection & Journal Spread",
        caption: "R24 ÉRRA Collar 컬렉션 소개 및 브랜드 저널 에디토리얼 레이아웃",
        imageUrl: "/branding/erra-atelier/04.webp",
        previewVariant: "application",
      },
      {
        id: "erra-05",
        label: "05 Edition I Editorial",
        caption: "A Soft Architecture of Everyday Wear — 미니멀 룩북 구성",
        imageUrl: "/branding/erra-atelier/05.webp",
        previewVariant: "application",
      },
      {
        id: "erra-06",
        label: "06 Lookbook & Shop the Look",
        caption: "시즌 룩북, 상품 그리드, 인스타그램 아카이브 및 워드마크 푸터",
        imageUrl: "/branding/erra-atelier/06.webp",
        previewVariant: "application",
      },
      {
        id: "erra-07",
        label: "07 Product Detail Page",
        caption: "Ansel Opulent Leather Skirt 상세 페이지 및 코디 연계 UX",
        imageUrl: "/branding/erra-atelier/07.webp",
        previewVariant: "application",
      },
      {
        id: "erra-08",
        label: "08 Woven Garment Label",
        caption: "코튼 직조 의류 메인 라벨 및 케어 라벨 디테일",
        imageUrl: "/branding/erra-atelier/08.webp",
        previewVariant: "blueprint",
      },
      {
        id: "erra-09",
        label: "09 Mobile Commerce UI",
        caption: "모바일 상품 상세, 브랜드 철학, 주얼리 쇼케이스 반응형 화면",
        imageUrl: "/branding/erra-atelier/09.webp",
        previewVariant: "application",
      },
      {
        id: "erra-10",
        label: "10 About Us & Flagship Space",
        caption: "오프라인 아틀리에 공간 사이니지와 브랜드 선언문(Why ÉRRA Atelier Exists)",
        imageUrl: "/branding/erra-atelier/10.webp",
        previewVariant: "application",
      },
      {
        id: "erra-11",
        label: "11 Press Features & Mission",
        caption: "Harper's Bazaar 프레스 아카이브와 브랜드 미션·소재 스토리텔링",
        imageUrl: "/branding/erra-atelier/11.webp",
        previewVariant: "application",
      },
      {
        id: "erra-12",
        label: "12 Seasonal Lookbook Book",
        caption: "Seasonal Selection / Garments & Objects 2026 에디토리얼 스프레드",
        imageUrl: "/branding/erra-atelier/12.webp",
        previewVariant: "application",
      },
      {
        id: "erra-13",
        label: "13 Spring 26 Catalog",
        caption: "카테고리 필터 기반 Spring 26 컬렉션 이커머스 카탈로그 페이지",
        imageUrl: "/branding/erra-atelier/13.webp",
        previewVariant: "application",
      },
    ],
    featured: true,
  },
  {
    id: "brand-kmch",
    slug: "kmch",
    brand: "KMCH",
    title: "KMCH — Modern Korean Kimchi Brand Identity",
    category: "bi-ci",
    categoryLabel: "BRAND IDENTITY",
    year: "2026",
    duration: "5주",
    summary:
      "\"Same roots, different approach.\" 전통 발효 식문화인 김치를 네온 핑크 핸드레터링 워드마크와 배추·무·파·오이·깻잎 5종 캐릭터 마스코트, 패키지·스트리트 굿즈·포차 비주얼로 유쾌하게 재해석한 KMCH 브랜드 아이덴티티.",
    mockupImage: "/branding/kmch/01.webp",
    specs: ["BRAND IDENTITY", "핸드레터링 로고", "캐릭터 5종", "패키지 · 굿즈"],
    palette: ["#FF54A0", "#3A1B1D", "#D93829", "#F4F1EC", "#141213"],
    deliverables: [
      "KMCH 네온 핑크 핸드레터링 워드마크",
      "김치 재료 5종 캐릭터 마스코트",
      "김치 자(Jar) 패키지 · 라벨 시스템",
      "에디토리얼 포토 · 티셔츠 · 토트백 굿즈",
    ],
    challenge:
      "전통적이고 보수적으로 인식되기 쉬운 김치 카테고리에 젊은 세대와 글로벌 소비자가 직관적으로 매력을 느낄 수 있는 대담하고 힙한 시각 언어를 부여해야 했습니다.",
    solution:
      "발효의 생동감을 담은 흘러내리는 네온 핑크 KMCH 워드마크와 개성 넘치는 5종 채소 캐릭터를 결합하고, 네온 포차 무드의 인물 화보부터 병 패키지·어패럴·토트백까지 일관된 서브컬처 브랜드 세계관을 완성했습니다.",
    gallery: [
      {
        id: "kmch-01",
        label: "01 Neon Pocha Key Visual",
        caption: "네온 핑크 조명 아래 김치 볶음밥을 즐기는 KMCH 대표 캠페인 비주얼",
        imageUrl: "/branding/kmch/01.webp",
        previewVariant: "hero",
      },
      {
        id: "kmch-02",
        label: "02 Wordmark & Cabbage Mascot",
        caption: "네온 핑크 핸드레터링 KMCH 워드마크와 김치통을 든 배추 캐릭터",
        imageUrl: "/branding/kmch/02.webp",
        previewVariant: "hero",
      },
      {
        id: "kmch-03",
        label: "03 Brand Identity Overview",
        caption: "KMCH 브랜드 아이덴티티 콘셉트 및 비주얼 톤앤매너",
        imageUrl: "/branding/kmch/03.webp",
        previewVariant: "blueprint",
      },
      {
        id: "kmch-04",
        label: "04 Table Gathering Editorial",
        caption: "소주와 김치를 함께 나누는 활기찬 KMCH 다이닝 에디토리얼",
        imageUrl: "/branding/kmch/04.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-05",
        label: "05 Visual System 05",
        caption: "타이포그래피와 컬러 시스템 그래픽 적용",
        imageUrl: "/branding/kmch/05.webp",
        previewVariant: "blueprint",
      },
      {
        id: "kmch-06",
        label: "06 Editorial Visual 06",
        caption: "KMCH 브랜드 캠페인 포토그래피",
        imageUrl: "/branding/kmch/06.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-07",
        label: "07 Brand Application 07",
        caption: "그래픽 포스터 및 인쇄물 전개",
        imageUrl: "/branding/kmch/07.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-08",
        label: "08 Brand Application 08",
        caption: "KMCH 비주얼 아이덴티티 확장 시안",
        imageUrl: "/branding/kmch/08.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-09",
        label: "09 Five Ingredient Mascots",
        caption: "배추·무·대파·오이·깻잎 5종 시그니처 김치 캐릭터 라인업",
        imageUrl: "/branding/kmch/09.webp",
        previewVariant: "blueprint",
      },
      {
        id: "kmch-10",
        label: "10 Character Application 10",
        caption: "캐릭터 일러스트 활용 그래픽 시스템",
        imageUrl: "/branding/kmch/10.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-11",
        label: "11 Packaging & Label 11",
        caption: "KMCH 제품 라벨 및 패키지 디자인 전개",
        imageUrl: "/branding/kmch/11.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-12",
        label: "12 Motion Identity GIF",
        caption: "KMCH 워드마크와 캐릭터가 살아 움직이는 모션 아이덴티티",
        imageUrl: "/branding/kmch/12.gif",
        previewVariant: "hero",
      },
      {
        id: "kmch-13",
        label: "13 Graphic System 13",
        caption: "패턴 및 스티커 그래픽 모듈 구성",
        imageUrl: "/branding/kmch/13.webp",
        previewVariant: "blueprint",
      },
      {
        id: "kmch-14",
        label: "14 Product Showcase 14",
        caption: "발효 김치 패키지 실물 연출 컷",
        imageUrl: "/branding/kmch/14.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-15",
        label: "15 Product Showcase 15",
        caption: "맛별 라벨 베리에이션 및 패키지 디테일",
        imageUrl: "/branding/kmch/15.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-16",
        label: "16 Editorial Mood 16",
        caption: "KMCH 라이프스타일 무드 포토그래피",
        imageUrl: "/branding/kmch/16.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-17",
        label: "17 Packaging Detail 17",
        caption: "브랜드 패키징 및 콜래터럴 응용",
        imageUrl: "/branding/kmch/17.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-18",
        label: "18 Poster & Print 18",
        caption: "네온 핑크 포인트 컬러 포스터 시리즈",
        imageUrl: "/branding/kmch/18.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-19",
        label: "19 Space & Signage 19",
        caption: "오프라인 공간 및 팝업 사이니지 연출",
        imageUrl: "/branding/kmch/19.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-20",
        label: "20 Campaign Visual 20",
        caption: "KMCH 스트리트 캠페인 비주얼",
        imageUrl: "/branding/kmch/20.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-21",
        label: "21 Visual Detail 21",
        caption: "서브 그래픽 및 라벨 타이포그래피 디테일",
        imageUrl: "/branding/kmch/21.webp",
        previewVariant: "blueprint",
      },
      {
        id: "kmch-22",
        label: "22 Merch & Lifestyle 22",
        caption: "KMCH 브랜드 굿즈 컬렉션 연출",
        imageUrl: "/branding/kmch/22.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-23",
        label: "23 Merch & Lifestyle 23",
        caption: "스트리트 감성의 어패럴·소품 적용",
        imageUrl: "/branding/kmch/23.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-24",
        label: "24 Collateral Detail 24",
        caption: "인쇄물·스티커·패키지 통합 구성",
        imageUrl: "/branding/kmch/24.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-25",
        label: "25 Brand Archive 25",
        caption: "KMCH 비주얼 아카이브 에디토리얼",
        imageUrl: "/branding/kmch/25.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-26",
        label: "26 Brand Archive 26",
        caption: "브랜드 컬러와 캐릭터가 어우러진 캠페인 컷",
        imageUrl: "/branding/kmch/26.webp",
        previewVariant: "application",
      },
      {
        id: "kmch-27",
        label: "27 Apparel & Canvas Tote Bag",
        caption: "KMCH-'26 티셔츠와 핑크 워드마크·대파 캐릭터 캔버스 토트백 굿즈",
        imageUrl: "/branding/kmch/27.webp",
        previewVariant: "application",
      },
    ],
    featured: true,
  },
  {
    id: "brand-orion-streetwear",
    slug: "orion-streetwear",
    brand: "ORION",
    title: "ORION — Contemporary Streetwear Brand Identity",
    category: "bi-ci",
    categoryLabel: "BRAND IDENTITY",
    year: "2026",
    duration: "4주",
    summary:
      "어반 스트리트웨어와 미니멀리즘의 교차점에서, 기하학적 오빗 심볼·워드마크 그리드·모노크롬 컬러 시스템부터 패키지·리테일 공간·OOH 캠페인까지 확장한 ORION 브랜드 아이덴티티.",
    mockupImage: "/branding/orion/01.webp",
    specs: ["BRAND IDENTITY", "오빗 심볼", "모노크롬 시스템", "패키지 · OOH"],
    palette: ["#000000", "#111111", "#B1BBBA", "#FFFFFF"],
    deliverables: [
      "오빗 심볼 & 워드마크 그리드",
      "모노크롬 컬러 · 모션 시스템",
      "패키지 박스 · 쇼핑백 · 어패럴",
      "플래그십 공간 · OOH 포스터 캠페인",
    ],
    challenge:
      "스트리트웨어 특유의 도시적 에너지를 유지하면서도 과한 그래픽 대신 정제된 미니멀리즘과 현대적 세련미, 진정성을 동시에 담아낼 브랜드 언어가 필요했습니다.",
    solution:
      "정교한 비례 그리드(x6.75 · x18) 기반의 오빗 심볼과 확장형 워드마크를 설계하고, 블랙·그래파이트·스톤 그레이·화이트 모노크롬 팔레트와 리드미컬한 스트라이프 그래픽을 패키지·의류·공간·디지털 매체 전반에 일관 적용했습니다.",
    gallery: [
      {
        id: "orion-01",
        label: "01 Symbol & Wordmark Hero",
        caption: "ORION 오빗 심볼과 확장형 워드마크 대표 키비주얼",
        imageUrl: "/branding/orion/01.webp",
        previewVariant: "hero",
      },
      {
        id: "orion-02",
        label: "02 Motion Identity",
        caption: "ORION 심볼·워드마크 모션 아이덴티티 인트로",
        imageUrl: "/branding/orion/02.gif",
        previewVariant: "hero",
      },
      {
        id: "orion-03",
        label: "03 Brand Statement",
        caption: "BRAND IDENTITY / ORION 2026 — 어반 미니멀 스트리트웨어 브랜드 선언문",
        imageUrl: "/branding/orion/03.webp",
        previewVariant: "blueprint",
      },
      {
        id: "orion-04",
        label: "04 Logo Construction Grid",
        caption: "심볼(x6,75)과 워드마크(x18)의 비례 및 최소 여백(x1) 그리드 규정",
        imageUrl: "/branding/orion/04.webp",
        previewVariant: "blueprint",
      },
      {
        id: "orion-05",
        label: "05 Color System",
        caption: "Blanc(#FFFFFF) · Gris pierre(#B1BBBA) · Noir graphite(#111111) · Noir(#000000)",
        imageUrl: "/branding/orion/05.webp",
        previewVariant: "blueprint",
      },
      {
        id: "orion-06",
        label: "06 Brand Motion Showcase",
        caption: "ORION 비주얼 시스템 모션 그래픽 시퀀스",
        imageUrl: "/branding/orion/06.gif",
        previewVariant: "application",
      },
      {
        id: "orion-07",
        label: "07 Signage & Headwear",
        caption: "외부 돌출 간판 심볼 적용 및 자수 볼캡 어패럴 디테일",
        imageUrl: "/branding/orion/07.webp",
        previewVariant: "application",
      },
      {
        id: "orion-08",
        label: "08 Packaging Box System",
        caption: "블랙·화이트 스트라이프 그래픽 언박싱 패키지 박스",
        imageUrl: "/branding/orion/08.webp",
        previewVariant: "application",
      },
      {
        id: "orion-09",
        label: "09 Flagship Store & Apparel Detail",
        caption: "미니멀 콘크리트 플래그십 스토어와 방수 테크니컬 쉘 로고 프린팅",
        imageUrl: "/branding/orion/09.webp",
        previewVariant: "application",
      },
      {
        id: "orion-10",
        label: "10 Urban Transit Poster",
        caption: "도시 지하철 플랫폼 스크린도어 캠페인 포스터",
        imageUrl: "/branding/orion/10.webp",
        previewVariant: "application",
      },
      {
        id: "orion-11",
        label: "11 Outdoor Flag & Shopping Bag",
        caption: "스토어 외부 배너 플래그 및 브랜드 쇼핑백 어플리케이션",
        imageUrl: "/branding/orion/11.webp",
        previewVariant: "application",
      },
      {
        id: "orion-12",
        label: "12 3-Panel OOH Campaign",
        caption: "블랙·모델·화이트 3연작 메트로 OOH 포스터 시리즈",
        imageUrl: "/branding/orion/12.webp",
        previewVariant: "application",
      },
      {
        id: "orion-13",
        label: "13 Underground Digital Billboard",
        caption: "지하 통로 대형 디지털 사이니지 캠페인 비주얼",
        imageUrl: "/branding/orion/13.webp",
        previewVariant: "application",
      },
      {
        id: "orion-14",
        label: "14 Wearable Icon & Unboxing",
        caption: "웨어러블 디바이스 심볼 아이콘 및 컬렉션 언박싱 패키지",
        imageUrl: "/branding/orion/14.webp",
        previewVariant: "application",
      },
    ],
    featured: true,
  },
  {
    id: "brand-overdressed",
    slug: "overdressed",
    brand: "OVERDRESSED",
    title: "Overdressed — Editorial Fashion Brand Identity",
    category: "bi-ci",
    categoryLabel: "BRAND IDENTITY",
    year: "2026",
    duration: "5주",
    summary:
      "\"Minimal doesn't mean invisible.\" 실·솔기·단추·직조 패턴 등 전통 테일러링의 상징을 절제된 기하학 심볼과 모노크롬 에디토리얼 언어로 재해석한 OVERDRESSED 브랜드 아이덴티티.",
    mockupImage: "/branding/overdressed/01.webp",
    specs: ["BRAND IDENTITY", "테일러링 심볼 15종", "행택 · 어패럴", "OOH · 굿즈"],
    palette: ["#1F1F1F", "#333333", "#A6A6A6", "#ECEBE4", "#F6F5F0"],
    deliverables: [
      "워드마크 & 기하학 심볼 시스템",
      "테일러링 패턴 · 모션 아이덴티티",
      "행택 · 스웨트셔츠 · 체커 토트백",
      "스트리트 OOH · 전시 스크린 캠페인",
    ],
    challenge:
      "미니멀한 톤을 유지하면서도 존재감이 흐려지지 않도록, 장식을 덜어낸 자리에서 브랜드만의 장인정신과 강렬한 패션 에디토리얼 무드를 동시에 각인시켜야 했습니다.",
    solution:
      "실·스티치·단추·직조 그리드를 15개의 간결한 기하학 심볼로 추상화하고, 흑백 필름 질감의 인물 화보·확장형 타이포그래피·행택·토트백·옥외 대형 캠페인 전반에 일관된 비주얼 시스템을 구축했습니다.",
    gallery: [
      {
        id: "overdressed-01",
        label: "01 Minimal Doesn't Mean Invisible",
        caption: "흑백 에디토리얼 인물 화보와 브랜드 핵심 슬로건 키비주얼",
        imageUrl: "/branding/overdressed/01.webp",
        previewVariant: "hero",
      },
      {
        id: "overdressed-02",
        label: "02 Brand Motion Intro",
        caption: "OVERDRESSED 모션 아이덴티티 시퀀스",
        imageUrl: "/branding/overdressed/02.gif",
        previewVariant: "hero",
      },
      {
        id: "overdressed-03",
        label: "03 Tailoring Philosophy",
        caption: "실·솔기·패턴 등 테일러링 상징을 기하학 언어로 재해석한 브랜드 선언문",
        imageUrl: "/branding/overdressed/03.webp",
        previewVariant: "blueprint",
      },
      {
        id: "overdressed-04",
        label: "04 15 Geometric Symbols",
        caption: "단추·지그재그 스티치·직조 그리드·사선 트윌 등 15종 심볼 그리드 시스템",
        imageUrl: "/branding/overdressed/04.webp",
        previewVariant: "blueprint",
      },
      {
        id: "overdressed-05",
        label: "05 Garment Hangtag",
        caption: "사선 스트라이프 패턴과 overdressed® 워드마크를 적용한 의류 행택",
        imageUrl: "/branding/overdressed/05.webp",
        previewVariant: "application",
      },
      {
        id: "overdressed-06",
        label: "06 YOU Grid OOH Poster",
        caption: "패턴 그리드와 대형 타이포그래피를 결합한 옥외 라이트박스 포스터",
        imageUrl: "/branding/overdressed/06.webp",
        previewVariant: "application",
      },
      {
        id: "overdressed-07",
        label: "07 Street Hoarding Campaign",
        caption: "Elegance is a statement — 도심 대형 스트리트 호딩 캠페인",
        imageUrl: "/branding/overdressed/07.webp",
        previewVariant: "application",
      },
      {
        id: "overdressed-08",
        label: "08 Checkerboard Pattern",
        caption: "직조 구조에서 추출한 흑백 체커보드 그래픽 패턴",
        imageUrl: "/branding/overdressed/08.jpg",
        previewVariant: "blueprint",
      },
      {
        id: "overdressed-09",
        label: "09 Button Motif",
        caption: "4홀 테일러링 단추를 미니멀하게 단순화한 시그니처 아이콘",
        imageUrl: "/branding/overdressed/09.jpg",
        previewVariant: "blueprint",
      },
      {
        id: "overdressed-10",
        label: "10 Curved Stripe Pattern",
        caption: "원단의 드레이프와 결을 시각화한 커브 스트라이프 패턴",
        imageUrl: "/branding/overdressed/10.jpg",
        previewVariant: "blueprint",
      },
      {
        id: "overdressed-11",
        label: "11 Stay Overdressed Exhibition",
        caption: "전시 공간 대형 스크린 캠페인 — S t a y overdressed®",
        imageUrl: "/branding/overdressed/11.webp",
        previewVariant: "application",
      },
      {
        id: "overdressed-12",
        label: "12 Embroidered Apparel",
        caption: "오버사이즈 스웨트셔츠 백 로고 자수 디테일",
        imageUrl: "/branding/overdressed/12.webp",
        previewVariant: "application",
      },
      {
        id: "overdressed-13",
        label: "13 Checkerboard Tote Bag",
        caption: "시그니처 체커보드 패턴을 전면에 적용한 캔버스 토트백 굿즈",
        imageUrl: "/branding/overdressed/13.webp",
        previewVariant: "application",
      },
      {
        id: "overdressed-14",
        label: "14 Motion Showcase Finale",
        caption: "심볼·패턴·에디토리얼을 잇는 브랜드 모션 아카이브",
        imageUrl: "/branding/overdressed/14.gif",
        previewVariant: "application",
      },
      {
        id: "overdressed-15",
        label: "15 Minimal Mark Closing",
        caption: "OVERDRESSED 테일러링 버튼 심볼 엔딩 슬라이드",
        imageUrl: "/branding/overdressed/15.webp",
        previewVariant: "hero",
      },
    ],
    featured: true,
  },
]

export function getBrandingCategoryMeta(
  category: BrandingCategoryId,
): BrandingCategoryMeta {
  return (
    BRANDING_CATEGORIES.find((item) => item.id === category) ||
    BRANDING_CATEGORIES[0]
  )
}
