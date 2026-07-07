import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import ServicesPage from "@/pages/services";
import OrderPage from "@/pages/order";
import TrackPage from "@/pages/track";
import FreeTrialPage from "@/pages/free-trial";
import SupportPage from "@/pages/support";
import GuidePage from "@/pages/guide";
import AdminLoginPage from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminOrders from "@/pages/admin/orders";
import AdminOffers from "@/pages/admin/offers";
import AdminPlatforms from "@/pages/admin/platforms";
import AdminCategories from "@/pages/admin/categories";
import AdminProviders from "@/pages/admin/providers";
import AdminGateways from "@/pages/admin/gateways";
import AdminSeo from "@/pages/admin/seo";
import AdminTickets from "@/pages/admin/tickets";
import AdminReviews from "@/pages/admin/reviews";
import AdminSubscriptions from "@/pages/admin/subscriptions";
import AdminCronJobs from "@/pages/admin/cron-jobs";
import AdminAnalytics from "@/pages/admin/analytics";
import ReviewsPage from "@/pages/reviews";
import AdminGuard from "@/components/admin-guard";
import AdminLayout from "@/components/admin-layout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function AdminRoute({ children }: { children: React.ReactNode }) {
  return (
    <AdminGuard>
      <AdminLayout>{children}</AdminLayout>
    </AdminGuard>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/services/:platform" component={ServicesPage} />
      <Route path="/order/:offerId" component={OrderPage} />
      <Route path="/track" component={TrackPage} />
      <Route path="/free-trial" component={FreeTrialPage} />
      <Route path="/support" component={SupportPage} />
      <Route path="/guide/:slug" component={GuidePage} />
      <Route path="/reviews" component={ReviewsPage} />
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin">
        {() => <AdminRoute><AdminDashboard /></AdminRoute>}
      </Route>
      <Route path="/admin/dashboard">
        {() => <AdminRoute><AdminDashboard /></AdminRoute>}
      </Route>
      <Route path="/admin/orders">
        {() => <AdminRoute><AdminOrders /></AdminRoute>}
      </Route>
      <Route path="/admin/offers">
        {() => <AdminRoute><AdminOffers /></AdminRoute>}
      </Route>
      <Route path="/admin/platforms">
        {() => <AdminRoute><AdminPlatforms /></AdminRoute>}
      </Route>
      <Route path="/admin/categories">
        {() => <AdminRoute><AdminCategories /></AdminRoute>}
      </Route>
      <Route path="/admin/providers">
        {() => <AdminRoute><AdminProviders /></AdminRoute>}
      </Route>
      <Route path="/admin/gateways">
        {() => <AdminRoute><AdminGateways /></AdminRoute>}
      </Route>
      <Route path="/admin/seo">
        {() => <AdminRoute><AdminSeo /></AdminRoute>}
      </Route>
      <Route path="/admin/tickets">
        {() => <AdminRoute><AdminTickets /></AdminRoute>}
      </Route>
      <Route path="/admin/reviews">
        {() => <AdminRoute><AdminReviews /></AdminRoute>}
      </Route>
      <Route path="/admin/subscriptions">
        {() => <AdminRoute><AdminSubscriptions /></AdminRoute>}
      </Route>
      <Route path="/admin/cron-jobs">
        {() => <AdminRoute><AdminCronJobs /></AdminRoute>}
      </Route>
      <Route path="/admin/analytics">
        {() => <AdminRoute><AdminAnalytics /></AdminRoute>}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
