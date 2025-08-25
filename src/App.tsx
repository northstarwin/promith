
import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { StaffPINProvider } from "@/components/contexts/StaffPINContext";
import { RestaurantProvider } from "@/components/contexts/RestaurantContext";
import { NotificationProvider } from "@/components/contexts/NotificationContext";
import { AuthProvider } from "@/components/contexts/AuthContext";
import { AppRouter } from "@/routes";


const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <AuthProvider>
      <RestaurantProvider>
        <StaffPINProvider>
          <NotificationProvider>
            <QueryClientProvider client={queryClient}>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter
                  future={{
                    v7_startTransition: true,
                    v7_relativeSplatPath: true
                  }}
                >
                  <AppRouter />
                </BrowserRouter>
              </TooltipProvider>
            </QueryClientProvider>
          </NotificationProvider>
        </StaffPINProvider>
      </RestaurantProvider>
    </AuthProvider>
  </ThemeProvider>
);

export default App;