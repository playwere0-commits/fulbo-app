import { useParams } from "react-router-dom"

function MatchDetail() {
  const { id } = useParams()

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">
        Partido ID: {id}
      </h1>
    </div>
  )
}

export default MatchDetail