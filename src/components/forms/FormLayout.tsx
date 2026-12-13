import type { ReactNode } from "react";
import "./FormLayout.css";

interface FormLayoutProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Room for two forms side by side on large screens, e.g. the profile page. */
  wide?: boolean;
}

export default function FormLayout({ title, children, footer, wide = false }: FormLayoutProps) {
  return (
    <div className={wide ? "FormLayout FormLayout--wide" : "FormLayout"}>
      <h1 className="mb-4">{title}</h1>
      {children}
      {footer && <p className="mt-3 text-center">{footer}</p>}
    </div>
  );
}
