import { CaseDetailHeader } from '../CaseDetailHeader'

export default function CaseDetailHeaderExample() {
  return (
    <div className="p-4">
      <CaseDetailHeader 
        patientName="Juan Pérez"
        orthodontist="Dra. Florencia Gómez"
        treatmentType="Alineadores Invisalign"
        startDate="2025-01-01"
        status="open"
        payoutMode="prorated"
      />
    </div>
  )
}
