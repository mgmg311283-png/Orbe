import { StatCard } from '../StatCard'
import { DollarSign, TrendingUp, CreditCard } from 'lucide-react'

export default function StatCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
      <StatCard 
        title="Cobrado Total" 
        value="125,000" 
        currency="$" 
        icon={DollarSign}
        variant="success"
      />
      <StatCard 
        title="Pagado a Ortodoncista" 
        value="75,000" 
        currency="$" 
        icon={CreditCard}
        variant="default"
      />
      <StatCard 
        title="Margen Bruto" 
        value="50,000" 
        currency="$" 
        icon={TrendingUp}
        variant="success"
      />
    </div>
  )
}
