import AuthPage from '../AuthPage'

export default function AuthPageExample() {
  return (
    <AuthPage 
      onSubmit={(email) => console.log('Magic link requested for:', email)}
    />
  )
}