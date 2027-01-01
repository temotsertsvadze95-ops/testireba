import type { ReactNode } from "react";

export const AuthPage = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="page pt-10 sm:pt-16">
    <div className="mx-auto max-w-md space-y-8">
      <h1 className="title">{title}</h1>
      {children}
    </div>
  </div>
);
