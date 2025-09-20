import Header from '../Header'

export default function HeaderExample() {
  return (
    <Header 
      user={{ email: "user@example.com" }}
      onLogout={() => console.log('Logout triggered')}
    />
  )
}