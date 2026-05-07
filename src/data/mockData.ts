export interface Outfit {
  id: number;
  name: string;
  price: string;
  color: string;
  occasion: 'casual' | 'formal' | 'evening';
}

export interface Foundation {
  brand: string;
  shade: string;
  hex: string;
}

// Real foundation shade database spanning fair → deep, warm/cool/neutral
export const foundationsDB: Foundation[] = [
  // ── Fair ──
  { brand: 'Fenty Beauty', shade: '100', hex: '#F5E0D0' },
  { brand: 'Fenty Beauty', shade: '110', hex: '#EFD8C5' },
  { brand: 'Fenty Beauty', shade: '120', hex: '#E8D0B8' },
  { brand: 'MAC', shade: 'NC10', hex: '#F5DFCE' },
  { brand: 'MAC', shade: 'NW10', hex: '#F3D8CB' },
  { brand: 'NARS', shade: 'Oslo', hex: '#F6DDD2' },
  { brand: 'NARS', shade: 'Mont Blanc', hex: '#F0D8C8' },
  { brand: 'Estee Lauder', shade: '1N1 Ivory Nude', hex: '#EDD5C3' },
  { brand: 'Estee Lauder', shade: '1W1 Bone', hex: '#F2DBC5' },
  { brand: 'Estee Lauder', shade: '1C1 Cool Bone', hex: '#F0D6CB' },

  // ── Fair-Light ──
  { brand: 'Fenty Beauty', shade: '140', hex: '#E4C8AE' },
  { brand: 'Fenty Beauty', shade: '150', hex: '#DEC0A3' },
  { brand: 'Fenty Beauty', shade: '160', hex: '#DAB89A' },
  { brand: 'MAC', shade: 'NC15', hex: '#E8C9AE' },
  { brand: 'MAC', shade: 'NW15', hex: '#E2C2B0' },
  { brand: 'NARS', shade: 'Gobi', hex: '#E2C8A8' },
  { brand: 'NARS', shade: 'Deauville', hex: '#DFC4AA' },
  { brand: 'Estee Lauder', shade: '1N2 Ecru', hex: '#E2C8B0' },
  { brand: 'Estee Lauder', shade: '1W2 Sand', hex: '#E6CAAA' },

  // ── Light ──
  { brand: 'Fenty Beauty', shade: '170', hex: '#D4B08C' },
  { brand: 'Fenty Beauty', shade: '180', hex: '#CFA880' },
  { brand: 'Fenty Beauty', shade: '190', hex: '#C8A075' },
  { brand: 'MAC', shade: 'NC20', hex: '#D9B894' },
  { brand: 'MAC', shade: 'NW20', hex: '#D4B098' },
  { brand: 'NARS', shade: 'Fiji', hex: '#D0AB85' },
  { brand: 'NARS', shade: 'Punjab', hex: '#CDA580' },
  { brand: 'Estee Lauder', shade: '2N1 Desert Beige', hex: '#D2B08A' },
  { brand: 'Estee Lauder', shade: '2W1 Dawn', hex: '#D6B28C' },
  { brand: 'Estee Lauder', shade: '2C1 Pure Beige', hex: '#D0AC92' },

  // ── Light-Medium ──
  { brand: 'Fenty Beauty', shade: '200', hex: '#C0976A' },
  { brand: 'Fenty Beauty', shade: '210', hex: '#BB8F62' },
  { brand: 'MAC', shade: 'NC25', hex: '#C8A075' },
  { brand: 'MAC', shade: 'NW25', hex: '#C49A7A' },
  { brand: 'NARS', shade: 'Stromboli', hex: '#BD9368' },
  { brand: 'NARS', shade: 'Barcelona', hex: '#C09B72' },
  { brand: 'Estee Lauder', shade: '2W2 Rattan', hex: '#C8A578' },
  { brand: 'Estee Lauder', shade: '3N1 Ivory Beige', hex: '#C49B70' },

  // ── Medium ──
  { brand: 'Fenty Beauty', shade: '240', hex: '#B8895C' },
  { brand: 'Fenty Beauty', shade: '260', hex: '#B08055' },
  { brand: 'Fenty Beauty', shade: '280', hex: '#A87A50' },
  { brand: 'MAC', shade: 'NC30', hex: '#BF9668' },
  { brand: 'MAC', shade: 'NW30', hex: '#B8906E' },
  { brand: 'MAC', shade: 'NC35', hex: '#B58A5C' },
  { brand: 'MAC', shade: 'NW35', hex: '#B08562' },
  { brand: 'NARS', shade: 'Santa Fe', hex: '#B58A5E' },
  { brand: 'NARS', shade: 'Valencia', hex: '#B28658' },
  { brand: 'Estee Lauder', shade: '3W1 Tawny', hex: '#BA8F62' },

  // ── Medium-Tan ──
  { brand: 'Fenty Beauty', shade: '310', hex: '#9E6E48' },
  { brand: 'Fenty Beauty', shade: '330', hex: '#966540' },
  { brand: 'MAC', shade: 'NC40', hex: '#A67A52' },
  { brand: 'MAC', shade: 'NW40', hex: '#A07558' },
  { brand: 'MAC', shade: 'NC42', hex: '#9E704A' },
  { brand: 'NARS', shade: 'Tahoe', hex: '#9C6C44' },
  { brand: 'NARS', shade: 'Syracuse', hex: '#986840' },
  { brand: 'Estee Lauder', shade: '3W2 Cashew', hex: '#A27850' },
  { brand: 'Estee Lauder', shade: '4N1 Shell Beige', hex: '#9E704C' },

  // ── Tan ──
  { brand: 'Fenty Beauty', shade: '360', hex: '#8C5A36' },
  { brand: 'Fenty Beauty', shade: '390', hex: '#7D4E2C' },
  { brand: 'MAC', shade: 'NC45', hex: '#92653E' },
  { brand: 'MAC', shade: 'NW45', hex: '#8E5E42' },
  { brand: 'MAC', shade: 'NC50', hex: '#7D4E30' },
  { brand: 'NARS', shade: 'Macao', hex: '#8A5A36' },
  { brand: 'NARS', shade: 'Cadiz', hex: '#7D4E2E' },
  { brand: 'Estee Lauder', shade: '4W2 Toasty Toffee', hex: '#8E623E' },
  { brand: 'Estee Lauder', shade: '4N2 Spiced Sand', hex: '#8A5C3A' },

  // ── Deep ──
  { brand: 'Fenty Beauty', shade: '430', hex: '#6B3E24' },
  { brand: 'Fenty Beauty', shade: '450', hex: '#5A3020' },
  { brand: 'Fenty Beauty', shade: '470', hex: '#4E2818' },
  { brand: 'MAC', shade: 'NW55', hex: '#6A3E26' },
  { brand: 'MAC', shade: 'NC55', hex: '#6B3A22' },
  { brand: 'NARS', shade: 'Khartoum', hex: '#643820' },
  { brand: 'NARS', shade: 'Iguacu', hex: '#56301A' },
  { brand: 'Estee Lauder', shade: '5W1 Rich Amber', hex: '#6A3E28' },
  { brand: 'Estee Lauder', shade: '5N1 Rich Ginger', hex: '#643820' },
  { brand: 'Estee Lauder', shade: '6N1 Truffle', hex: '#4E2818' },
];

export const mockFoundations = foundationsDB.slice(0, 5);

export const mockOutfits: Outfit[] = [
  { id: 1, name: 'Rust Linen Blazer', price: '$89', color: '#8B4513', occasion: 'formal' },
  { id: 2, name: 'Camel Wrap Dress', price: '$65', color: '#C19A6B', occasion: 'casual' },
  { id: 3, name: 'Forest Green Trousers', price: '$55', color: '#556B2F', occasion: 'casual' },
  { id: 4, name: 'Burnt Orange Silk Top', price: '$45', color: '#CC5500', occasion: 'evening' },
  { id: 5, name: 'Warm Ivory Knit', price: '$72', color: '#FFFFF0', occasion: 'casual' },
  { id: 6, name: 'Terracotta Midi Skirt', price: '$58', color: '#E2725B', occasion: 'evening' },
];

export const demoResults = {
  undertone: 'warm' as const,
  season: 'Autumn' as const,
  skinTone: '#C8956C',
  skinType: 'combination' as const,
  concerns: ['slight oiliness', 'uneven tone'],
  foundations: foundationsDB.slice(0, 5),
};
