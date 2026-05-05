import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import LoginPage from "@/pages/LoginPage";
import RevealPage from "@/pages/RevealPage";
import MazePage from "@/pages/MazePage";
import PuzzlePage from "@/pages/PuzzlePage";
import DiaryPage from "@/pages/DiaryPage";
import PrivatePage from "@/pages/PrivatePage";
import EndingPage from "@/pages/EndingPage";
import MemoriesPage from "@/pages/MemoriesPage";
import JourneyPage from "@/pages/JourneyPage";
import LoveMessagePage from "@/pages/LoveMessagePage";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/reveal" component={RevealPage} />
      <Route path="/maze" component={MazePage} />
      <Route path="/puzzle" component={PuzzlePage} />
      <Route path="/diary" component={DiaryPage} />
      <Route path="/private" component={PrivatePage} />
      <Route path="/ending" component={EndingPage} />
      <Route path="/memories" component={MemoriesPage} />
      <Route path="/journey" component={JourneyPage} />
      <Route path="/love-message" component={LoveMessagePage} />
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
