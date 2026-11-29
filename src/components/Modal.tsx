import type { ReactNode } from "react";
import { Button } from "./Button";

interface ModalProps {
    show: boolean;
    title: string;
    children: ReactNode;
    onClose: () => void;
    onConfirm: () => void;
}

export function Modal({
    show,
    title,
    children,
    onClose,
    onConfirm
}: ModalProps) {
    if (!show) {
        return null;
    }

    return (
        <>
            <div
                className="modal d-block"
                role="dialog"
                aria-modal="true"
                aria-label={title}
            >
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">{title}</h5>
                        </div>

                        <div className="modal-body">
                            {children}
                        </div>

                        <div className="modal-footer">
                            <Button
                                label="Cancelar"
                                variant="secondary"
                                onClick={onClose}
                            />

                            <Button
                                label="Confirmar"
                                variant="danger"
                                onClick={onConfirm}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="modal-backdrop show"></div>
        </>
    );
}