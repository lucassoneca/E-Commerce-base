import React from 'react';

export default function SpecsTable({ specs, limit }) {
  const rows = Object.entries(specs || {}).slice(0, limit);
  if (rows.length === 0) return null;
  return (
    <table className="specs">
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{String(value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
