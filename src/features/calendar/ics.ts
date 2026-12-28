import type { CalEvent } from './events'
import { SOURCE_BY_KEY } from './sources'

/** iCalendar (RFC 5545) export of calendar events. */

function escapeText(value: string) {
  return value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** Lines longer than 75 octets continue on the next line after a space. */
function fold(line: string) {
  const bytes = new TextEncoder()
  if (bytes.encode(line).length <= 75) return line
  const parts: string[] = []
  let current = ''
  for (const ch of line) {
    if (bytes.encode(current + ch).length > (parts.length ? 74 : 75)) {
      parts.push(current)
      current = ch
    } else current += ch
  }
  parts.push(current)
  return parts.join('\r\n ')
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function utcStamp(d: Date) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
}

function localDate(d: Date) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`
}

export function toIcs(events: CalEvent[], calendarName: string) {
  const stamp = utcStamp(new Date())
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daylinka//Calendar//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${escapeText(calendarName)}`]
  for (const e of events) {
    lines.push('BEGIN:VEVENT', `UID:${e.id}@daylinka.com`, `DTSTAMP:${stamp}`)
    if (e.allDay) lines.push(`DTSTART;VALUE=DATE:${localDate(e.start)}`, `DTEND;VALUE=DATE:${localDate(e.end)}`)
    else lines.push(`DTSTART:${utcStamp(e.start)}`, `DTEND:${utcStamp(e.end)}`)
    lines.push(`SUMMARY:${escapeText(e.title)}`, `CATEGORIES:${escapeText(SOURCE_BY_KEY[e.source].label)}`)
    if (e.details.length) lines.push(`DESCRIPTION:${escapeText(e.details.join('\n'))}`)
    if (e.flag === 'done') lines.push('STATUS:CONFIRMED')
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}

export function downloadIcs(events: CalEvent[], fileName: string, calendarName: string) {
  const blob = new Blob([toIcs(events, calendarName)], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
