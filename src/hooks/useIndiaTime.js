import { useEffect, useState } from 'react'

const INDIA_TIMEZONE = 'Asia/Kolkata'

function getIndiaClockString(now) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: INDIA_TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now)
  } catch {
    return '10:00'
  }
}

function getNextFridayDropDiff(now) {
  // Compute remaining time until the next Friday 10:00 Asia/Kolkata (IST)
  const indiaParts = new Intl.DateTimeFormat('en-US', {
    timeZone: INDIA_TIMEZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now)

  const partMap = {}
  for (const part of indiaParts) {
    partMap[part.type] = part.value
  }

  const dayIndexMap = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  }

  const day = dayIndexMap[partMap.weekday] ?? 0
  const hour = Number(partMap.hour || 0) % 24
  const minute = Number(partMap.minute || 0)
  const second = Number(partMap.second || 0)

  const secondsSinceWeekStart =
    day * 86400 + hour * 3600 + minute * 60 + second
  const targetSecondsInWeek = 5 * 86400 + 10 * 3600 // Friday 10:00:00 IST

  let diffSec = targetSecondsInWeek - secondsSinceWeekStart
  if (diffSec <= 0) {
    diffSec += 7 * 86400
  }

  const days = Math.floor(diffSec / 86400)
  const hrs = Math.floor((diffSec % 86400) / 3600)
  const min = Math.floor((diffSec % 3600) / 60)
  const sec = diffSec % 60

  return {
    days: String(days).padStart(2, '0'),
    hrs: String(hrs).padStart(2, '0'),
    min: String(min).padStart(2, '0'),
    sec: String(sec).padStart(2, '0'),
  }
}

export function useIndiaTime() {
  const [state, setState] = useState(() => {
    const now = new Date()
    return {
      clock: getIndiaClockString(now),
      countdown: getNextFridayDropDiff(now),
    }
  })

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date()
      setState({
        clock: getIndiaClockString(now),
        countdown: getNextFridayDropDiff(now),
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [])

  return state
}
