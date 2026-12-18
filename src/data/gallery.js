// 作品集：完全基于 zp 29 张实拍级原片的真实视觉气质，提炼出 6 大原创摄影美学主题与 13 组作品（8 组同主题合集 + 5 幅独立视觉单品）
import {
  PHOTOS_PER_ITEM,
  PHOTOS_PER_SET,
  RETOUCH_PER_ITEM,
  RETOUCH_PER_SET,
  SETS_PER_ITEM,
} from './packages.js'

const rawCategories = [
  { id: 'couture', label: '高定主纱', en: 'Couture Salon' },
  { id: 'oil', label: '古典油画', en: 'Oil Masterpiece' },
  { id: 'arch', label: '建筑光影', en: 'Chiaroscuro' },
  { id: 'korean', label: '韩式情绪', en: 'Korean Editorial' },
  { id: 'garden', label: '森野花漾', en: 'Lawn & Pastel' },
  { id: 'oriental', label: '新中式喜嫁', en: 'Neo-Oriental' },
]

export const gallerySets = [
  {
    id: 'playful-ivory',
    title: '俏皮白纱',
    en: 'Playful Ivory',
    category: 'couture',
    images: [1, 2, 3],
    desc: '极简冷灰纯色影棚内，缎带层叠公主白纱搭配珍珠颈链与白色蝴蝶兰捧花，定格指脸、过顶比心与倚肩的轻盈笑意。',
  },
  {
    id: 'confetti-champagne',
    title: '礼花香槟',
    en: 'Champagne Confetti',
    category: 'couture',
    images: [4, 5, 6, 7],
    desc: '暖米杏柔光与漫天飘落的庆典礼花交织，立体蝴蝶结褶皱香槟缎面主纱在起舞、欢呼与环抱间舒展出云朵般的仪式感。',
  },
  {
    id: 'tulip-vows',
    title: '郁金香誓约',
    en: 'Tulip Vows',
    category: 'oil',
    images: [8, 9, 10, 11, 12],
    desc: '琥珀暖棕油画光感烘托重工刺绣抹胸主纱与缎面长手套，粉色郁金香捧花与钻戒特写串联起五幕温柔而俏皮的誓言瞬间。',
  },
  {
    id: 'satin-painting',
    title: '山水缎光',
    en: 'Satin Masterpiece',
    category: 'oil',
    images: [13, 14, 15],
    desc: '伦勃朗式暗棕山水肌理油画幕布前，建筑感荷叶折边蕾丝主纱与刺绣长头纱静静垂落，兼具美术馆肖像质感与掌心红双喜的灵动温情。',
  },
  {
    id: 'cathedral-window',
    title: '古堡窗影',
    en: 'Cathedral Window',
    category: 'arch',
    images: [16, 17],
    desc: '欧式古典拱窗的逆光亲吻剪影与威尼斯斑驳灰墙的侧光凝视相呼应，用建筑线条与自然天光雕刻隽永的电影画面。',
  },
  {
    id: 'nocturne-veil',
    title: '暗夜头纱',
    en: 'Nocturne Veil',
    category: 'arch',
    images: [18],
    desc: '克制的纯黑暗调追光精准勾勒银钻翻领礼服与刺绣长头纱的立体轮廓，在静谧明暗对比间定格屏息凝神的亲密一瞬。',
  },
  {
    id: 'seoul-love-note',
    title: '黑底情书',
    en: 'Seoul Love Note',
    category: 'korean',
    images: [19, 20, 21],
    desc: '纯黑暗调背景配手写韩文情书涂鸦，极简抹胸缎面 A 字白纱与雏菊刺绣头纱在高扬飘纱与搭肩搞怪间尽显韩系纪实松弛感。',
  },
  {
    id: 'white-conservatory',
    title: '白昼花房',
    en: 'White Conservatory',
    category: 'korean',
    images: [22, 23],
    desc: '纯白护墙板落地纱帘花房与飘落白玫瑰花瓣相映，收录冰蓝星光层叠纱与一字肩蕾丝鱼尾白纱两套清透韩式高定造型。',
  },
  {
    id: 'blush-rose',
    title: '森系玫瑰纱',
    en: 'Forest Blush Rose',
    category: 'garden',
    images: [24, 25],
    desc: '森系绿茵草坪之上，缀满立体玫瑰花朵的绯粉层叠纱裙与粉色头纱在自然光里绽放，记录转身初见与脸颊比心的心动时刻。',
  },
  {
    id: 'pastel-balloon',
    title: '晴空花气球',
    en: 'Pastel Balloon',
    category: 'garden',
    images: [26],
    desc: '开阔翠绿草甸上，蜜桃粉云朵欧根纱蓬裙手挽淡紫气球束，与象牙白礼服在奔跑跃动间定格自由明快的假日浪漫。',
  },
  {
    id: 'moon-gate',
    title: '圆窗凤喜',
    en: 'Moon Gate',
    category: 'oriental',
    images: [27],
    desc: '古典雕花木圆窗框住东方仪典之美，朱红金凤刺绣修身旗袍与黑金胸针立领中山装端庄相映，静谧而隽永。',
  },
  {
    id: 'crimson-courtyard',
    title: '古院红纱',
    en: 'Crimson Courtyard',
    category: 'oriental',
    images: [28],
    desc: '暮色宫灯古院石阶前，绯红头纱与黑红渐变层叠纱裙打破传统束缚，与酒红西装在牵手俯身相视间流淌浓郁东方电影感。',
  },
  {
    id: 'brocade-chic',
    title: '国潮锦绣',
    en: 'Brocade Chic',
    category: 'oriental',
    images: [29],
    desc: '朱红花格门廊下，金绣盘扣唐装马面裙与重工织锦灯笼袖礼服搭配复古墨镜，以摩登新中式姿态演绎率性喜气。',
  },
]

// 动态汇总各主题套系组数与照片总帧数
export const galleryCategories = [
  {
    id: 'all',
    label: '全部作品',
    en: 'All Works',
    setCount: gallerySets.length,
    count: gallerySets.reduce((sum, set) => sum + set.images.length, 0),
  },
  ...rawCategories.map((cat) => {
    const matched = gallerySets.filter((set) => set.category === cat.id)
    return {
      ...cat,
      setCount: matched.length,
      count: matched.reduce((sum, set) => sum + set.images.length, 0),
    }
  }),
]

export const galleryCategoryLabel = (id) =>
  galleryCategories.find((category) => category.id === id)?.label ?? ''

export const galleryImage = (id) =>
  `/images/gallery/gallery-${String(id).padStart(2, '0')}.webp`

export const galleryLongshot = (setId) => {
  const index = gallerySets.findIndex((set) => set.id === setId)
  return `/images/gallery-sets/set-${String(index + 1).padStart(2, '0')}.jpg`
}

export const galleryWorks = gallerySets.flatMap((set) =>
  set.images.map((id) => ({
    id,
    setId: set.id,
    category: set.category,
    title: set.title,
    en: set.en,
  })),
)

export const packageInfo = {
  price: 299,
  unit: '5 套',
  poses: SETS_PER_ITEM,
  sets: SETS_PER_ITEM,
  photos: PHOTOS_PER_ITEM,
  retouch: RETOUCH_PER_ITEM,
  label: '¥299 / 5 件',
  shortLabel: `¥299 / 5 件（每件 ${PHOTOS_PER_ITEM} 张照片 · ${RETOUCH_PER_ITEM} 张精修）· 6-10 件 ¥598 · 每满 5 件加 ¥299`,
}

const categoryCopy = {
  couture: '高定影棚主纱与庆典礼花交织，把纯粹的仪式感与甜美笑意留在画面里。',
  oil: '美术馆级暖棕油画肌理与柔和琥珀光感，让婚纱肖像拥有传世画作的温润层次。',
  arch: '欧式拱窗剪影与戏剧性明暗追光，以建筑空间感镌刻深邃的电影情绪。',
  korean: '手写情书与清透落地窗花房相映，定格韩式纪实影像独有的自然松弛与悸动。',
  garden: '草坪绿茵、立体花朵彩纱与晴空气球在微风里舒展，明快而自由。',
  oriental: '从雕花圆窗、宫灯古院到摩登国潮墨镜，演绎兼具底蕴与锋芒的新中式喜嫁美学。',
}

export const gallerySetIntro = (set) => {
  const lead = set.desc || categoryCopy[set.category] || '一组连续光影里的 AI 婚纱影像。'
  const collectionLabel =
    set.images.length > 1 ? `本合集共收录 ${set.images.length} 帧同主题连贯样片` : '本作品为独立高定主题单幅样片'
  return `${lead}${collectionLabel}，归属「${galleryCategoryLabel(set.category)}」主题系列。${packageInfo.shortLabel}（每套 ${PHOTOS_PER_SET} 张照片并全送底片、${RETOUCH_PER_SET} 张精修；一件含 ${packageInfo.sets} 套共 ${packageInfo.photos} 张照片 / ${packageInfo.retouch} 张精修）。`
}

export const galleryDetailPhotos = (set) => {
  const own = set.images.slice(1)
  const others = galleryWorks
    .filter((work) => work.setId !== set.id)
    .filter((_, index) => index % 4 === 0)
    .slice(0, 4)
    .map((work) => work.id)
  return [...own, ...others].slice(0, 4)
}

export const galleryOfferPhotos = [8, 1, 19, 24]
