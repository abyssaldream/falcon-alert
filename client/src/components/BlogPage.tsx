import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight, TrendingUp, Shield, Zap } from "lucide-react";
import { motion } from "framer-motion";
import Navigation from "./Navigation";

interface BlogPageProps {
  user?: { email: string };
  onLogout?: () => void;
}

// Mock blog posts - todo: remove mock functionality
const blogPosts = [
  {
    id: "1",
    title: "The Ultimate Guide to Crypto Price Alerts",
    excerpt: "Learn how to set up effective price alerts that help you make better trading decisions and never miss important market movements.",
    author: "Falcon Team",
    date: "2024-01-15",
    readTime: "5 min read",
    category: "Guide",
    featured: true,
    icon: TrendingUp
  },
  {
    id: "2", 
    title: "Why Email + SMS Beats Push Notifications",
    excerpt: "Discover why combining email and SMS notifications provides the most reliable way to stay informed about crypto price movements.",
    author: "Falcon Team",
    date: "2024-01-10",
    readTime: "3 min read",
    category: "Tips",
    featured: false,
    icon: Shield
  },
  {
    id: "3",
    title: "Setting Smart Price Targets: A Data-Driven Approach",
    excerpt: "Use technical analysis and market data to set price alerts that actually matter for your investment strategy.",
    author: "Falcon Team", 
    date: "2024-01-05",
    readTime: "7 min read",
    category: "Strategy",
    featured: false,
    icon: Zap
  }
];

export default function BlogPage({ user, onLogout }: BlogPageProps) {
  const handleReadMore = (postId: string) => {
    console.log(`Reading blog post: ${postId}`);
    // todo: implement blog post navigation
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation user={user} onLogout={onLogout} />
      
      <main className="container max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Blog
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Tips, guides, and insights to help you make the most of crypto price alerts
          </p>
        </motion.div>

        {/* Featured Post */}
        {blogPosts.filter(post => post.featured).map((post, index) => {
          const IconComponent = post.icon;
          
          return (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-12"
            >
              <Card className="hover-elevate transition-all duration-300 overflow-hidden">
                <div className="md:flex">
                  <div className="md:w-1/3 bg-gradient-to-br from-primary/10 to-chart-1/10 flex items-center justify-center p-8">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                        <IconComponent className="w-8 h-8 text-primary" />
                      </div>
                      <Badge className="bg-primary text-primary-foreground">
                        Featured
                      </Badge>
                    </div>
                  </div>
                  <div className="md:w-2/3 p-8">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="outline">{post.category}</Badge>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {new Date(post.date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {post.readTime}
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold text-foreground mb-3">
                      {post.title}
                    </h2>
                    <p className="text-muted-foreground mb-4 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        By {post.author}
                      </span>
                      <Button 
                        className="gap-2"
                        onClick={() => handleReadMore(post.id)}
                        data-testid={`button-read-${post.id}`}
                      >
                        Read More
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}

        {/* Regular Posts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogPosts.filter(post => !post.featured).map((post, index) => {
            const IconComponent = post.icon;
            
            return (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              >
                <Card className="h-full hover-elevate transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <IconComponent className="w-5 h-5 text-primary" />
                      </div>
                      <Badge variant="outline">{post.category}</Badge>
                    </div>
                    <CardTitle className="text-xl leading-tight">
                      {post.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground leading-relaxed">
                      {post.excerpt}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(post.date).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {post.readTime}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <span className="text-sm text-muted-foreground">
                        By {post.author}
                      </span>
                      <Button 
                        variant="ghost"
                        size="sm"
                        className="gap-2"
                        onClick={() => handleReadMore(post.id)}
                        data-testid={`button-read-${post.id}`}
                      >
                        Read More
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Newsletter Signup */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="mt-16"
        >
          <Card className="bg-gradient-to-r from-primary/5 to-chart-1/5 border-primary/20">
            <CardContent className="text-center p-8">
              <h3 className="text-2xl font-bold text-foreground mb-3">
                Stay Updated
              </h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Get the latest crypto alert tips and market insights delivered to your inbox
              </p>
              <Button size="lg" data-testid="button-subscribe">
                Subscribe to Newsletter
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}