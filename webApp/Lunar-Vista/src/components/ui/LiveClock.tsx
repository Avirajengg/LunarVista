import { useState, useEffect } from 'react'

export default function LiveClock() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const utc = now.toUTCString().replace(' GMT', '')
  const time = now.toUTCString().split(' ')[4]

  return (
    <div className="header-clock">
      <span className="header-clock-label">UTC</span>
      <span>{time}</span>
    </div>
  )
}
