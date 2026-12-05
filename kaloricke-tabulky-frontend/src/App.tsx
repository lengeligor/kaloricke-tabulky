import { useState } from 'react'

export default function App() {
  const [count, setCount] = useState(0)

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Kalorické tabuľky</h1>
      <p className="text-gray-600">PWA aplikácia na sledovanie príjmu kalorií</p>
      <button
        onClick={() => setCount((count) => count + 1)}
        className="bg-purple-600 text-white px-4 py-2 rounded"
      >
        Count: {count}
      </button>
    </div>
  )
}