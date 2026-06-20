import { useGetMyUsage, useCreateBillingPortalSession } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { toast } from "sonner";
import { CreditCard, ExternalLink, Calendar, CheckCircle2 } from "lucide-react";

export default function AccountPage() {
  const { data: usage, isLoading } = useGetMyUsage();
  const createPortalSession = useCreateBillingPortalSession();

  const handleOpenBillingPortal = () => {
    createPortalSession.mutate(undefined, {
      onSuccess: (data) => {
        if (data.url) {
          window.location.href = data.url;
        }
      },
      onError: (err: any) => toast.error(err.message || "Failed to open billing portal")
    });
  };

  const formatCurrency = (val?: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-10 w-48 mb-2" />
          <Skeleton className="h-5 w-64" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Account Overview</h1>
        <p className="text-muted-foreground mt-1">Manage your subscription and billing details.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-primary/20 shadow-md">
          <CardHeader>
            <CardTitle>Current Plan</CardTitle>
            <CardDescription>Your active subscription details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold">{usage?.planName || "No active plan"}</h3>
                <p className="text-muted-foreground capitalize">{usage?.tier} tier</p>
              </div>
              {usage?.status === 'active' && (
                <Badge className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-3 py-1 text-sm">
                  Active
                </Badge>
              )}
            </div>

            {usage?.status === 'active' && (
              <div className="space-y-3 bg-muted/50 p-4 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground flex items-center"><Calendar className="h-4 w-4 mr-2" /> Started on</span>
                  <span className="font-medium">{format(new Date(usage?.startDate!), "MMM d, yyyy")}</span>
                </div>
                {usage?.nextBillingDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground flex items-center"><CreditCard className="h-4 w-4 mr-2" /> Next billing</span>
                    <span className="font-medium">{format(new Date(usage.nextBillingDate), "MMM d, yyyy")}</span>
                  </div>
                )}
                {usage?.daysRemaining !== undefined && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground flex items-center"><CheckCircle2 className="h-4 w-4 mr-2" /> Days remaining</span>
                    <span className="font-medium">{usage.daysRemaining} days</span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button className="w-full" onClick={handleOpenBillingPortal} disabled={createPortalSession.isPending}>
              {createPortalSession.isPending ? "Loading..." : (
                <>
                  Manage Billing <ExternalLink className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage Summary</CardTitle>
            <CardDescription>Your account lifetime statistics.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6 mt-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Payments</p>
                <p className="text-3xl font-bold">{usage?.totalPayments || 0}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Lifetime Spent</p>
                <p className="text-3xl font-bold">{formatCurrency(usage?.totalSpent)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
