import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface SimpleTimeEntryEditorProps {
  staffData: any[];
}

const SimpleTimeEntryEditor: React.FC<SimpleTimeEntryEditorProps> = ({ staffData }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Time Entry Management</CardTitle>
        <CardDescription>
          View and manage staff clock in/out times
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="p-4 text-center">
          <p>Time entries will be displayed here</p>
          <p className="text-muted-foreground text-sm mt-2">
            {staffData.length} staff members available
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default SimpleTimeEntryEditor;
