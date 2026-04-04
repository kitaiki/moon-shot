import type { MoonPhaseLabel, SupportedLocale } from '../types';

export const SUPPORTED_LOCALES: SupportedLocale[] = ['en', 'ko', 'ja', 'zh-CN'];
export const DEFAULT_LOCALE: SupportedLocale = 'en';
export const LOCALE_STORAGE_KEY = 'moon-phase-locale';

export type MessageKey =
  | 'app.playerAria'
  | 'button.viewOrbit'
  | 'button.closeOrbit'
  | 'button.play'
  | 'button.pause'
  | 'button.stop'
  | 'button.enterFullscreen'
  | 'button.exitFullscreen'
  | 'label.speed'
  | 'label.language'
  | 'label.illumination'
  | 'label.phase'
  | 'label.timezone'
  | 'label.period'
  | 'label.textureCredits'
  | 'label.assetCredits'
  | 'label.playbackProgress'
  | 'label.orbitPopover'
  | 'label.orbitMap'
  | 'label.moonScene'
  | 'speed.half'
  | 'speed.normal'
  | 'speed.double'
  | 'status.selectStart'
  | 'status.selectEnd'
  | 'action.cancel'
  | 'action.apply'
  | 'action.openPeriod'
  | 'action.periodDialog'
  | 'action.previousMonth'
  | 'action.nextMonth'
  | 'error.loadMoonInfo'
  | 'error.sceneFallback'
  | 'orbit.title'
  | 'orbit.sun'
  | 'orbit.earth'
  | 'orbit.moon'
  | 'credits.prefix'
  | 'credits.middle'
  | 'credits.suffix';

type LocaleMessages = Record<MessageKey, string>;

type LocaleBundle = {
  messages: LocaleMessages;
  weekdays: string[];
  languageLabel: string;
  monthLocale: string;
  phaseLabels: Record<MoonPhaseLabel, string>;
};

export const LOCALE_OPTIONS: Array<{ value: SupportedLocale; label: string }> = [
  { value: 'en', label: 'English' },
  { value: 'ko', label: '한국어' },
  { value: 'ja', label: '日本語' },
  { value: 'zh-CN', label: '简体中文' },
];

export const LOCALE_BUNDLES: Record<SupportedLocale, LocaleBundle> = {
  en: {
    monthLocale: 'en-US',
    languageLabel: 'English',
    weekdays: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    messages: {
      'app.playerAria': 'Moon phase player',
      'button.viewOrbit': 'View orbit',
      'button.closeOrbit': 'Close orbit view',
      'button.play': 'Play animation',
      'button.pause': 'Pause animation',
      'button.stop': 'Stop playback',
      'button.enterFullscreen': 'Enter fullscreen',
      'button.exitFullscreen': 'Exit fullscreen',
      'label.speed': 'Speed',
      'label.language': 'Language',
      'label.illumination': 'Illumination',
      'label.phase': 'Phase',
      'label.timezone': 'Timezone',
      'label.period': 'Period',
      'label.textureCredits': 'Texture Credits',
      'label.assetCredits': 'Asset credits',
      'label.playbackProgress': 'Playback progress',
      'label.orbitPopover': 'Sun Earth Moon position popover',
      'label.orbitMap': '2D mini view of the sun-centered Earth and Moon orbit',
      'label.moonScene': 'Area showing the 3D moon shape for the selected date',
      'speed.half': '0.5x',
      'speed.normal': '1x',
      'speed.double': '2x',
      'status.selectStart': 'Select a start date',
      'status.selectEnd': 'Select an end date, then press Apply',
      'action.cancel': 'Cancel',
      'action.apply': 'Apply',
      'action.openPeriod': 'Open period datepicker',
      'action.periodDialog': 'Period datepicker',
      'action.previousMonth': 'Previous month',
      'action.nextMonth': 'Next month',
      'error.loadMoonInfo': 'Could not load moon information for this date.',
      'error.sceneFallback': '3D preview is not available in this environment.',
      'orbit.title': 'Sun / Earth / Moon',
      'orbit.sun': 'Sun',
      'orbit.earth': 'Earth',
      'orbit.moon': 'Moon',
      'credits.prefix': 'Lunar surface data courtesy of',
      'credits.middle': ', LROC, and',
      'credits.suffix': '. NASA and USGS do not endorse this product.',
    },
    phaseLabels: {
      'New Moon': 'New Moon',
      'Waxing Crescent': 'Waxing Crescent',
      'First Quarter': 'First Quarter',
      'Waxing Gibbous': 'Waxing Gibbous',
      'Full Moon': 'Full Moon',
      'Waning Gibbous': 'Waning Gibbous',
      'Last Quarter': 'Last Quarter',
      'Waning Crescent': 'Waning Crescent',
    },
  },
  ko: {
    monthLocale: 'ko-KR',
    languageLabel: '한국어',
    weekdays: ['일', '월', '화', '수', '목', '금', '토'],
    messages: {
      'app.playerAria': '달 위상 플레이어',
      'button.viewOrbit': '위치 보기',
      'button.closeOrbit': '위치 보기 닫기',
      'button.play': '재생',
      'button.pause': '일시정지',
      'button.stop': '정지',
      'button.enterFullscreen': '전체보기',
      'button.exitFullscreen': '전체보기 해제',
      'label.speed': '배속',
      'label.language': '언어',
      'label.illumination': '조도',
      'label.phase': '위상',
      'label.timezone': '표준시간대',
      'label.period': '기간',
      'label.textureCredits': '텍스처 출처',
      'label.assetCredits': '자산 출처',
      'label.playbackProgress': '재생 진행도',
      'label.orbitPopover': '태양 지구 달 위치 팝오버',
      'label.orbitMap': '태양 중심으로 지구와 달이 공전하는 2차원 위치 미니뷰',
      'label.moonScene': '선택한 날짜의 달 모양을 3D로 표시하는 영역',
      'speed.half': '0.5배속',
      'speed.normal': '1배속',
      'speed.double': '2배속',
      'status.selectStart': '시작 날짜를 선택하세요',
      'status.selectEnd': '종료 날짜를 선택한 뒤 적용을 누르세요',
      'action.cancel': '취소',
      'action.apply': '적용',
      'action.openPeriod': '기간 선택 열기',
      'action.periodDialog': '기간 선택기',
      'action.previousMonth': '이전 달',
      'action.nextMonth': '다음 달',
      'error.loadMoonInfo': '이 날짜의 달 정보를 불러오지 못했습니다.',
      'error.sceneFallback': '이 환경에서는 3D 미리보기를 표시할 수 없습니다.',
      'orbit.title': '태양 / 지구 / 달',
      'orbit.sun': '태양',
      'orbit.earth': '지구',
      'orbit.moon': '달',
      'credits.prefix': '달 표면 데이터 출처:',
      'credits.middle': ', LROC 및',
      'credits.suffix': '. NASA와 USGS는 이 제품을 보증하지 않습니다.',
    },
    phaseLabels: {
      'New Moon': '삭',
      'Waxing Crescent': '초승달',
      'First Quarter': '상현달',
      'Waxing Gibbous': '차오르는 보름달',
      'Full Moon': '보름달',
      'Waning Gibbous': '기우는 보름달',
      'Last Quarter': '하현달',
      'Waning Crescent': '그믐달',
    },
  },
  ja: {
    monthLocale: 'ja-JP',
    languageLabel: '日本語',
    weekdays: ['日', '月', '火', '水', '木', '金', '土'],
    messages: {
      'app.playerAria': '月相プレーヤー',
      'button.viewOrbit': '位置を見る',
      'button.closeOrbit': '位置ビューを閉じる',
      'button.play': '再生',
      'button.pause': '一時停止',
      'button.stop': '停止',
      'button.enterFullscreen': '全画面表示',
      'button.exitFullscreen': '全画面表示を終了',
      'label.speed': '速度',
      'label.language': '言語',
      'label.illumination': '照度',
      'label.phase': '位相',
      'label.timezone': '標準時',
      'label.period': '期間',
      'label.textureCredits': 'テクスチャ出典',
      'label.assetCredits': 'アセット出典',
      'label.playbackProgress': '再生進行',
      'label.orbitPopover': '太陽・地球・月の位置ポップオーバー',
      'label.orbitMap': '太陽を中心に地球と月が公転する2Dミニビュー',
      'label.moonScene': '選択した日付の月の形を3Dで表示する領域',
      'speed.half': '0.5倍速',
      'speed.normal': '1倍速',
      'speed.double': '2倍速',
      'status.selectStart': '開始日を選択してください',
      'status.selectEnd': '終了日を選択して適用を押してください',
      'action.cancel': 'キャンセル',
      'action.apply': '適用',
      'action.openPeriod': '期間選択を開く',
      'action.periodDialog': '期間選択',
      'action.previousMonth': '前の月',
      'action.nextMonth': '次の月',
      'error.loadMoonInfo': 'この日の月情報を読み込めませんでした。',
      'error.sceneFallback': 'この環境では3Dプレビューを表示できません。',
      'orbit.title': '太陽 / 地球 / 月',
      'orbit.sun': '太陽',
      'orbit.earth': '地球',
      'orbit.moon': '月',
      'credits.prefix': '月面データ提供:',
      'credits.middle': ', LROC および',
      'credits.suffix': '。NASA と USGS はこの製品を推奨していません。',
    },
    phaseLabels: {
      'New Moon': '新月',
      'Waxing Crescent': '三日月',
      'First Quarter': '上弦の月',
      'Waxing Gibbous': '満ちていく月',
      'Full Moon': '満月',
      'Waning Gibbous': '欠けていく月',
      'Last Quarter': '下弦の月',
      'Waning Crescent': '有明の月',
    },
  },
  'zh-CN': {
    monthLocale: 'zh-CN',
    languageLabel: '简体中文',
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    messages: {
      'app.playerAria': '月相播放器',
      'button.viewOrbit': '查看位置',
      'button.closeOrbit': '关闭位置视图',
      'button.play': '播放动画',
      'button.pause': '暂停动画',
      'button.stop': '停止播放',
      'button.enterFullscreen': '全屏查看',
      'button.exitFullscreen': '退出全屏',
      'label.speed': '速度',
      'label.language': '语言',
      'label.illumination': '照明度',
      'label.phase': '月相',
      'label.timezone': '时区',
      'label.period': '期间',
      'label.textureCredits': '纹理来源',
      'label.assetCredits': '资源来源',
      'label.playbackProgress': '播放进度',
      'label.orbitPopover': '太阳地球月亮位置弹层',
      'label.orbitMap': '以太阳为中心展示地球与月亮公转的二维迷你视图',
      'label.moonScene': '显示所选日期月亮形状的 3D 区域',
      'speed.half': '0.5倍速',
      'speed.normal': '1倍速',
      'speed.double': '2倍速',
      'status.selectStart': '请选择开始日期',
      'status.selectEnd': '请选择结束日期，然后点击应用',
      'action.cancel': '取消',
      'action.apply': '应用',
      'action.openPeriod': '打开日期范围选择器',
      'action.periodDialog': '日期范围选择器',
      'action.previousMonth': '上个月',
      'action.nextMonth': '下个月',
      'error.loadMoonInfo': '无法加载该日期的月亮信息。',
      'error.sceneFallback': '当前环境无法显示 3D 预览。',
      'orbit.title': '太阳 / 地球 / 月亮',
      'orbit.sun': '太阳',
      'orbit.earth': '地球',
      'orbit.moon': '月亮',
      'credits.prefix': '月球表面数据来源于',
      'credits.middle': '、LROC 以及',
      'credits.suffix': '。NASA 和 USGS 不为本产品背书。',
    },
    phaseLabels: {
      'New Moon': '新月',
      'Waxing Crescent': '娥眉月',
      'First Quarter': '上弦月',
      'Waxing Gibbous': '盈凸月',
      'Full Moon': '满月',
      'Waning Gibbous': '亏凸月',
      'Last Quarter': '下弦月',
      'Waning Crescent': '残月',
    },
  },
};

export function resolveLocale(candidate: string | null | undefined): SupportedLocale {
  if (!candidate) {
    return DEFAULT_LOCALE;
  }

  const normalized = candidate.toLowerCase();
  if (normalized.startsWith('ko')) {
    return 'ko';
  }
  if (normalized.startsWith('ja')) {
    return 'ja';
  }
  if (normalized.startsWith('zh')) {
    return 'zh-CN';
  }
  if (normalized.startsWith('en')) {
    return 'en';
  }
  return DEFAULT_LOCALE;
}
