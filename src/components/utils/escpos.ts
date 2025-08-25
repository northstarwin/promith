export interface ReceiptLineOptions {
  align?: 'left' | 'center' | 'right';
  bold?: boolean;
}

const ESC = '\x1B';
const GS = '\x1D';

function alignCmd(a: 'left' | 'center' | 'right') {
  const n = a === 'left' ? 0 : a === 'center' ? 1 : 2;
  return `${ESC}a${String.fromCharCode(n)}`; // ESC a n
}

function boldCmd(on: boolean) {
  return `${ESC}E${on ? '\x01' : '\x00'}`; // ESC E n
}

function cutPartial() {
  return `${GS}V\x01`; // partial cut (may be ignored on some printers)
}

function feed(lines = 3) {
  return '\n'.repeat(lines);
}

export function line(text = '', opts: ReceiptLineOptions = {}) {
  return `${alignCmd(opts.align || 'left')}${boldCmd(!!opts.bold)}${text}\n`;
}

export interface ReceiptContent {
  title?: string;
  headerLines?: string[];
  items?: Array<{ name: string; qty: number; price: number; note?: string; addOns?: string[] }>;
  subtotal?: number;
  vatRate?: number; // e.g., 0.2
  total?: number;
  paymentMethod?: string;
  footerLines?: string[];
}

export function buildReceiptTextSimple(c: ReceiptContent): string {
  let out = '';
  out += `${ESC}@`; // initialize
  if (c.title) out += line(c.title, { align: 'center', bold: true });
  if (c.headerLines?.length) for (const h of c.headerLines) out += line(h, { align: 'center' });
  out += '-'.repeat(32) + '\n';
  if (c.items?.length) {
    for (const it of c.items) {
      const amount = (it.qty * it.price).toFixed(2);
      out += line(`${it.qty} x ${it.name}`);
      if (it.addOns?.length) out += line(` + ${it.addOns.join(', ')}`);
      if (it.note) out += line(`   Note: ${it.note}`);
      out += line(`${' '.repeat(24)}£${amount}`);
    }
  } else {
    out += line('No items');
  }
  out += '-'.repeat(32) + '\n';
  if (typeof c.subtotal === 'number') out += line(`Subtotal: £${c.subtotal.toFixed(2)}`);
  if (typeof c.vatRate === 'number' && typeof c.total === 'number') {
    out += line(`VAT (${Math.round(c.vatRate * 100)}%): £${(c.total * c.vatRate).toFixed(2)}`);
  }
  if (typeof c.total === 'number') out += line(`TOTAL: £${c.total.toFixed(2)}`, { bold: true });
  if (c.paymentMethod) out += line(`Paid by: ${c.paymentMethod}`);
  out += '\n';
  if (c.footerLines?.length) for (const f of c.footerLines) out += line(f, { align: 'center' });
  out += feed(4) + cutPartial();
  return out;
}
