import { PaymentDialog } from '../PaymentDialog'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export default function PaymentDialogExample() {
  const [open, setOpen] = useState(false)

  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Abrir Dialog de Pago</Button>
      <PaymentDialog 
        open={open} 
        onOpenChange={setOpen}
        onSubmit={(data) => console.log('Payment submitted:', data)}
        mode="prorrateo"
        suggestedAmount={15000}
      />
    </div>
  )
}
