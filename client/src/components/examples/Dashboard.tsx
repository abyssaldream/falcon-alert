import Dashboard from '../Dashboard'

export default function DashboardExample() {
  return (
    <Dashboard 
      user={{ email: "user@example.com" }}
      onLogout={() => console.log('Logout triggered')}
    />
  )
}