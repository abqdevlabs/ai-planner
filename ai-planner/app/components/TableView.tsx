/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

export default function TableView({ table }: any) {
  return (
    <div className="mt-4">
      <h3 className="font-semibold mb-2">{table.title}</h3>

      <table className="w-full border border-gray-300 rounded-lg overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            {table.headers.map((h: string, i: number) => (
              <th key={i} className="p-2 border">
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {table.rows.map((row: any[], i: number) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="p-2 border">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
