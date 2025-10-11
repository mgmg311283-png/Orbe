import { TransactionTimeline } from '../TransactionTimeline'

export default function TransactionTimelineExample() {
  const mockTransactions = [
    {
      id: "1",
      date: "2025-01-15",
      type: "payment" as const,
      amount: 15000,
      currency: "$",
      description: "Pago en efectivo",
      installmentNumber: 1
    },
    {
      id: "2",
      date: "2025-01-10",
      type: "payout" as const,
      amount: 8000,
      currency: "$",
      description: "Pago a Dra. Florencia"
    },
    {
      id: "3",
      date: "2025-01-05",
      type: "advance" as const,
      amount: 25000,
      currency: "$",
      description: "Adelanto alineadores"
    }
  ];

  return (
    <div className="p-4">
      <TransactionTimeline transactions={mockTransactions} />
    </div>
  )
}
