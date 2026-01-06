import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Experience from "@/pages/Experience";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/experience" component={Experience} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (started) {
      window.dispatchEvent(new Event("user-start"));
    }
  }, [started]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        {!started ? (
          <div className="start-overlay">
            <button
              className="start-btn"
              onClick={() => setStarted(true)}
            >
              ▶ Tap to Start
            </button>
          </div>
        ) : (
          <Router />
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
