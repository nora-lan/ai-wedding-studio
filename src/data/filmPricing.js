// ORILUX 曜境光影 · 婚礼 AI 视频报价
// 现行售卖方式：FILM_WORKS 中每支作品均以 fixedPrice 固定标价、一价全包，直接加入甄选车；
// 微光请柬为赠品（isGift）。下方的 FILM_TYPES / FILM_PLANS 为历史档位数据，页面已不再用于售卖展示，仅保留兼容旧规格弹窗代码。

export const FILM_TYPES = [
  {
    id: 'template',
    label: '模板款 · 套模板出片',
    shortLabel: '模板款',
    en: 'TEMPLATE SERIES',
    priceRange: '¥599 – ¥1,199',
    badge: '极速出片 · 引流高性价比',
    defaultPlanId: 'tpl-45s',
    summary: '选定现成场景与动作模板即可出片，不单独写剧本，不支持修改，随套餐赠 9–20 张精修 AI 婚礼写真。',
  },
  {
    id: 'custom',
    label: '定制款 · 按分钟策划',
    shortLabel: '定制款',
    en: 'BESPOKE SERIES',
    priceRange: '¥1,599 – ¥4,599',
    badge: '专属剧本 · 含免费修改',
    defaultPlanId: 'cus-2m',
    summary: '专属剧本、场景与双人动作设计，按成片分钟数计价，均含 1 次免费修改并赠 25–50 张精修 AI 婚礼写真。',
  },
]

export const FILM_PLANS = {
  template: [
    {
      id: 'tpl-45s',
      type: 'template',
      typeLabel: '模板款 · 套模板出片',
      name: '45 秒单景方案',
      shortName: '45 秒模板方案',
      badge: '入门引流',
      price: 599,
      durationLabel: '45 秒',
      scenesCount: '1 套模板场景',
      shotsSpec: '1 套模板场景 · 6–8 组模板化镜头 · 双人出镜',
      audioSpec: '精选浪漫背景音乐 ＋ 标准字幕排版（不含旁白配音）',
      giftPhotos: 9,
      giftPhotosLabel: '赠 9 张精修写真',
      giftPhotosSpec: '免费赠送 9 张精修 AI 婚礼写真（五官光影精修，高清无水印 JPG 电子交付）',
      formatSpec: '大屏横版 16:9 ＋ 手机竖版 9:16（1080P / 4K 高清 MP4）',
      revisionLabel: '不更改',
      revisionSpec: '套模板直出，不更改；如需更换场景或改写剧情，可补差价升级至定制款方案',
      delivery: '2–3 个工作日交付',
      scheduleSpec: '素材收齐后 2–3 个工作日极速交付；节假日及春秋旺季请提前预约锁档',
      allInclusiveNote: '¥599 一价全包（已含赠送 9 张精修 AI 婚礼写真），无任何隐形或二次消费',
      highlights: ['1 套模板场景 · 模板化镜头', '字幕 ＋ 背景音乐 · 不更改', '赠送 9 张精修 AI 婚礼写真'],
    },
    {
      id: 'tpl-60s',
      type: 'template',
      typeLabel: '模板款 · 套模板出片',
      name: '60 秒双景方案',
      shortName: '60 秒模板方案',
      badge: '高性价比',
      price: 799,
      durationLabel: '60 秒',
      scenesCount: '2 套模板场景',
      shotsSpec: '2 套模板场景 · 10–12 组双人动作模板镜头 · 双人出镜',
      audioSpec: '精选氛围配乐 ＋ 字幕排版（不含旁白配音）',
      giftPhotos: 15,
      giftPhotosLabel: '赠 15 张精修写真',
      giftPhotosSpec: '免费赠送 15 张精修 AI 婚礼写真（涵盖 2 套场景造型精修，高清无水印 JPG 交付）',
      formatSpec: '大屏横版 16:9 ＋ 手机竖版 9:16（1080P / 4K 高清 MP4）',
      revisionLabel: '不支持修改',
      revisionSpec: '按选定 2 套场景与双人动作模板标准制作，不支持修改；如需定制剧本可补差升级定制款',
      delivery: '3 个工作日交付',
      scheduleSpec: '素材确认后 3 个工作日精致交付；适合婚宴迎宾循环及婚纱套系联订',
      allInclusiveNote: '¥799 一价全包（已含赠送 15 张精修 AI 婚礼写真），无任何隐形或二次消费',
      highlights: ['2 套模板场景 · 双人动作模板', '字幕 ＋ 配乐 · 不支持修改', '赠送 15 张精修 AI 婚礼写真'],
    },
    {
      id: 'tpl-90s',
      type: 'template',
      typeLabel: '模板款 · 套模板出片',
      name: '90 秒婚礼预热方案',
      shortName: '90 秒预热模板片',
      badge: '含简单旁白',
      price: 1199,
      durationLabel: '90 秒',
      scenesCount: '3 套模板场景',
      shotsSpec: '3 套模板场景 · 14–18 组模板镜头 · 双人出镜',
      audioSpec: '包含简单旁白配音 ＋ 浪漫背景配乐 ＋ 字幕排版',
      giftPhotos: 20,
      giftPhotosLabel: '赠 20 张精修写真',
      giftPhotosSpec: '免费赠送 20 张精修 AI 婚礼写真（涵盖 3 套模板场景造型，高清无水印 JPG 交付）',
      formatSpec: '大屏横版 16:9 ＋ 手机竖版 9:16（4K 超清 MP4 双版本）',
      revisionLabel: '不支持修改',
      revisionSpec: '套用 3 套成熟预热场景与旁白模板出片，不支持修改；如需私人剧情定制可升级定制款',
      delivery: '3–4 个工作日交付',
      scheduleSpec: '素材收齐后 3–4 个工作日交付；婚期旺季建议提前 7 天预约排期',
      allInclusiveNote: '¥1,199 一价全包（已含赠送 20 张精修 AI 婚礼写真），无任何隐形或二次消费',
      highlights: ['3 套模板场景 · 双人出镜', '简单旁白 ＋ 配乐 · 不支持修改', '赠送 20 张精修 AI 婚礼写真'],
    },
  ],
  custom: [
    {
      id: 'cus-1m',
      type: 'custom',
      typeLabel: '定制款 · 按分钟策划',
      name: '1 分钟定制短片',
      shortName: '1 分钟定制短片',
      badge: '专属场景',
      price: 1599,
      durationLabel: '1 分钟',
      scenesCount: '专属场景设计',
      shotsSpec: '专属场景与动作设计（2–3 幕定制场景 · 12–15 组电影镜头 · 双人出镜）',
      audioSpec: '精选电影感配乐（浪漫/胶片/国风等风格自选）＋ 定制字幕排版（不含旁白配音）',
      giftPhotos: 25,
      giftPhotosLabel: '赠 25 张精修写真',
      giftPhotosSpec: '免费赠送 25 张精修 AI 婚礼写真（双人五官骨相一致性精修，高清无水印全送）',
      formatSpec: '婚礼大屏横版 16:9 ＋ 竖屏请柬 9:16（4K 超清 MP4 双版本交付）',
      revisionLabel: '1 次免费修改',
      revisionSpec: '成片包含 1 次免费修改；超出免费修改次数按 ¥200/次（同剧本镜头微调）明码计费',
      delivery: '5 个工作日交付',
      scheduleSpec: '策划确认后 5 个工作日精工交付；节假日及春秋结婚旺季建议提前 10 天锁档',
      allInclusiveNote: '¥1,599 一价全包（已含赠送 25 张精修 AI 婚礼写真），无任何隐形或二次消费',
      highlights: ['专属场景与动作设计 · 双人出镜', '字幕 ＋ 配乐 · 1 次免费修改', '赠送 25 张精修 AI 婚礼写真'],
    },
    {
      id: 'cus-2m',
      type: 'custom',
      typeLabel: '定制款 · 按分钟策划',
      name: '2 分钟定制故事片',
      shortName: '2 分钟定制故事片',
      badge: '主推方案',
      recommended: true,
      price: 2999,
      durationLabel: '2 分钟',
      scenesCount: '多场景叙事',
      shotsSpec: '多场景电影化叙事（4–5 幕跨场景与动作设计 · 20–26 组镜头 · 双人出镜）',
      audioSpec: '包含专属情感旁白配音 ＋ 电影级叙事配乐（多风格可选）＋ 故事字幕',
      giftPhotos: 35,
      giftPhotosLabel: '赠 35 张精修写真',
      giftPhotosSpec: '免费赠送 35 张精修 AI 婚礼写真（多套高定场景造型精修，高清无水印全送）',
      formatSpec: '婚礼主屏横版 16:9 4K 母带 ＋ 竖屏 9:16 分享版（4K HDR MP4）',
      revisionLabel: '1 次免费修改',
      revisionSpec: '成片包含 1 次免费修改；超出免费修改次数按 ¥300/次 明码计费，流程透明零扯皮',
      delivery: '5–7 个工作日交付',
      scheduleSpec: '脚本定稿后 5–7 个工作日交付；主推档期紧俏，春秋婚期旺季建议提前 15 天锁档',
      allInclusiveNote: '¥2,999 一价全包（已含赠送 35 张精修 AI 婚礼写真），无任何隐形或二次消费',
      highlights: ['多场景连贯叙事 · 专属旁白配音', '含 1 次免费修改 · 大屏主推', '赠送 35 张精修 AI 婚礼写真'],
    },
    {
      id: 'cus-3m',
      type: 'custom',
      typeLabel: '定制款 · 按分钟策划',
      name: '3 分钟爱情电影',
      shortName: '3 分钟爱情电影',
      badge: '殿堂电影',
      price: 4599,
      durationLabel: '3 分钟',
      scenesCount: '专属剧本 · 多段剧情线',
      shotsSpec: '1对1专属剧本策划 · 多段剧情线（6+ 幕草原/雪山/海边/古风等宏大场景 · 30–38 组导演分镜 · 双人出镜）',
      audioSpec: '包含全篇情感旁白配音 ＋ 专属定制主题配乐（交响/史诗/电影原声级混音）',
      giftPhotos: 50,
      giftPhotosLabel: '赠 50 张精修写真',
      giftPhotosSpec: '免费赠送 50 张精修 AI 婚礼写真（全剧照与婚纱大片级深度精修，高清无水印全送）',
      formatSpec: '婚礼巨幕横版 16:9 4K 60fps 母带 ＋ 竖屏 9:16 精剪套装（高清 MP4）',
      revisionLabel: '1 次免费修改',
      revisionSpec: '剧本先审后拍，成片包含 1 次免费修改；超出免费修改次数按 ¥400/次 明码计费',
      delivery: '7–10 个工作日交付',
      scheduleSpec: '导演团队全流程打造 7–10 个工作日交付；节假日及春秋旺季享专属排期保障',
      allInclusiveNote: '¥4,599 一价全包（已含赠送 50 张精修 AI 婚礼写真），无任何隐形或二次消费',
      highlights: ['专属剧本 · 多段剧情线策划', '旁白 ＋ 定制配乐 · 1 次免费修改', '赠送 50 张精修 AI 婚礼写真'],
    },
  ],
}

export const ALL_FILM_PLANS = [...FILM_PLANS.template, ...FILM_PLANS.custom]

// 原有 6 大诗意视频作品风格：每支作品均可选择「模板款」或「定制款」任意套餐制作
export const FILM_WORKS = [
  {
    id: 'teaser',
    tier: '轻享浪漫 · TEASER',
    badge: '请柬人气',
    title: '微光请柬',
    subtitle: '婚礼预告短片',
    sampleDuration: '00:13',
    video: '/videos/wedding-film-03.mp4',
    poster: '/videos/posters/wedding-film-03.jpg',
    scene: '电子请柬 · 朋友圈官宣 · 迎宾循环',
    curationQuote: '“一束微光掠过请柬边缘，凝练的光影呼吸，足以让所有宾客记住你们眼里的星辰。”',
    description:
      '温润微光与特写镜头交织，适合电子婚礼请柬、朋友圈官宣与迎宾开场；既可按成熟模板极速出片，也可按分钟为您专属策划定制。',
    // 赠品作品：随任意婚礼电影套餐赠送，不单独售卖
    isGift: true,
    giftNote: '随任意婚礼电影套餐赠送 · 不单独售卖',
  },
  {
    id: 'overture',
    tier: '浪漫氛围 · OVERTURE',
    badge: '花海光影',
    title: '花影序曲',
    subtitle: '轻叙事浪漫短片',
    sampleDuration: '00:36',
    video: '/videos/wedding-film-05.mp4',
    poster: '/videos/posters/wedding-film-05.jpg',
    scene: '婚宴迎宾大屏 · 社交媒体高光 · 双人纪念',
    curationQuote: '“花影在慢门里层层舒展，把迎宾时刻谱写成一首温柔的胶片序曲。”',
    description:
      '兼顾柔和胶片色调与自然花海转场，适合婚宴迎宾循环播放与双人浪漫纪念；支持套用模板高性价比出片，或升级定制专属故事线。',
    // 固定价作品：不再区分模板款/定制款档位，直接以 ¥699 一价全包加入甄选车
    fixedPrice: 699,
  },
  {
    id: 'signature',
    tier: '典藏主推 · SIGNATURE',
    badge: '最受欢迎',
    featured: true,
    title: '誓言纪事',
    subtitle: '主题婚礼短片',
    sampleDuration: '00:48',
    video: '/videos/wedding-film-02.mp4',
    poster: '/videos/posters/wedding-film-02.jpg',
    scene: '婚礼主屏暖场 · 仪式开场 · 永久珍藏',
    curationQuote: '“多幕场景如记忆叠印，在誓言落下的那一瞬，成就全场静默凝望的主礼高光。”',
    description:
      '富有仪式感的叙事节奏与情感张力，适合婚礼现场主屏暖场与仪式开场；可自由选择套模板极速出片，或按分钟量身定制专属剧情。',
    // 固定价作品：¥1999 一价全包，直接加入甄选车
    fixedPrice: 1999,
    // 梯度赠品：赠 2 套婚纱写真
    giftPhotoSets: 2,
  },
  {
    id: 'odyssey',
    tier: '奇境大片 · ODYSSEY',
    badge: '视效升级',
    title: '星海漫游',
    subtitle: '梦幻视效婚礼片',
    sampleDuration: '00:53',
    video: '/videos/wedding-film-04.mp4',
    poster: '/videos/posters/wedding-film-04.jpg',
    scene: '暗场灯光秀衔接 · 酒店巨幕开场 · 奇幻旅拍',
    curationQuote: '“跨越现实疆界的光粒与星海，让你们的爱情像一部奇幻银幕史诗。”',
    description:
      '主打跨时空梦幻转场与高级光影粒子视效，轻松呈现草原、星空、雪山等超现实视觉震撼；支持模板直出或 1–3 分钟深度定制。',
    // 固定价作品：¥2999 一价全包，直接加入甄选车
    fixedPrice: 2999,
    // 梯度赠品：赠 3 套婚纱写真
    giftPhotoSets: 3,
  },
  {
    id: 'couture',
    tier: '旗舰高定 · COUTURE',
    badge: '导演质感',
    title: '永恒序章',
    subtitle: '高定婚礼微电影',
    sampleDuration: '01:38',
    video: '/videos/wedding-film-01.mp4',
    poster: '/videos/posters/wedding-film-01.jpg',
    scene: '主礼核心微电影 · 山海旷野大屏展映',
    curationQuote: '“导演级分镜与山海光影交织，镌刻一部可传阅一生的爱情微电影。”',
    description:
      '宽银幕电影构图与宏大山海视觉层次，打造影院级视听质感；既可选用同款场景模板高效成片，也可结合恋爱故事定制专属微电影。',
    // 固定价作品：¥3999 一价全包，直接加入甄选车
    fixedPrice: 3999,
    // 梯度赠品：赠 6 套婚纱写真 ＋ 电子请柬（微光请柬）
    giftPhotoSets: 6,
    giftEInvite: true,
  },
  {
    id: 'grand',
    tier: '殿堂典藏 · GRAND EPIC',
    badge: '至臻旗舰',
    title: '传世史诗',
    subtitle: '殿堂级长篇婚礼电影',
    sampleDuration: '02:35',
    video: '/videos/wedding-film-06.mp4',
    poster: '/videos/posters/wedding-film-06.jpg',
    scene: '殿堂主礼长篇巨制 · 古风/殿堂跨时空叙事',
    curationQuote: '“恢弘光影调度与东方电影美学共鸣，还原相识到步入殿堂的每一个动人篇章。”',
    description:
      '兼具东方古风底蕴与殿堂级光影调度，成就婚礼现场震撼的主屏高光；同样支持按模板快速出片或按分钟定制专属多线剧本。',
    // 固定价作品：¥4999 一价全包，直接加入甄选车
    fixedPrice: 4999,
    // 梯度赠品：赠 8 套婚纱写真 ＋ 电子请柬（微光请柬）
    giftPhotoSets: 8,
    giftEInvite: true,
  },
]

// 根据固定价作品的梯度赠品字段，生成统一的赠品文案
// 例：¥4999 → "赠 8 套婚纱写真 ＋ 电子请柬"，¥1999 → "赠 2 套婚纱写真"
export function getFilmGiftLabel(work) {
  if (!work || !work.fixedPrice) return ''
  const parts = []
  if (work.giftPhotoSets) parts.push(`赠 ${work.giftPhotoSets} 套婚纱写真`)
  if (work.giftEInvite) parts.push('赠电子请柬')
  return parts.join(' ＋ ')
}

// 固定价作品的赠品说明：没有赠送写真套数时明确标注「不含 AI 写真」，
// 不再用「赠精修 AI 婚礼写真」兜底（例如 ¥699 花影序曲）。
export function getFilmGiftSummary(work) {
  if (!work || !work.fixedPrice) return ''
  return getFilmGiftLabel(work) || '不含 AI 写真'
}

// 根据购物车电影项反查视频预览封面（兼容未写入 image 字段的历史购物车数据）
export function getFilmPosterByCartItem(item) {
  if (!item) return ''
  if (item.image) return item.image
  if (item.kind !== 'film' || typeof item.key !== 'string') return ''
  const id = item.key.match(/^film:([^:]+)/)?.[1]
  if (!id) return ''
  return FILM_WORKS.find((work) => work.id === id)?.poster || ''
}
