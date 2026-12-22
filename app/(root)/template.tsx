import { ReactNode } from "react";

export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter flex flex-col gap-12">{children}</div>;
}