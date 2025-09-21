import Navigation from '../Navigation'

export default function NavigationExample() {
  return (
    <Navigation 
      user={{ email: "user@example.com" }}
      onLogout={() => console.log('Logout triggered')}
    />
  )
}