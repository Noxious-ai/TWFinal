/**
 * Componenta Table
 * Tabel reutilizabil cu design responsiv
 */

import React from 'react';

/**
 * Definirea unei coloane pentru tabel
 */
export interface TableColumn<T> {
  key: keyof T | string;
  header: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
}

/**
 * Interfata de props pentru Table
 */
interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  keyExtractor: (item: T) => string | number;
  emptyMessage?: string;
  isLoading?: boolean;
}

/**
 * Componenta pentru randuri de incarcare (skeleton)
 */
const LoadingRow: React.FC<{ columns: number }> = ({ columns }) => (
  <tr>
    {Array.from({ length: columns }).map((_, index) => (
      <td key={index}>
        <div className="skeleton-row" />
      </td>
    ))}
  </tr>
);

/**
 * Componenta generica de tabel
 * @param props - props pentru Table
 * @returns Element JSX
 */
function Table<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = 'Nu exista date disponibile',
  isLoading = false,
}: TableProps<T>): React.ReactElement {
  /**
   * Obtine valoarea celulei din item
   * @param item - element de date
   * @param column - definirea coloanei
   * @returns Continutul celulei
   */
  const getCellValue = (item: T, column: TableColumn<T>): React.ReactNode => {
    if (column.render) {
      return column.render(item);
    }
    const value = item[column.key as keyof T];
    return value as React.ReactNode;
  };

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={String(column.key)}
                className={column.className || ''}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <LoadingRow key={index} columns={columns.length} />
            ))
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="table-empty"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr
                key={keyExtractor(item)}
                className="table-row--hover"
              >
                {columns.map((column) => (
                  <td
                    key={String(column.key)}
                    className={column.className || ''}
                  >
                    {getCellValue(item, column)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
