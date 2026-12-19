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

// 「背景」素材：婚礼现场布景实拍
// bg-01~09 为原始 PNG；bg-10~29 为新增场景，转存 webp 控制体积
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
  { file: 'bg-10', label: '白石花艺宫墙', en: 'Marble Bloom Wall', ext: 'webp' },
  { file: 'bg-11', label: '草坪圣洁仪式', en: 'Garden Ceremony', ext: 'webp' },
  { file: 'bg-12', label: '纯白花艺圆环', en: 'White Floral Ring', ext: 'webp' },
  { file: 'bg-13', label: '教堂花艺圣殿', en: 'Cathedral Arch', ext: 'webp' },
  { file: 'bg-14', label: '山野夕照花境', en: 'Sunset Meadow', ext: 'webp' },
  { file: 'bg-15', label: '雪山秋色花台', en: 'Alpine Autumn', ext: 'webp' },
  { file: 'bg-16', label: '垂绿花艺长廊', en: 'Hanging Green Aisle', ext: 'webp' },
  { file: 'bg-17', label: '红绸蛋糕布景', en: 'Red Drape Cake', ext: 'webp' },
  { file: 'bg-18', label: '森系白纱花门', en: 'Forest Veil Gate', ext: 'webp' },
  { file: 'bg-19', label: '中式花窗茶席', en: 'Lattice Tea Room', ext: 'webp' },
  { file: 'bg-20', label: '湖畔拱窗山景', en: 'Lakeside Arch View', ext: 'webp' },
  { file: 'bg-21', label: '中式红毯喜宴', en: 'Red Carpet Courtyard', ext: 'webp' },
  { file: 'bg-22', label: '青竹屏风雅境', en: 'Bamboo Screen', ext: 'webp' },
  { file: 'bg-23', label: '石桥红绸花阶', en: 'Stone Bridge Red Drape', ext: 'webp' },
  { file: 'bg-24', label: '湖畔白教堂', en: 'Lakeside Chapel', ext: 'webp' },
  { file: 'bg-25', label: '石拱花艺长廊', en: 'Stone Arch Flowers', ext: 'webp' },
  { file: 'bg-26', label: '红色软包花墙', en: 'Red Tufted Wall', ext: 'webp' },
  { file: 'bg-27', label: '白花长廊', en: 'White Rose Corridor', ext: 'webp' },
  { file: 'bg-28', label: '繁花拱窗', en: 'Blooming Window', ext: 'webp' },
  { file: 'bg-29', label: '中式灯笼留白', en: 'Lantern Minimalism', ext: 'webp' },
].map((shot) => ({ ...shot, src: `/images/journal/${shot.file}.${shot.ext || 'png'}` }))

// 打包价 ¥299 默认含 5 套搭配：每套预填不同的动作与背景，用户可自行改选
export const COMBO_SLOTS = 5

export function createDefaultCombos() {
  return Array.from({ length: COMBO_SLOTS }, (_, index) => ({
    action: ACTION_SHOTS[index % ACTION_SHOTS.length]?.label || '',
    backdrop: BACKDROP_SHOTS[index % BACKDROP_SHOTS.length]?.label || '',
  }))
}
