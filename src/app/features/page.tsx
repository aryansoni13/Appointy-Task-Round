'use client';

import { BrainCircuit, Search, Image, Link2, FileText, Sparkles, Grid3x3, Zap, BookOpen, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

const features = [
  {
    icon: Save,
    title: 'Capture Anything',
    description: 'Save articles, text snippets, images, and links with a single click. Your second brain captures everything you want to remember.',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Processing',
    description: 'Automatic content classification, metadata extraction, intelligent summarization, and smart tagging powered by AI.',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    icon: Grid3x3,
    title: 'Visual Dashboard',
    description: 'Beautiful Pinterest-like grid layout that automatically formats your saved items based on content type for easy browsing.',
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/10',
  },
  {
    icon: Search,
    title: 'Semantic Search',
    description: 'Find anything using natural language. Ask questions like "articles about AI I saved" and get instant results.',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    icon: Image,
    title: 'Smart Image Handling',
    description: 'Images are automatically processed, tagged, and made searchable. View all your saved images in one place.',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
  },
  {
    icon: Link2,
    title: 'Link Management',
    description: 'Save and organize web links with automatic metadata extraction. Never lose track of important articles or resources.',
    color: 'text-cyan-500',
    bgColor: 'bg-cyan-500/10',
  },
  {
    icon: FileText,
    title: 'Content Types',
    description: 'Supports articles, notes, images, videos, products, and links. Each type is automatically detected and formatted.',
    color: 'text-indigo-500',
    bgColor: 'bg-indigo-500/10',
  },
  {
    icon: Zap,
    title: 'Fast & Efficient',
    description: 'Lightning-fast search and retrieval. Your second brain is always ready when you need it.',
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <BrainCircuit className="h-6 w-6 text-primary" />
            <span className="font-bold">SynapseAI</span>
          </Link>
          <nav className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <Link href="/features">
              <Button variant="default">Features</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-16 md:py-24">
        <div className="flex flex-col items-center text-center space-y-6">
          <div className="flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
            <BrainCircuit className="h-10 w-10 text-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Your AI-Powered
            <span className="text-primary"> Second Brain</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Capture, understand, and retrieve information seamlessly. 
            Let AI organize your digital life.
          </p>
          <div className="flex gap-4 pt-4">
            <Link href="/">
              <Button size="lg" className="text-lg px-8">
                Go to Dashboard
              </Button>
            </Link>
            <Link href="/#how-it-works">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-muted-foreground text-lg">
            Everything you need to build your second brain
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${feature.bgColor} flex items-center justify-center mb-4`}>
                    <Icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="container py-16 border-t">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-muted-foreground text-lg">
            Three simple steps to build your second brain
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-primary">1</span>
            </div>
            <h3 className="text-xl font-semibold">Capture</h3>
            <p className="text-muted-foreground">
              Save anything you want to remember - articles, images, notes, or links. 
              Use the API or browser extension.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-primary">2</span>
            </div>
            <h3 className="text-xl font-semibold">Process</h3>
            <p className="text-muted-foreground">
              AI automatically classifies, summarizes, tags, and creates embeddings 
              for everything you save.
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <span className="text-2xl font-bold text-primary">3</span>
            </div>
            <h3 className="text-xl font-semibold">Retrieve</h3>
            <p className="text-muted-foreground">
              Search using natural language and find exactly what you're looking for 
              in your organized collection.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-16">
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="text-center space-y-6">
              <h2 className="text-3xl font-bold">Ready to Build Your Second Brain?</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Start capturing and organizing your digital life today. 
                Everything you save is automatically processed and made searchable.
              </p>
              <Link href="/">
                <Button size="lg" className="text-lg px-8">
                  View Your Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

