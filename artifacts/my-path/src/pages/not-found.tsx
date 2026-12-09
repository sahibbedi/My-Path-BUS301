import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <p className="text-7xl font-black tracking-tight text-secondary">404</p>
      <div className="illini-rule mt-4 w-40" />
      <p className="mt-6 text-lg font-semibold text-secondary">This path doesn't lead anywhere.</p>
      <p className="mt-1 text-sm text-muted-foreground">The page may have moved. Your next steps are still waiting.</p>
      <Link href="/welcome" className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-semibold text-white" data-testid="link-404-home">Back to My Path</Link>
    </div>
  );
}
