import { Link } from "wouter";
import { useListPlans } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function LandingPage() {
  const { data: plans, isLoading } = useListPlans();

  const publicPlans = plans?.filter(p => p.isActive) || [];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL.replace(/\/$/, "")}/logo.svg`} alt="SubFlow" className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight">SubFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/sign-in">
              <Button variant="ghost" className="font-medium">Sign in</Button>
            </Link>
            <Link href="/sign-up">
              <Button className="font-medium">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-24 md:py-32 lg:py-40">
          <div className="container mx-auto max-w-6xl px-4 text-center">
            <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
              The modern billing stack for SaaS
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl mx-auto">
              Master your SaaS revenue with precision.
            </h1>
            <p className="mt-6 text-xl text-muted-foreground max-w-2xl mx-auto">
              SubFlow gives founders complete control over subscriptions, customers, and cash flow. Enterprise-grade billing wrapped in a beautiful interface.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/sign-up">
                <Button size="lg" className="h-14 px-8 text-lg w-full sm:w-auto">
                  Start your free trial <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="#pricing">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg w-full sm:w-auto">
                  View pricing
                </Button>
              </Link>
            </div>
            
            <div className="mt-20 mx-auto max-w-5xl rounded-xl border border-border bg-card shadow-2xl overflow-hidden">
              {/* Fake UI mockup for hero */}
              <div className="h-12 bg-muted/50 border-b border-border flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-red-400"></div>
                  <div className="h-3 w-3 rounded-full bg-amber-400"></div>
                  <div className="h-3 w-3 rounded-full bg-green-400"></div>
                </div>
                <div className="mx-auto h-6 w-64 bg-background rounded-md border border-border/50"></div>
              </div>
              <div className="aspect-[16/9] w-full bg-card p-6 flex flex-col gap-6">
                <div className="grid grid-cols-3 gap-6">
                  {[1,2,3].map(i => (
                    <div key={i} className="h-32 rounded-lg border border-border bg-muted/30 p-4 flex flex-col gap-3">
                      <div className="h-4 w-24 bg-muted-foreground/20 rounded"></div>
                      <div className="h-10 w-32 bg-foreground/10 rounded"></div>
                    </div>
                  ))}
                </div>
                <div className="flex-1 rounded-lg border border-border bg-muted/30 p-4">
                  <div className="h-4 w-40 bg-muted-foreground/20 rounded mb-6"></div>
                  <div className="w-full h-px bg-border my-4"></div>
                  <div className="w-full h-px bg-border my-4"></div>
                  <div className="w-full h-px bg-border my-4"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 bg-muted/50">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight">Everything you need to scale</h2>
              <p className="mt-4 text-lg text-muted-foreground">Built for modern SaaS businesses that demand flexibility and reliability.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: "Subscription Management", desc: "Easily handle upgrades, downgrades, and prorations without writing custom logic." },
                { title: "Automated Invoicing", desc: "Generate and send beautiful, compliant invoices automatically on every billing cycle." },
                { title: "Revenue Analytics", desc: "Get real-time insights into MRR, ARR, churn, and customer growth at a glance." },
              ].map((feature, i) => (
                <div key={i} className="bg-card p-8 rounded-2xl border border-border shadow-sm">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-24">
          <div className="container mx-auto max-w-6xl px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight">Simple, transparent pricing</h2>
              <p className="mt-4 text-lg text-muted-foreground">Start for free, upgrade when you need more power.</p>
            </div>

            {isLoading ? (
              <div className="grid md:grid-cols-3 gap-8">
                {[1,2,3].map(i => <Skeleton key={i} className="h-[400px] rounded-2xl" />)}
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-8 items-start">
                {publicPlans.map((plan) => {
                  const isPopular = plan.tier === "premium" || plan.tier === "basic";
                  return (
                    <div key={plan.id} className={`relative flex flex-col bg-card rounded-2xl border ${isPopular ? 'border-primary shadow-lg scale-105 z-10' : 'border-border shadow-sm'} p-8`}>
                      {isPopular && (
                        <div className="absolute -top-4 left-0 right-0 flex justify-center">
                          <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                            Most Popular
                          </span>
                        </div>
                      )}
                      <div className="mb-6">
                        <h3 className="text-2xl font-bold capitalize">{plan.name}</h3>
                        <p className="text-muted-foreground mt-2 text-sm">{plan.description}</p>
                      </div>
                      <div className="mb-8">
                        <span className="text-4xl font-extrabold">${plan.price}</span>
                        <span className="text-muted-foreground">/{plan.billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                      </div>
                      <ul className="flex-1 space-y-4 mb-8">
                        {plan.features?.map((feature, i) => (
                          <li key={i} className="flex items-start">
                            <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mr-3" />
                            <span className="text-sm text-foreground/80">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <Link href="/sign-up">
                        <Button className="w-full" variant={isPopular ? "default" : "outline"}>
                          Get Started
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto max-w-6xl px-4 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <img src={`${import.meta.env.BASE_URL.replace(/\/$/, "")}/logo.svg`} alt="SubFlow" className="h-6 w-6 grayscale" />
            <span className="font-semibold text-muted-foreground">SubFlow &copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
