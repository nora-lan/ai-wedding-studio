import { galleryImage, galleryWorks } from './gallery.js'

// 「动作」素材：收录作品集全部 29 张样片，每张都作为一个可选动作
const ACTION_LABELS = {
  1: '指脸俏皮',
  2: '过顶比心',
  3: '倚肩甜笑',
  4: '起舞飞扬',
  5: '漫天礼花',
  6: '浪漫环抱',
  7: '欢呼雀跃',
  8: '郁金香之约',
  9: '捧花凝视',
  10: '钻戒特写',
  11: '温柔誓言',
  12: '俏皮回眸',
  13: '美术馆肖像',
  14: '长纱垂落',
  15: '掌心双喜',
  16: '逆光亲吻',
  17: '侧光凝视',
  18: '屏息亲密',
  19: '高扬飘纱',
  20: '情书依偎',
  21: '搭肩搞怪',
  22: '星光纱影',
  23: '鱼尾回眸',
  24: '转身初见',
  25: '脸颊比心',
  26: '奔跑跃动',
  27: '圆窗端仪',
  28: '牵手俯身',
  29: '国潮墨镜',
}

export const ACTION_SHOTS = galleryWorks.map((work) => ({
  id: work.id,
  label: ACTION_LABELS[work.id] || work.title,
  set: work.title,
  src: galleryImage(work.id),
}))

// 「背景」素材：9 张婚礼现场布景实拍
export const BACKDROP_SHOTS = [
  { file: 'bg-01', label: '草坪花艺拱门', en: 'Garden Arch' },
  { file: 'bg-02', label: '林间花瓣盛景', en: 'Petal Bloom' },
  { file: 'bg-03', label: '云翼花艺装置', en: 'Wing Flora' },
  { file: 'bg-04', label: '暖橙花艺背板', en: 'Amber Board' },
  { file: 'bg-05', label: '粉页蝴蝶书境', en: 'Blush Book' },
  { file: 'bg-06', label: '云朵气球拱门', en: 'Cloud Arch' },
  { file: 'bg-07', label: '弧形幻彩背板', en: 'Arc Backdrop' },
  { file: 'bg-08', label: '薰衣草晚霞', en: 'Lavender Dusk' },
  { file: 'bg-09', label: '蔷薇花房', en: 'Rose Conservatory' },
].map((shot) => ({ ...shot, src: `/images/journal/${shot.file}.png` }))

// 打包价 ¥299 默认含 5 套搭配：每套预填不同的动作与背景，用户可自行改选
export const COMBO_SLOTS = 5

export function createDefaultCombos() {
  return Array.from({ length: COMBO_SLOTS }, (_, index) => ({
    action: ACTION_SHOTS[index % ACTION_SHOTS.length]?.label || '',
    backdrop: BACKDROP_SHOTS[index % BACKDROP_SHOTS.length]?.label || '',
  }))
}
