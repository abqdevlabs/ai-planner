/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

export default function TableView({ table }: any) {
  return (
    <div className="mt-4">
      <h3 className="font-semibold mb-2 text-black">{table.title}</h3>

      <table className="w-full border border-black-300 rounded-lg overflow-hidden text-black">
        <thead className="bg-red-500 text-black-500">
          <tr>
            {table.headers.map((h: string, i: number) => (
              <th key={i} className="p-2 border text-black-500">
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {table.rows.map((row: any[], i: number) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="p-2 border text-black-500">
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
