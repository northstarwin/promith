import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TestSettings = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Test Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <p>This is a test settings component to verify rendering.</p>
      </CardContent>
    </Card>
  );
};

export default TestSettings;
