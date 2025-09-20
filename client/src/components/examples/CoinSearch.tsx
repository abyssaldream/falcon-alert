import CoinSearch from '../CoinSearch'

export default function CoinSearchExample() {
  return (
    <div className="p-4 max-w-md">
      <CoinSearch 
        onSelect={(coin) => console.log('Coin selected:', coin)}
        placeholder="Search for a cryptocurrency..."
      />
    </div>
  )
}