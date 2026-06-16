// HarvestHub Design System — Premium Theme
export const COLORS = {
  forest:      '#071C0F',
  forestMid:   '#0A2E1A',
  forestLight: '#0F3D22',
  leaf:        '#1B7A3E',
  mint:        '#4CAF7D',
  gold:        '#F5C542',
  goldLight:   '#FFD97D',
  goldDark:    '#D4A017',
  white:       '#FFFFFF',
  offWhite:    '#F8FAF8',
  cream:       '#FFFDF5',
  mist:        '#EAF5EE',
  card:        '#FFFFFF',
  textPrimary: '#071C0F',
  textSecondary:'#3D6B4F',
  textMuted:   '#8BAA95',
  textLight:   '#CFE8CF',
  textWhite:   '#FFFFFF',
  success:     '#27AE60',
  warning:     '#F39C12',
  error:       '#E74C3C',
  info:        '#3498DB',
  glass:       'rgba(255,255,255,0.07)',
  glassBorder: 'rgba(255,255,255,0.13)',
};

export const RADIUS = { sm: 8, md: 14, lg: 20, xl: 28, xxl: 36, full: 999 };

export const SHADOW = {
  sm:   { shadowColor:'#000', shadowOffset:{width:0,height:2}, shadowOpacity:0.07, shadowRadius:4,  elevation:2 },
  md:   { shadowColor:'#000', shadowOffset:{width:0,height:4}, shadowOpacity:0.11, shadowRadius:8,  elevation:5 },
  lg:   { shadowColor:'#000', shadowOffset:{width:0,height:8}, shadowOpacity:0.16, shadowRadius:16, elevation:10 },
  gold: { shadowColor:'#F5C542', shadowOffset:{width:0,height:4}, shadowOpacity:0.4, shadowRadius:12, elevation:8 },
  green:{ shadowColor:'#0A2E1A', shadowOffset:{width:0,height:4}, shadowOpacity:0.25, shadowRadius:10, elevation:6 },
};

export const formatPrice = (price: string | number) => {
  const num = typeof price === 'string' ? parseFloat(price) : price;
  return `NLE ${num.toLocaleString('en-SL')}`;
};
