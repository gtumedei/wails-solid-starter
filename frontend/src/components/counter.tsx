import { useCounter } from "~/lib/counter-store"
import LucideMinus from "~icons/lucide/minus"
import LucidePlus from "~icons/lucide/plus"

const Counter = () => {
  const counter = useCounter()

  return (
    <div class="flex mb-6">
      <button
        class="size-9 text-sm font-medium inline-grid place-items-center bg-blue-400 rounded-l-md shadow focus:ring ring-blue-400/40 outline-none"
        onClick={counter.decrement}
      >
        <LucideMinus />
      </button>
      <div class="h-9 w-6 text-sm font-medium inline-grid place-items-center bg-blue-400 shadow">
        {counter.count()}
      </div>
      <button
        class="size-9 text-sm font-medium inline-grid place-items-center bg-blue-400 rounded-r-md shadow"
        onClick={counter.increment}
      >
        <LucidePlus />
      </button>
    </div>
  )
}

export default Counter
