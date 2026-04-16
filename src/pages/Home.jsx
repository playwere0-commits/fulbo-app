import { useEffect, useMemo, useState } from "react"
import { getMatchesByDate, getLiveMatches } from "@/services/apiFootball"
import { groupMatchesByLeague } from "@/utils/groupMatches"
import LeagueSection from "@/components/match/LeagueSection"

function Home() {
  const [todayMatches, setTodayMatches] = useState([])
  const [liveMatches, setLiveMatches] = useState([])
  const [loading, setLoading] = useState(true)

  const timezone = "America/Argentina/Buenos_Aires"

  const getTodayArgentina = () => {
    return new Date().toLocaleDateString("en-CA", {
      timeZone: timezone,
    })
  }

  // 🟡 FETCH HOY (con cache)
  useEffect(() => {
    const fetchToday = async () => {
      try {
        setLoading(true)

        const today = getTodayArgentina()
        const cacheKey = `matches-${today}`

        const cached = localStorage.getItem(cacheKey)

        if (cached) {
          setTodayMatches(JSON.parse(cached))
        } else {
          const data = await getMatchesByDate(today, timezone)
          setTodayMatches(data)
          localStorage.setItem(cacheKey, JSON.stringify(data))
        }
      } catch (error) {
        console.error("Error fetching today matches:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchToday()
  }, [])

  // 🔴 FETCH LIVE (cada 60s)
  useEffect(() => {
    const fetchLive = async () => {
      try {
        const data = await getLiveMatches(timezone)
        setLiveMatches(data)
      } catch (error) {
        console.error("Error fetching live matches:", error)
      }
    }

    fetchLive()

    const interval = setInterval(fetchLive, 60000)
    return () => clearInterval(interval)
  }, [])

  // 🧠 MERGE INTELIGENTE
  const mergedMatches = useMemo(() => {
    const map = new Map()

    todayMatches.forEach(match => {
      map.set(match.fixture.id, match)
    })

    liveMatches.forEach(match => {
      map.set(match.fixture.id, match)
    })

    return Array.from(map.values())
  }, [todayMatches, liveMatches])

  const groupedMatches = useMemo(() => {
    return groupMatchesByLeague(mergedMatches)
  }, [mergedMatches])

  if (loading) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        Cargando partidos...
      </div>
    )
  }

  return (
    <div className="p-4 w-full max-w-2xl mx-auto space-y-6">
      {groupedMatches.length === 0 && (
        <p className="text-center text-muted-foreground">
          No hay partidos disponibles hoy
        </p>
      )}

      {groupedMatches.map((group) => (
        <LeagueSection
          key={group.league.id}
          league={group.league}
          matches={group.matches}
        />
      ))}
    </div>
  )
}

export default Home