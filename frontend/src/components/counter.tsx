import { useCounter } from "~/lib/counter-store"
import TablerMinus from "~icons/tabler/minus"
import TablerPlus from "~icons/tabler/plus"

const Counter = () => {
  const counter = useCounter()

  return (
    <div class="flex mb-6">
      <button
        class="size-9 text-sm font-medium inline-grid place-items-center bg-blue-400 rounded-l-md shadow focus:ring ring-blue-400/40 outline-none"
        onClick={counter.decrement}
      >
        <TablerMinus />
      </button>
      <div class="h-9 w-6 text-sm font-medium inline-grid place-items-center bg-blue-400 shadow">
        {counter.count()}
      </div>
      <button
        class="size-9 text-sm font-medium inline-grid place-items-center bg-blue-400 rounded-r-md shadow"
        onClick={counter.increment}
      >
        <TablerPlus />
      </button>
    </div>
  )
}

export default Counter
