import { jwtDecode } from 'jwt-decode';

import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

import type { CustomJwtPayload, ModalItem as BaseModalItem } from '../interfaces';

import { save_kpi } from '../connectdatabase';

interface ModalItem extends BaseModalItem {
    departmentid: number;
    get_database: () => void;
}

const Modaladdtarget = (item: ModalItem) => {
    const { showModal, handleCloseModal, departmentid, get_database } = item;
    const decoded = jwtDecode<CustomJwtPayload>(localStorage.getItem(import.meta.env.VITE_TOKEN)!);

    // จะตรวจสอบเมื่อมีการถูกพิมพ์หรือถูกลบออกจะเช็คค่าว่างทันที
    const inputonchange = (element: HTMLElement, value: string) => {
        element.style.border = value ? '1px solid #ced4da' : '2px solid red';
        console.log(element.id);
        if (element.id === 'project') {
            const text_project = document.getElementById('text_project') as HTMLLabelElement;
            text_project.style.display = value ? 'none' : 'block';
        } else if (element.id === 'measurement') {
            const text_measurement = document.getElementById('text_measurement') as HTMLLabelElement;
            text_measurement.style.display = value ? 'none' : 'block';
        }
    }
    
    // กดบันทึกเมื่อจะเพิ่มหัวข้อ KPI
    const SubmitAddKPI = async () => {
        const project = document.getElementById('project') as HTMLInputElement;
        const measurement = document.getElementById('measurement') as HTMLInputElement;
        const text_project = document.getElementById('text_project') as HTMLLabelElement;
        const text_measurement = document.getElementById('text_measurement') as HTMLLabelElement;
        if (!project.value || !measurement.value) {
            text_project.style.display = project.value ? 'none' : 'block';
            text_measurement.style.display = measurement.value ? 'none' : 'block';
            project.style.border = project.value ? '1px solid #ced4da' : '2px solid red';
            measurement.style.border = measurement.value ? '1px solid #ced4da' : '2px solid red';
        } else {
            const result = await save_kpi(project.value, measurement.value, departmentid, decoded.result_employee?.employee_id);
            if (result === 'success') {
                get_database();
                handleCloseModal();
            } else {
                alert(result);
            }
        }   
    }

    return (
        <Modal size='lg' show={showModal} onHide={handleCloseModal} enforceFocus={false} restoreFocus={false} centered>
            <Modal.Header closeButton>
                <Modal.Title>Add KPI</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Project:</Form.Label>
                        <Form.Control id='project' type='text' onChange={(e) => inputonchange(e.target, e.target.value)} placeholder='Enter your text here...' />
                        <Form.Label style={{ display: 'none', color: 'red' }} className='mt-1' id='text_project'>Please fill in all the information completely.</Form.Label>
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>measurement:</Form.Label>
                        <Form.Control id='measurement' as='textarea' rows={3} onChange={(e) => inputonchange(e.target, e.target.value)} placeholder='Enter your text here...' />
                        <Form.Label style={{ display: 'none', color: 'red' }} className='mt-1' id='text_measurement'>Please fill in all the information completely.</Form.Label>
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer className='midpoint'>
                <Button variant='dark' onClick={handleCloseModal}>Cancel</Button>
                <Button variant='warning' onClick={SubmitAddKPI}>Submit</Button>
            </Modal.Footer>
        </Modal>
    )
};

export default Modaladdtarget;
