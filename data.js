// TEAMMATE: AI 可以修改此文件里的颜色、文案和演示数据
window.LunarisData = (function() {
  const COLORS = {
    brand: {
      primary: '#7c3aed',
      primaryDark: '#6d28d9',
      primaryLight: '#8b5cf6',
      fade: '#f5f3ff'
    },
    background: '#fafafa',
    surface: '#ffffff',
    surfaceSecondary: '#f4f4f5',
    surfaceTertiary: '#e4e4e7',
    text: {
      primary: '#18181b',
      secondary: '#71717a',
      tertiary: '#a1a1aa',
      inverse: '#ffffff'
    },
    border: '#f4f4f5',
    borderStrong: '#e4e4e7',
   danger: '#ef4444',
   dangerFade: '#fef2f2',
   dangerBorder: '#fecaca',
   dangerActive: '#fee2e2',
   rose: '#f43f5e',
    roseFade: '#fff1f2',
   amber: '#d97706',
   amberFade: '#fffbeb',
   amberBorder: '#fde68a',
   indigo: {
      950: '#0B1026',
      900: '#312e81',
      800: '#3730a3',
      700: '#4338ca',
      600: '#4f46e5',
      500: '#6366f1',
      400: '#818cf8',
      300: '#a5b4fc',
      200: '#c7d2fe',
      100: '#e0e7ff',
      50: '#eef2ff'
    },
    violet: {
      900: '#4c1d95',
      700: '#7c3aed',
      600: '#7c3aed',
      50: '#f5f3ff'
    },
    zinc: {
      900: '#18181b'
    },
    mood: {
      happy: '#FFD166',
      calm: '#63E8E9',
      sad: '#6B9FD4',
      anxious: '#E07B54',
      tired: '#9B8FBF',
      love: '#F4A5C0'
    }
  };

  const TEXTS = {
    appName: '朔望 Lunaris',
    tagline: '记录此刻，在朔望之间看见自己。',
    enter: '进入朔望',
    today: '今日',
    home: '主页',
    share: '分享',
    sleep: '助眠',
    profile: '我的',
    moonRise: '月升',
    moonSet: '月落',
    illumination: '照亮',
    aiReviewTitle: '一轮心绪',
    aiReviewHint: '查看本轮回望',
    aiGenerated: '已生成',
    aiNotGenerated: '未生成',
    aiClickToView: '点击查看本轮回望',
    aiClickToGenerate: '点击生成本轮回望',
    recordTextPlaceholder: '写下今天的心情...',
    recordPeriodLabel: '标记为经期中',
    periodTag: '经期',
    save: '保存',
    delete: '删除',
    recordError: '请至少填写一项内容',
    deleteConfirm: '确认删除这天的记录？',
    selectRegion: '选择地区',
    cancel: '取消',
    shareTitle: '月亮分享',
    shareSubtitle: '分享你看到的月亮',
    shareUploadLabel: '点击上传月亮照片',
    shareReuploadLabel: '点击重新选择',
    shareTextPlaceholder: '写一段配文...',
    shareError: '请上传图片或填写文字',
    publish: '发布',
    cityFeed: '城市月亮流',
    sleepTitle: '月相助眠',
    sleepSubtitle: '潮汐与月光陪你入睡',
    sleepAudioPrefix: '今夜推荐：',
   timerMinutes: '分钟',
   reset: '一键重置演示数据',
   moonAlt: '月亮',
   resetConfirm: '确定要重置演示数据吗？所有新增内容将被清除。',
    emptyHistory: '还没有记录',
    goRecord: '去记录',
    recordCount: '条记录',
    demoTag: '演示',
    aiDemoBanner: '当前使用演示记录生成，便于完整体验。',
    aiNoPeriods: '本轮没有经期记录。',
    aiNoTextRecord: '无文字记录',
    aiThemeAction: '用书写或助眠页陪伴自己。',
    aiDisclaimer: '以上结果只用于个人观察，不代表月亮、月经和情绪之间存在确定因果关系。',
    fallbackThemes: ['人际关系', '身体状态', '日常压力'],
    fallbackReflection: '这一轮，你的情绪像月亮一样有明有暗。喜悦时你珍惜身边的人，忧伤时你允许自己想家。经期与平静、忧伤相伴出现，提醒你身体也有自己的潮汐。焦虑出现时，试着像新月一样，给自己一段空白。你已经做得很好，下一轮可以继续温柔地观察自己。',
    fallbackQuestions: [
      '当焦虑出现时，你能为自己创造一个 5 分钟的小憩吗？',
      '下一轮，你想用怎样的方式奖励平静的自己？'
    ],
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    imageReadError: '图片读取失败，请重试',
    yearSuffix: '年',
    monthSuffix: '月',
    daySuffix: '日',
    calendarMonth: '{year}年{month}月',
    aiCycleSummary: '本轮朔望中，你记录了 {days} 天的心情，写下 {texts} 段文字，并标记了 {periods} 天经期。{commonMoodText}',
    aiCycleSummaryCommonMood: '常见情绪是{commonMood}。'
  };

  const STORAGE_KEYS = {
    records: 'lunaris_records',
    posts: 'lunaris_posts',
    region: 'lunaris_region',
    visited: 'lunaris_visited',
    aiReview: 'lunaris_aiReview'
  };

  const REGIONS = [
    { name: '北京', tz: 8 },
    { name: '上海', tz: 8 },
    { name: '广州', tz: 8 },
    { name: '成都', tz: 8 },
    { name: '杭州', tz: 8 },
    { name: '深圳', tz: 8 },
    { name: '香港', tz: 8 },
    { name: '台北', tz: 8 },
    { name: '东京', tz: 9 },
    { name: '纽约', tz: -4 },
    { name: '伦敦', tz: 1 },
    { name: '巴黎', tz: 2 },
    { name: '悉尼', tz: 10 }
  ];

  const MOODS = [
    { key: 'happy', name: '喜悦', emoji: '😊', color: COLORS.mood.happy },
    { key: 'calm', name: '平静', emoji: '😌', color: COLORS.mood.calm },
    { key: 'sad', name: '忧伤', emoji: '😢', color: COLORS.mood.sad },
    { key: 'anxious', name: '焦虑', emoji: '😰', color: COLORS.mood.anxious },
    { key: 'tired', name: '疲惫', emoji: '😴', color: COLORS.mood.tired },
    { key: 'love', name: '心动', emoji: '🥰', color: COLORS.mood.love }
  ];

  const PHASES = [
    { maxAge: 1, name: '新月', emoji: '🌑', desc: '月球位于太阳和地球之间，夜空中看不到月亮。适合种下新的愿望。' },
    { maxAge: 7, name: '蛾眉月', emoji: '🌒', desc: '一弯细月出现在傍晚天空，象征新开始正在生长。' },
    { maxAge: 8, name: '上弦月', emoji: '🌓', desc: '半个月亮亮起，像一颗被切开的珍珠。' },
    { maxAge: 14, name: '盈凸月', emoji: '🌔', desc: '月亮渐渐圆满，情绪也容易被放大。' },
    { maxAge: 16, name: '满月', emoji: '🌕', desc: '一轮圆月高悬，适合回望和释放。' },
    { maxAge: 22, name: '亏凸月', emoji: '🌖', desc: '光芒开始收敛，适合整理和放下。' },
    { maxAge: 23, name: '下弦月', emoji: '🌗', desc: '另一半月亮亮起，提示我们向内看。' },
    { maxAge: 29.53, name: '残月', emoji: '🌘', desc: '月相走向尾声，适合休息和准备新的开始。' }
  ];

  const AUDIO_MAP = {
    '新月': { file: 'ocean.mp3', name: '海浪月光', text: '今夜几乎看不见月亮，也允许自己暂时放下所有答案。' },
    '蛾眉月': { file: 'forest.mp3', name: '林间潺潺', text: '月亮刚刚露出细细一角，很多事情也正在悄悄开始。' },
    '上弦月': { file: 'forest.mp3', name: '林间潺潺', text: '月光渐亮，成长也正在发生。' },
    '盈凸月': { file: 'rain.mp3', name: '窗边雨夜', text: '月亮逐渐圆满，也请给自己一点耐心。' },
    '满月': { file: 'rain.mp3', name: '窗边雨夜', text: '满月会放大情绪，今晚试着温柔接住它们。' },
    '亏凸月': { file: 'fire.mp3', name: '月下篝火', text: '月亮仍然明亮，而你也值得慢慢安静下来。' },
    '下弦月': { file: 'fire.mp3', name: '月下篝火', text: '给今天一个温暖的句点。' },
    '残月': { file: 'ocean.mp3', name: '海浪月光', text: '月亮渐渐隐去，一切都可以慢慢放下。' }
  };

  function formatDate(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function offsetDate(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  function getDemoRecords() {
    const today = new Date();
    return {
      [formatDate(offsetDate(today, -12))]: { mood: '喜悦', emoji: '😊', color: COLORS.mood.happy, text: '新月之夜，和好朋友聊了很久。', period: false, isDemo: true },
      [formatDate(offsetDate(today, -8))]: { mood: '平静', emoji: '😌', color: COLORS.mood.calm, text: '睡到自然醒的一天。', period: true, isDemo: true },
      [formatDate(offsetDate(today, -5))]: { mood: '忧伤', emoji: '😢', color: COLORS.mood.sad, text: '阴雨天，有点想家。', period: true, isDemo: true },
      [formatDate(offsetDate(today, -3))]: { mood: '焦虑', emoji: '😰', color: COLORS.mood.anxious, text: 'deadline 逼近。', period: false, isDemo: true },
      [formatDate(offsetDate(today, -1))]: { mood: '心动', emoji: '🥰', color: COLORS.mood.love, text: '收到一封手写信。', period: false, isDemo: true }
    };
  }

  function getDemoPosts() {
    const today = new Date();
    return [
      { id: 'demo-1', image: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 300 200%22%3E%3Crect fill=%22%23151B33%22 width=%22300%22 height=%22200%22/%3E%3Ccircle cx=%22150%22 cy=%22100%22 r=%2240%22 fill=%22%23E2E2E2%22/%3E%3C/svg%3E', city: '上海', time: formatDate(offsetDate(today, -2)), text: '外滩的月亮像一枚银币。', isDemo: true },
      { id: 'demo-2', image: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 300 200%22%3E%3Crect fill=%22%23151B33%22 width=%22300%22 height=%22200%22/%3E%3Ccircle cx=%22150%22 cy=%22100%22 r=%2240%22 fill=%22%23E2E2E2%22/%3E%3C/svg%3E', city: '北京', time: formatDate(offsetDate(today, -4)), text: '胡同里的月光很温柔。', isDemo: true },
      { id: 'demo-3', image: '', city: '东京', time: formatDate(offsetDate(today, -6)), text: '深夜的月亮照亮了回家的路。', isDemo: true }
    ];
  }

  return {
    COLORS, TEXTS, STORAGE_KEYS, REGIONS, MOODS, PHASES, AUDIO_MAP,
    getDemoRecords, getDemoPosts
  };
})();
