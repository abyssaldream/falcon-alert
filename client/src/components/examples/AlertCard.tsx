import AlertCard from '../AlertCard'

export default function AlertCardExample() {
  const sampleAlert = {
    id: "1",
    coinId: "bitcoin",
    coinName: "Bitcoin",
    coinSymbol: "btc",
    currentPrice: 45230.50,
    targetPrice: 50000,
    type: "above" as const,
    isActive: true,
    createdAt: new Date().toISOString()
  };

  return (
    <div className="p-4 max-w-md">
      <AlertCard 
        alert={sampleAlert}
        onToggle={(id, isActive) => console.log('Toggle alert:', id, isActive)}
        onEdit={(id) => console.log('Edit alert:', id)}
        onDelete={(id) => console.log('Delete alert:', id)}
      />
    </div>
  )
}