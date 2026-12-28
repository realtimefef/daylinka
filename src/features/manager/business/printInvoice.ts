import { invoiceState, invoiceTotals, type Client, type Invoice } from '@/store/manager'
import { fmtMoney } from '@/lib/utils'
import { fmtDayKey } from '../lib'

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const esc = (value: string) => value.replace(/[&<>"']/g, (c) => ENTITIES[c]!)

const longDate = (key: string) => fmtDayKey(key, { year: 'numeric', month: 'long', day: 'numeric' })

function invoiceHtml(invoice: Invoice, client: Client | undefined, from: { org: string; name: string; email: string }) {
  const { subtotal, tax, total } = invoiceTotals(invoice)
  const state = invoiceState(invoice)
  const statusLine =
    state === 'paid' && invoice.paidAt
      ? `Paid on ${new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(invoice.paidAt))}`
      : state === 'overdue'
        ? `Payment was due on ${longDate(invoice.due)}`
        : `Payment due by ${longDate(invoice.due)}`
  const rows = invoice.items
    .map(
      (i) => `<tr>
        <td>${esc(i.description)}</td>
        <td class="num">${i.qty}</td>
        <td class="num">${esc(fmtMoney(i.rate))}</td>
        <td class="num">${esc(fmtMoney(i.qty * i.rate))}</td>
      </tr>`,
    )
    .join('')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(invoice.number)} for ${esc(client?.name ?? 'client')}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 48px; color: #0e1a2b; font: 14px/1.55 "Archivo Variable", system-ui, "Segoe UI", sans-serif; }
  .sheet { max-width: 760px; margin: 0 auto; }
  header { display: flex; justify-content: space-between; gap: 24px; padding-bottom: 24px; border-bottom: 2px solid #0e1a2b; }
  h1 { margin: 0; font-size: 28px; letter-spacing: -0.02em; }
  .muted { color: #5f6b7d; }
  .right { text-align: right; }
  .meta { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin: 28px 0; }
  .label { font-size: 12px; color: #5f6b7d; margin: 0 0 4px; }
  p { margin: 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { text-align: left; font-size: 12px; font-weight: 600; color: #5f6b7d; padding: 8px 0; border-bottom: 1px solid #dce1e7; }
  td { padding: 10px 0; border-bottom: 1px solid #e9edf1; vertical-align: top; }
  .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; padding-left: 16px; }
  th.num { padding-left: 16px; }
  .totals { margin-left: auto; width: 280px; margin-top: 16px; }
  .totals div { display: flex; justify-content: space-between; padding: 4px 0; font-variant-numeric: tabular-nums; }
  .totals .grand { border-top: 2px solid #0e1a2b; margin-top: 6px; padding-top: 10px; font-size: 17px; font-weight: 700; }
  footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #dce1e7; color: #5f6b7d; font-size: 13px; }
  @media print { body { padding: 0; } @page { margin: 18mm; } }
</style>
</head>
<body>
  <div class="sheet">
    <header>
      <div>
        <h1>${esc(from.org)}</h1>
        <p class="muted">${esc(from.name)}, ${esc(from.email)}</p>
      </div>
      <div class="right">
        <h1>Invoice</h1>
        <p class="muted">${esc(invoice.number)}</p>
      </div>
    </header>
    <section class="meta">
      <div>
        <p class="label">Billed to</p>
        <p><strong>${esc(client?.name ?? 'Client')}</strong></p>
        ${client ? `<p>${esc(client.contact)}</p><p class="muted">${esc(client.email)}</p>` : ''}
      </div>
      <div class="right">
        <p class="label">Issued</p>
        <p>${esc(longDate(invoice.issued))}</p>
        <p class="label" style="margin-top:10px">Due</p>
        <p>${esc(longDate(invoice.due))}</p>
      </div>
    </section>
    <table>
      <thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="totals">
      <div><span>Subtotal</span><span>${esc(fmtMoney(subtotal))}</span></div>
      <div><span>Tax (${invoice.taxRate}%)</span><span>${esc(fmtMoney(tax))}</span></div>
      <div class="grand"><span>Total</span><span>${esc(fmtMoney(total))}</span></div>
    </div>
    <footer>${esc(statusLine)}. Please include ${esc(invoice.number)} with your payment. Thank you for your business.</footer>
  </div>
</body>
</html>`
}

/** Opens a clean printable invoice in a new window and starts printing. Returns false if pop-ups are blocked. */
export function printInvoice(invoice: Invoice, client: Client | undefined, from: { org: string; name: string; email: string }) {
  const win = window.open('', '_blank', 'width=880,height=1000')
  if (!win) return false
  win.document.open()
  win.document.write(invoiceHtml(invoice, client, from))
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 300)
  return true
}
