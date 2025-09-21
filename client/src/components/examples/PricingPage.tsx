import PricingPage from '../PricingPage'

export default function PricingPageExample() {
  return (
    <PricingPage 
      user={{ email: "user@example.com" }}
      onLogout={() => console.log('Logout triggered')}
    />
  )
}