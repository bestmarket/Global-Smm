import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import ServicesPage from "@/pages/services";
import OrderPage from "@/pages/order";
import TrackPage from "@/pages/track";
import FreeTrialPage from "@/pages/free-trial";
import SupportPage from "@/pages/support";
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
import AdminGuard from "@/components/admin-guard";
import AdminLayout from "@/components/admin-layout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/services/:platform" component={ServicesPage} />
      <Route path="/order/:offerId" component={OrderPage} />
      <Route path="/track" component={TrackPage} />
      <Route path="/free-trial" component={FreeTrialPage} />
      <Route path="/support" component={SupportPage} />
      <Route path="/admin/login" component={AdminLoginPage} />
      <Route path="/admin">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/dashboard">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminDashboard />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/orders">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminOrders />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/offers">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminOffers />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/platforms">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminPlatforms />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/categories">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminCategories />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/providers">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminProviders />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/gateways">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminGateways />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/seo">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminSeo />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route path="/admin/tickets">
        {() => (
          <AdminGuard>
            <AdminLayout>
              <AdminTickets />
            </AdminLayout>
          </AdminGuard>
        )}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
