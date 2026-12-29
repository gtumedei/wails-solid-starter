import { Button } from "~/components/ui/button"
import { useCounter } from "~/lib/counter-store"
import LucideMinus from "~icons/lucide/minus"
import LucidePlus from "~icons/lucide/plus"

const Counter = () => {
  const counter = useCounter()

  return (
    <Button.Group>
      <Button shape="square" onClick={counter.decrement}>
        <LucideMinus />
      </Button>
      <div class="h-9 w-7 text-sm font-medium inline-grid place-items-center bg-base-200/70 border-y border-on-base/15">
        {counter.count()}
      </div>
      <Button shape="square" onClick={counter.increment}>
        <LucidePlus />
      </Button>
    </Button.Group>
  )
}

export default Counter
