export const categories = [
  { id: 'all', label: '全部款式', en: 'ALL', count: 27 },
  { id: 'xiuhe', label: '秀禾 · 中式', en: 'XIUHE', count: 6 },
  { id: 'mermaid', label: '鱼尾 · 修身', en: 'MERMAID', count: 3 },
  { id: 'ballgown', label: '公主蓬裙', en: 'BALL GOWN', count: 5 },
  { id: 'satin', label: '缎面 · 极简', en: 'SATIN', count: 8 },
  { id: 'color', label: '彩纱 · 梦幻', en: 'COLOR', count: 5 },
]

export const dresses = [
  { id: 1, name: '缎面花影', en: 'Satin Bloom', category: 'satin' },
  { id: 2, name: '珠光宫廷', en: 'Pearl Court', category: 'satin' },
  { id: 3, name: '玫瑰云裳', en: 'Rose Cloud', category: 'ballgown' },
  { id: 4, name: '花瓣序曲', en: 'Petal Prelude', category: 'satin' },
  { id: 5, name: '宽檐之约', en: 'Brim Vow', category: 'satin' },
  { id: 6, name: '流线轻纱', en: 'Line Veil', category: 'mermaid' },
  { id: 7, name: '刺绣之心', en: 'Embroidered Heart', category: 'satin' },
  { id: 8, name: '花枝层纱', en: 'Layered Lace', category: 'ballgown' },
  { id: 9, name: '羽瓣星河', en: 'Feather Galaxy', category: 'ballgown' },
  { id: 10, name: '花间一字肩', en: 'Off-shoulder Bloom', category: 'satin' },
  { id: 11, name: '珍珠鱼尾', en: 'Pearl Mermaid', category: 'mermaid' },
  { id: 12, name: '粉黛紫萝', en: 'Pink Lilac', category: 'color' },
  { id: 13, name: '凤冠霞帔', en: 'Phoenix Crown', category: 'xiuhe' },
  { id: 14, name: '金绣红妆', en: 'Gold Embroidery', category: 'xiuhe' },
  { id: 15, name: '青屿花宴', en: 'Green Garden', category: 'color' },
  { id: 16, name: '大袖金凤', en: 'Golden Sleeve', category: 'xiuhe' },
  { id: 17, name: '凤羽旗袍', en: 'Phoenix Qipao', category: 'xiuhe' },
  { id: 18, name: '金玉鱼尾', en: 'Gilded Mermaid', category: 'xiuhe' },
  { id: 19, name: '郁金香之梦', en: 'Tulip Dream', category: 'color' },
  { id: 20, name: '冰蓝层浪', en: 'Ice Blue Waves', category: 'color' },
  { id: 21, name: '金缕灯笼袖', en: 'Gold Lantern', category: 'xiuhe' },
  { id: 22, name: '绯红夜纱', en: 'Crimson Night', category: 'color' },
  { id: 23, name: '蝴蝶结缎曲', en: 'Bow Satin', category: 'satin' },
  { id: 24, name: '立体花雕', en: 'Sculpted Flowers', category: 'ballgown' },
  { id: 25, name: '素缎鱼尾', en: 'Pure Satin Mermaid', category: 'mermaid' },
  { id: 26, name: '花瓣深 V', en: 'Petal Neckline', category: 'ballgown' },
  { id: 27, name: '云帽玫瑰', en: 'Cloud Hat Rose', category: 'satin' },
]

export const dressImage = (id) =>
  `/images/dresses/dress-${String(id).padStart(2, '0')}.webp`
