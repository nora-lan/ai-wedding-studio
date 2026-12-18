// ORILUX 曜境光影 · AI 婚纱照套餐方案（仅针对婚纱写真与礼服板块；AI 婚礼视频按作品固定价，见 filmPricing.js 的 FILM_WORKS.fixedPrice）
import { FILM_WORKS } from './filmPricing.js'
// 数量口径：1 件 = 5 套造型；1 套 = 10 张照片（底片全送）+ 3 张精修；即 1 件 = 50 张照片 + 15 张精修。
export const SETS_PER_ITEM = 5
export const PHOTOS_PER_SET = 10
export const RETOUCH_PER_SET = 3
export const PHOTOS_PER_ITEM = SETS_PER_ITEM * PHOTOS_PER_SET
export const RETOUCH_PER_ITEM = SETS_PER_ITEM * RETOUCH_PER_SET

export const packages = [
  {
    id: 'single',
    name: '入门甄选',
    en: 'Starter Set',
    price: 299,
    tag: '入门首选',
    sets: 5,
    poses: 5,
    retouch: 15,
    delivery: '3 天交付',
    includes: ['5 套 AI 婚纱造型', '50 张照片 · 15 张精修', '每套可选不同动作与背景', '全部底片交付', '1-5 件 ¥299 · 6-10 件 ¥598'],
  },
  {
    id: 'duo',
    name: '双份甄选',
    en: 'Double Set',
    price: 598,
    tag: '人气推荐',
    sets: 10,
    poses: 10,
    retouch: 30,
    delivery: '3 天交付',
    includes: ['10 套 AI 婚纱造型（2 件）', '100 张照片 · 30 张精修', '每套可选不同动作与背景', '全部底片交付', '一价全包，无二次消费'],
  },
  {
    id: 'studio',
    name: '全屋套系',
    en: 'Studio Set',
    price: 899,
    tag: '热门套系',
    sets: 4,
    poses: 20,
    retouch: 30,
    delivery: '5 天交付',
    includes: ['4 套 AI 婚纱造型', '20 个动作 · 30 张精修', '全部底片交付', '40s AI 婚礼电影', '电子请柬 1 份', '全风格任选，无二次消费'],
  },
]

export const marketInsight = {
  range: '¥990 – ¥8,999',
  average: '约 ¥2,000 – ¥3,000',
  notes: [
    '传统影楼多为 6–12 套服装、精修 35–90 张，需拍 1–2 天',
    '常见服装分区加价、外景车与化妆精华等二次消费',
    '相册 / 摆台 / 海报等实物占成本，交付周期长',
  ],
  ours: [
    '1-5 件 ¥299、6-10 件 ¥598（每满 5 件加 ¥299）· 每件 5 套造型 · 每套 10 张照片 / 3 张精修',
    'AI 生成不限场景与服装，全部底片一价全包',
    '婚纱照可直接延续成 AI 婚礼电影，3–7 天交付',
  ],
}

export const formatPrice = (n) => `¥${Number(n).toLocaleString('zh-CN')}`

export const findPackage = (id) => packages.find((item) => item.id === id) ?? null

export const stylePrice = 299

// 婚纱照计价：按每 5 件分档，每档 ¥299。
// 1-5 件 ¥299，6-10 件 ¥598，11-15 件 ¥897……即 Math.ceil(件数 / 5) × 299。
// 婚礼电影等非婚纱照项目仍按各自原价累加。
export const PHOTO_SET_BASE_PRICE = 299
export const PHOTO_SET_INCLUDED = 5
export const PHOTO_SET_TIER_PRICE = 299
// 赠品写真折算单价：按入门单件 ¥299 ÷ 5 套 = ¥59.8/套
export const GIFT_SET_UNIT_PRICE = PHOTO_SET_TIER_PRICE / SETS_PER_ITEM

// 婚纱照打包价：每满 5 件为一档，每档 ¥299
export function getPhotoSetPrice(qty) {
  if (!qty || qty <= 0) return 0
  return Math.ceil(qty / PHOTO_SET_INCLUDED) * PHOTO_SET_TIER_PRICE
}

// 统一价格文案
export const PHOTO_PRICE_BRIEF = '¥299 / 5 件 · 6-10 件 ¥598 · 每满 5 件加 ¥299'
export const PHOTO_PRICE_FULL =
  '1-5 件 ¥299 · 6-10 件 ¥598（每满 5 件加 ¥299）· 每件 5 套造型 · 每套 10 张照片（共 50 张）/ 3 张精修（共 15 张）· 每套可选不同动作与背景'

// 婚礼电影统一价格文案（按作品固定价、一价全包；微光请柬随套餐赠送）
export const FILM_PRICE_BRIEF = '婚礼电影 ¥699 起（按作品固定价 · 一价全包）· 微光请柬随套餐赠送'

// 婚礼电影赠品套数：优先读加购时写入的 giftPhotoSets；兼容旧购物车从 key 反查
function getFilmGiftSets(item) {
  if (!item || item.kind !== 'film') return 0
  if (Number.isFinite(item.giftPhotoSets)) return Math.max(0, Math.floor(item.giftPhotoSets))
  const id = typeof item.key === 'string' ? item.key.match(/^film:([^:]+):/)?.[1] : null
  const work = id ? FILM_WORKS.find((entry) => entry.id === id) : null
  return Number(work?.giftPhotoSets) || 0
}

export function calculateCartPricing(items = []) {
  const count = items.reduce((sum, item) => sum + (item.qty || 1), 0)
  // 打包计价只针对单件婚纱套系/礼服（set / style）；套餐档位(package)与婚礼电影(film)按原价累加
  const isBundleItem = (item) => item.kind === 'set' || item.kind === 'style'
  const otherTotal = items.reduce(
    (sum, item) => (isBundleItem(item) ? sum : sum + item.price * (item.qty || 1)),
    0,
  )
  // 婚纱照按"件数"（qty）计套数，不再按单品 price 折算
  const photoSetQty = items.reduce(
    (sum, item) => (isBundleItem(item) ? sum + (item.qty || 1) : sum),
    0,
  )
  // 婚礼电影按档位赠送的套数，可直接抵扣婚纱照的计费套数
  const giftSetCount = items.reduce(
    (sum, item) => sum + getFilmGiftSets(item) * (item.qty || 1),
    0,
  )
  const purchasedSetCount = photoSetQty * SETS_PER_ITEM
  const billableSetCount = Math.max(0, purchasedSetCount - giftSetCount)
  const billablePhotoSetQty = billableSetCount / SETS_PER_ITEM
  // 婚纱照先按件数分档：1-5 件 ¥299，6-10 件 ¥598，11-15 件 ¥897……
  const photoPriceBeforeGift = getPhotoSetPrice(photoSetQty)
  // 电影赠品写真按 ¥59.8/套 直接折算金额抵扣（取整到元），最多抵完婚纱照打包价
  const giftDiscount = Math.min(
    photoPriceBeforeGift,
    Math.round(giftSetCount * GIFT_SET_UNIT_PRICE),
  )
  const photoTotal = Math.max(0, photoPriceBeforeGift - giftDiscount)
  const subtotal = otherTotal + photoTotal
  // 交付套数 = 单独购买的套数 + 电影赠送套数
  const setCount = purchasedSetCount + giftSetCount
  const photoCount = setCount * PHOTOS_PER_SET
  const retouchCount = setCount * RETOUCH_PER_SET
  // 已跨过的档数（用于展示「已含 X 档」），如 6-10 件为 1 档额外
  const extraSets = Math.max(0, Math.ceil(photoSetQty / PHOTO_SET_INCLUDED) - 1)
  const total = Math.max(0, subtotal)
  // 单品原价合计（仅婚纱照部分按单品 price 累加），用于展示打包立减（不含赠品抵扣）
  const originalPhotoTotal = items.reduce(
    (sum, item) => (isBundleItem(item) ? sum + (Number(item.price) || 0) * (item.qty || 1) : sum),
    0,
  )
  const bundleDiscount = Math.max(0, originalPhotoTotal - photoPriceBeforeGift)
  // 兼容字段
  const duoPairs = 0
  return {
    count,
    subtotal,
    photoSetQty,
    giftSetCount,
    billableSetCount,
    billablePhotoSetQty,
    setCount,
    photoCount,
    retouchCount,
    extraSets,
    photoSetPrice: photoTotal,
    photoPriceBeforeGift,
    giftDiscount,
    duoPairs,
    bundleDiscount,
    originalPhotoTotal,
    total,
  }
}
