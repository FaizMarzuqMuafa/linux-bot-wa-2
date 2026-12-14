

const LEFT_DATA = '│┃║'
const OPEN_CORNER = '╭┏╔┌├┣╠╟╰┗╚└'
const CLOSE_CORNER = '╮┓╗┐┤┫╣╢╯┛╝┘'
const FILL = '━─═┄┈╌—'

const MAX_PLAIN_FILL = 12
const MAX_LEAD_FILL = 3

const lineHead = new RegExp(`^(\\s*)([${OPEN_CORNER}${LEFT_DATA}])(.*)$`)
const closeCornerTail = new RegExp(`\\s*[${CLOSE_CORNER}]\\s*$`)
const rightBorderTail = new RegExp(`\\s*[${LEFT_DATA}]\\s*$`)
const labelPadding = new RegExp(`^(\\s*[^\\s:${LEFT_DATA}][^:${LEFT_DATA}\\n]{0,30}?)\\s+:`)
const trailingFillAfterText = new RegExp(`([^\\s${FILL}])\\s*[${FILL}]+\\s*$`)
const hasRealText = new RegExp(`[^\\s${FILL}]`)
const longLeadFill = new RegExp(`^[${FILL}]{${MAX_LEAD_FILL + 1},}`)
const longPlainFill = new RegExp(`[${FILL}]{${MAX_PLAIN_FILL + 1},}`, 'g')

function tidyLine(line) {
  const head = line.match(lineHead)
  if (!head) return line
  const [, indent, lead, original] = head
  let rest = original

  if (LEFT_DATA.includes(lead)) {
    rest = rest.replace(rightBorderTail, '')
    rest = rest.replace(labelPadding, '$1:')
    return indent + lead + rest
  }

  rest = rest.replace(closeCornerTail, '')
  if (hasRealText.test(rest)) {
    rest = rest.replace(trailingFillAfterText, '$1')
    rest = rest.replace(longLeadFill, run => run.slice(0, MAX_LEAD_FILL))
  } else {
    rest = rest.replace(longPlainFill, run => run.slice(0, MAX_PLAIN_FILL))
  }
  return indent + lead + rest
}

export function tidyWaText(value) {
  if (process.env.XERYUU_WA_TIDY === '0') return value
  if (typeof value !== 'string' || !value) return value
  if (!/[╭┏╔┌├┣╠╟╰┗╚└│┃║]/.test(value)) return value
  let inFence = false
  return value
    .split('\n')
    .map(line => {
      if (line.trim().startsWith('```')) {
        inFence = !inFence
        return line
      }
      return inFence ? line : tidyLine(line)
    })
    .join('\n')
}

export function installWaTidy(sock) {
  if (!sock || typeof sock.sendMessage !== 'function' || sock.__xeryuuWaTidy) return sock
  const original = sock.sendMessage.bind(sock)
  sock.sendMessage = (jid, content, ...rest) => {
    try {
      if (content && typeof content === 'object') {
        if (typeof content.text === 'string' && !content.text.includes('```')) {
          content = { ...content, text: tidyWaText(content.text) }
        }
        if (typeof content.caption === 'string' && !content.caption.includes('```')) {
          content = { ...content, caption: tidyWaText(content.caption) }
        }
      }
    } catch (error) {
      console.error('[WA TIDY]', error?.message || error)
    }
    return original(jid, content, ...rest)
  }
  sock.__xeryuuWaTidy = true
  return sock
}

export default tidyWaText
