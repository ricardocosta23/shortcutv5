import { useState, useEffect } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/header";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import PropertyDetail from "@/pages/property-detail";
import UploadProperties from "@/pages/upload";
import Admin from "@/pages/admin";
import AdminSettings from "@/pages/admin-settings";
import Login from "@/pages/login";

type User = {
  username: string;
  role: string;
};

function Router() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem("currentUser");
      }
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("currentUser", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-primary text-2xl font-bold">Shortcut</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header currentUser={currentUser} onLogout={handleLogout} />
      <main className="flex-1">
        <Switch>
          <Route path="/">
            {currentUser ? (
              <Home currentUser={currentUser} />
            ) : (
              <Redirect to="/login" />
            )}
          </Route>
          <Route path="/property/:id">
            {currentUser ? (
              <PropertyDetail />
            ) : (
              <Redirect to="/login" />
            )}
          </Route>
          <Route path="/login">
            {currentUser ? (
              <Redirect to="/" />
            ) : (
              <Login onLoginSuccess={handleLoginSuccess} />
            )}
          </Route>
          <Route path="/upload">
            {currentUser ? (
              <UploadProperties />
            ) : (
              <Redirect to="/login" />
            )}
          </Route>
          <Route path="/admin">
            {currentUser?.role === "admin" ? (
              <Admin />
            ) : (
              <Redirect to="/" />
            )}
          </Route>
          <Route path="/admin/settings">
            {currentUser?.role === "admin" ? (
              <AdminSettings />
            ) : (
              <Redirect to="/" />
            )}
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
