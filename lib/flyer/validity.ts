const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

function parseISODate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  return { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) }
}

export function formatValidity(from: string, to: string) {
  const start = parseISODate(from)
  const end = parseISODate(to)

  if (!start && !end) return 'Vigencia a confirmar'
  if (start && !end) return `Válido desde el ${start.day} de ${MONTHS[start.month]}`
  if (!start && end) return `Válido hasta el ${end.day} de ${MONTHS[end.month]}`
  if (!start || !end) return ''

  if (from === to) return `Válido el ${start.day} de ${MONTHS[start.month]}`

  const startLabel =
    start.year !== end.year
      ? `${start.day} de ${MONTHS[start.month]} de ${start.year}`
      : start.month !== end.month
        ? `${start.day} de ${MONTHS[start.month]}`
        : `${start.day}`
  const endLabel =
    start.year !== end.year
      ? `${end.day} de ${MONTHS[end.month]} de ${end.year}`
      : `${end.day} de ${MONTHS[end.month]}`

  return `Válido del ${startLabel} al ${endLabel}`
}
