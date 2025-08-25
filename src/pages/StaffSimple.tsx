import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClipboardList, Brush, Scissors, RefreshCw } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const StaffSimple = () => {
  // Mock staff data
  const staffData = [
    {
      id: "1",
      name: "Michael Rodriguez",
      position: "Head Waiter",
    },
    {
      id: "2",
      name: "Jennifer Smith",
      position: "Waiter",
    },
    {
      id: "3",
      name: "David Chen",
      position: "Waiter",
    }
  ];

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Staff Management</h1>
      <Card>
        <CardHeader>
          <CardTitle>Things to Do</CardTitle>
          <CardDescription>
            Manage tasks for staff members
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="bg-blue-100 p-2 rounded-full">
                    <ClipboardList className="h-5 w-5 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg">All Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">View and manage all staff tasks</p>
                <Button className="mt-4 w-full" variant="outline">View Tasks</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="bg-green-100 p-2 rounded-full">
                    <Brush className="h-5 w-5 text-green-600" />
                  </div>
                  <CardTitle className="text-lg">Cleaning Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Manage cleaning and maintenance tasks</p>
                <Button className="mt-4 w-full" variant="outline">View Tasks</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="bg-purple-100 p-2 rounded-full">
                    <Scissors className="h-5 w-5 text-purple-600" />
                  </div>
                  <CardTitle className="text-lg">Cutting Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Manage food preparation tasks</p>
                <Button className="mt-4 w-full" variant="outline">View Tasks</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="bg-amber-100 p-2 rounded-full">
                    <RefreshCw className="h-5 w-5 text-amber-600" />
                  </div>
                  <CardTitle className="text-lg">Refilling Tasks</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Manage inventory refilling tasks</p>
                <Button className="mt-4 w-full" variant="outline">View Tasks</Button>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <h3 className="text-lg font-medium mb-4">Recent Tasks</h3>
            <div className="space-y-4">
              {staffData.map((staff) => (
                <div key={staff.id} className="border rounded-md p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {staff.name.split(" ").map(n => n[0]).join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-medium">{`Clean ${["kitchen", "dining area", "restrooms"][Math.floor(Math.random() * 3)]}`}</h4>
                        <p className="text-sm text-muted-foreground">Assigned to: {staff.name} ({staff.position})</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">Complete</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffSimple;
