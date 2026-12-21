/** Hubil Group corporate front door with existing trade and FirstLine experiences preserved. */
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import TradeAgency from "./pages/TradeAgency";
import GroupHome from "./pages/GroupHome";
import Home from "./pages/Home";
import CommandCentre from "./pages/CommandCentre";
import OutreachMission from "./pages/OutreachMission";
import TradeOperations from "./pages/TradeOperations";

function Router() {
  return (
    <Switch>
      <Route path="/" component={GroupHome} />
      <Route path="/trade" component={TradeAgency} />
      <Route path="/firstline" component={Home} />
      <Route path="/ops" component={CommandCentre} />
      <Route path="/ops/outreach" component={OutreachMission} />
      <Route path="/ops/trade" component={TradeOperations} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
