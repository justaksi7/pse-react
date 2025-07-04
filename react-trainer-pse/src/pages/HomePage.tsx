import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card";
import { Button } from "@/components/ui/button";
import { algorithms } from "@/trainer-business-logic/constants";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-bold mb-2">Algorithm Trainer</h1>
        <p className="text-muted-foreground mb-4">
          Select an algorithm to begin practicing resource allocation, safety checking, and more.
        </p>
        <h2 className="text-2xl font-semibold">Process Scheduling and Resource Management</h2>
      </header>

      <main className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {algorithms.map((algorithm) => (
          <Card key={algorithm.id} className="flex flex-col justify-between h-full">
            <CardHeader>
              <CardTitle>{algorithm.title}</CardTitle>
              <CardDescription>{algorithm.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full mt-4">
                <Link to={algorithm.link}>Start</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </main>
    </div>
  );
}