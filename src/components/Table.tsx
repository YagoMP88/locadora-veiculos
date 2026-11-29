import type { ReactNode } from "react";
import { Button } from "./Button";

interface Column<T> {
    header: string;
    render: (item: T) => ReactNode;
}

interface TableProps<T> {
    columns: Column<T>[];
    data: T[];
    onEdit?: (item: T) => void;
    onDelete?: (item: T) => void;
}

export function Table<T extends { id?: string }>({
    columns,
    data,
    onEdit,
    onDelete
}: TableProps<T>) {
    return (
        <div className="table-responsive">
            <table className="table table-striped table-hover align-middle">
                <thead className="table-dark">
                    <tr>
                        {columns.map(column => (
                            <th key={column.header}>
                                {column.header}
                            </th>
                        ))}

                        {(onEdit || onDelete) && <th>Ações</th>}
                    </tr>
                </thead>

                <tbody>
                    {data.map((item, index) => (
                        <tr key={item.id ?? index}>
                            {columns.map(column => (
                                <td key={column.header}>
                                    {column.render(item)}
                                </td>
                            ))}

                            {(onEdit || onDelete) && (
                                <td>
                                    <div className="d-flex flex-wrap gap-2">
                                        {onEdit && (
                                            <Button
                                                label="Editar"
                                                variant="warning"
                                                onClick={() => onEdit(item)}
                                            />
                                        )}

                                        {onDelete && (
                                            <Button
                                                label="Excluir"
                                                variant="danger"
                                                onClick={() => onDelete(item)}
                                            />
                                        )}
                                    </div>
                                </td>
                            )}
                        </tr>
                    ))}

                    {data.length === 0 && (
                        <tr>
                            <td
                                colSpan={columns.length + (onEdit || onDelete ? 1 : 0)}
                                className="text-center"
                            >
                                Nenhum registro encontrado.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}