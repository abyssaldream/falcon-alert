import BlogPage from '../BlogPage'

export default function BlogPageExample() {
  return (
    <BlogPage 
      user={{ email: "user@example.com" }}
      onLogout={() => console.log('Logout triggered')}
    />
  )
}