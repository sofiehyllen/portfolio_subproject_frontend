import type { ReactNode } from "react";
import "./FormLayout.css";

interface FormLayoutProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function FormLayout({ title, children, footer }: FormLayoutProps) {
  return (
    <div className="FormLayout">
      <h1 className="mb-4">{title}</h1>
      {children}
      {footer && <p className="mt-3 text-center">{footer}</p>}
    </div>
  );
}
