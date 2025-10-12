export default function Table({ children, className = '' }) {
  return (
    <div className="table-wrapper">
      <table className={`table ${className}`}>{children}</table>
    </div>
  );
}

export function TableHead({ children }) {
  return <thead>{children}</thead>;
}

export function TableBody({ children }) {
  return (
    <tbody className="divide-y divide-gray-200 bg-white">{children}</tbody>
  );
}

export function TableRow({ children, className = '' }) {
  return <tr className={className}>{children}</tr>;
}

export function TableHeader({ children, className = '' }) {
  return <th className={className}>{children}</th>;
}

export function TableCell({ children, className = '' }) {
  return <td className={className}>{children}</td>;
}
