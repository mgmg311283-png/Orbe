import { PatientTable } from '../PatientTable'

export default function PatientTableExample() {
  const mockPatients = [
    {
      id: "1",
      fullName: "Juan Pérez",
      dni: "35.123.456",
      treatment: "Alineadores",
      patientBalance: 45000,
      orthodontistBalance: 25000,
      status: "active" as const
    },
    {
      id: "2",
      fullName: "María González",
      dni: "38.987.654",
      treatment: "Brackets",
      patientBalance: 0,
      orthodontistBalance: 0,
      status: "finished" as const
    },
    {
      id: "3",
      fullName: "Carlos Rodríguez",
      dni: "42.456.789",
      treatment: "Invisalign",
      patientBalance: 80000,
      orthodontistBalance: 50000,
      status: "active" as const
    }
  ];

  return (
    <PatientTable 
      patients={mockPatients} 
      onViewCase={(id) => console.log('Ver caso:', id)} 
    />
  )
}
