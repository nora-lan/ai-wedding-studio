import { categories, dresses, dressImage } from './dresses.js'
import { groomCategories, grooms, groomImage } from './grooms.js'

export const catalogs = {
  women: {
    key: 'women',
    label: '女士婚纱',
    en: 'BRIDE',
    eyebrow: 'THE ATELIER · 婚纱款式图鉴',
    title: 'Find your ',
    titleEm: 'silhouette.',
    lines: ['从秀禾的东方仪典，到鱼尾的利落曲线。', '挑选心仪的廓形，让 AI 为你生成专属的婚纱影像与婚礼电影。'],
    categories,
    items: dresses,
    image: dressImage,
    accent: 'warm',
  },
  men: {
    key: 'men',
    label: '男士礼服',
    en: 'GROOM',
    eyebrow: 'THE ATELIER · 男士礼服图鉴',
    title: 'Dress for the ',
    titleEm: 'moment.',
    lines: ['从经典的黑色塔士多，到金绣盘扣的中式仪典。', '挑选属于他的廓形，与她的婚纱相映成双。'],
    categories: groomCategories,
    items: grooms,
    image: groomImage,
    accent: 'cool',
  },
}

export const catalogKeys = ['women', 'men']
