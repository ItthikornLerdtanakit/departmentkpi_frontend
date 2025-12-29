import Modal from 'react-bootstrap/Modal';
import Table from 'react-bootstrap/Table';

import Button from 'react-bootstrap/Button';

import type { ModalItem as BaseModalItem, UserItem as BaseUserItem, KPIItem } from '../interfaces';

import { save_assign } from '../connectdatabase';

interface ModalItem extends BaseModalItem {
    Employee: UserItem[];
    KPISelect: KPIItem[];
    get_database: () => void;
}

interface UserItem extends BaseUserItem {
    assign_kpi?: string;
}

const Modalselectemployee = (item: ModalItem) => {
    const { showModal, handleCloseModal, Employee, KPISelect, get_database } = item;
    const hasValidEmployee = Employee.some(emp => emp.employee_nameen);

    const Submit = async () => {
        // สร้างข้อมูลพื้นฐานจาก Employee
        let data = Employee.map(item => ({
            evaluate_id: item.employee_id,
            assign_evaluator: 1,
            assign_kpi: item.assign_kpi
        }));
        const inputs = document.querySelectorAll<HTMLInputElement>('input.radio-input');
        const checkedMap = Array.from(inputs).reduce<Record<number, number[]>>((acc, input) => {
            if (input.checked) {
                // แยก id เช่น check_12_33 → ["check", "12", "33"]
                const [, emp, kpi] = input.id.split('_').map(Number);
                if (!acc[emp]) acc[emp] = [];
                acc[emp].push(kpi);
            }
            return acc;
        }, {});
        const newData = Employee.map(item => ({
            evaluate_id: item.employee_id,
            assign_evaluator: 1,
            assign_kpi: checkedMap[item.employee_id]?.join(', ') ?? ''
        }));
        const changes = newData.filter(newItem => {
            const oldItem = data.find(d => d.evaluate_id === newItem.evaluate_id);
            return oldItem && oldItem.assign_kpi !== newItem.assign_kpi;
        });
        if (changes.length === 0) { handleCloseModal(); return; }
        const result = await save_assign(changes);
        if (result === 'success') {
            handleCloseModal();
            get_database();
        } else {
            alert(result);
        }
    };

    return (
        <Modal show={showModal} onHide={handleCloseModal} size='xl' backdrop='static' enforceFocus={false} restoreFocus={false} centered>
            <Modal.Header closeButton>
                <Modal.Title>Select Employee</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Table>
                    <thead>

                        <tr>
                            <th style={{ width: 100, textAlign: 'center' }}>NOKID</th>
                            <th style={{ width: 150, textAlign: 'center' }}>Name</th>
                            {KPISelect.length > 0 ? (
                                KPISelect.map((_, index) => (
                                    <th key={index + 1} style={{ width: 50, textAlign: 'center' }}>KPI{index + 1}</th>
                                ))
                            ) : (
                                <th style={{ width: 200, textAlign: 'center' }}>No KPI</th>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {Employee?.map(data => (
                            Employee.length !== 1 && data.employee_nameen ? (
                                <tr key={data.employee_id}>
                                    <td style={{ textAlign: 'center' }}>{data.employee_code}</td>
                                    <td>{data.employee_nameen}</td>
                                    {KPISelect.length > 0 ? (
                                        KPISelect.map((item, index) => (
                                            <td key={index + 1}>
                                                <label className='custom-radio midpoint' style={{ marginTop: 'unset' }}>
                                                    <input type='checkbox' id={'check_' + data.employee_id + '_' + item.kpi_id} className='radio-input' defaultChecked={typeof data.assign_kpi === 'string' && data.assign_kpi.split(',').map(x => x.trim()).includes(String(item.kpi_id))} />
                                                    <span className='checkmark'></span>
                                                    <span>{true}</span>

                                                </label>
                                            </td>
                                        ))
                                    ) : (
                                        <td className='text-center'>
                                            <span>No KPI found. Please add a KPI to assign.</span>
                                        </td>
                                    )}
                                    
                                </tr>
                            ) : (
                                <tr key={1}>
                                    <td colSpan={2} style={{ textAlign: 'center' }}>There are no employees in this department.</td>
                                </tr>
                            )
                        ))}   
                    </tbody>
                </Table>
            </Modal.Body>
            <Modal.Footer className='midpoint'>
                <Button variant='dark' onClick={handleCloseModal}>Cancel</Button>
                {hasValidEmployee ? (
                    <Button variant='warning' onClick={() => Submit()}>Submit</Button>
                ) : null}
            </Modal.Footer>
        </Modal>
    )
};

export default Modalselectemployee;
