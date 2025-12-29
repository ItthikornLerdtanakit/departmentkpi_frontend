import Modal from 'react-bootstrap/Modal';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';

import type { ModalItem as BaseModalItem } from '../interfaces';

interface ModalItem extends BaseModalItem {
    ID: number;
    Project: string;
    ReadOnly: boolean;
    DepartmentKPI: any;
}

const Modaltarget = (item: ModalItem) => {
    const { showModal, handleCloseModal, ID, Project, ReadOnly, DepartmentKPI } = item;
    const index = DepartmentKPI.findIndex((item: any) => item.kpi_id === ID);

    // จะตรวจสอบเมื่อมีการถูกพิมพ์หรือถูกลบออกจะเช็คค่าว่างทันที
    const inputonchange = (element: HTMLElement, value: string) => {
        element.style.border = value ? '1px solid #ced4da' : '2px solid red';
    }

    // เมื่อกรอกข้อมูล Target ทั้งหมดแล้วกด Submit
    const SubmitTarget = () => {
        const target = document.querySelectorAll<HTMLInputElement>('[id^=target]');
        let target_value = true;
        const text = 'evaluatelist_';
        for (const el of target) {
            if (el.value) {
                el.style.border = '1px solid #ced4da';
                const result = text + el.id.split('_')[0];
                DepartmentKPI[index][result] = el.value;
            } else {
                el.style.border = '2px solid red';
                target_value = false;
            }
        }
        if (!target_value) {
            return;
        }
        handleCloseModal();
    }

    return (
        <Modal size='lg' show={showModal} onHide={handleCloseModal} enforceFocus={false} restoreFocus={false} centered>
            <Modal.Header closeButton>
                <Modal.Title>Target <span style={{ fontWeight: '600' }}>{Project}</span></Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Target 5:</Form.Label>
                        <Form.Control type='text' id={'target5_' + ID} readOnly={ReadOnly} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_target5 === '-' ? null : DepartmentKPI[index]?.evaluatelist_target5} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Target 4:</Form.Label>
                        <Form.Control type='text' id={'target4_' + ID} readOnly={ReadOnly} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_target4 === '-' ? null : DepartmentKPI[index]?.evaluatelist_target4} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Target 3:</Form.Label>
                        <Form.Control type='text' id={'target3_' + ID} readOnly={ReadOnly} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_target3 === '-' ? null : DepartmentKPI[index]?.evaluatelist_target3} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Target 2:</Form.Label>
                        <Form.Control type='text' id={'target2_' + ID} readOnly={ReadOnly} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_target2 === '-' ? null : DepartmentKPI[index]?.evaluatelist_target2} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Target 1:</Form.Label>
                        <Form.Control type='text' id={'target1_' + ID} readOnly={ReadOnly} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_target1 === '-' ? null : DepartmentKPI[index]?.evaluatelist_target1} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer className='midpoint'>
                <Button variant='dark' onClick={handleCloseModal}>Cancel</Button>
                <Button variant='warning' onClick={SubmitTarget}>Submit</Button>
            </Modal.Footer>
        </Modal>
    )
};

export default Modaltarget;
