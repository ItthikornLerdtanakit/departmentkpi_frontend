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

const Modalremark = (item: ModalItem) => {
    const { showModal, handleCloseModal, ID, Project, ReadOnly, DepartmentKPI } = item;
    const index = DepartmentKPI.findIndex((item: any) => item.kpi_id === ID);

    // จะตรวจสอบเมื่อมีการถูกพิมพ์หรือถูกลบออกจะเช็คค่าว่างทันที
    const inputonchange = (element: HTMLElement, value: string) => {
        element.style.border = value ? '1px solid #ced4da' : '2px solid red';
    }

    const SubmitRemark = () => {
        const remark = document.querySelectorAll<HTMLInputElement>('[id^=remark]');
        let remark_value = true;
        const text = 'evaluatelist_';
        for (const el of remark) {
            if (el.value) {
                el.style.border = '1px solid #ced4da';
                const result = text + el.id.split('_')[0];
                DepartmentKPI[index][result] = el.value;
            } else {
                el.style.border = '2px solid red';
                remark_value = false;
            }
        }
        if (!remark_value) {
            return;
        }
        handleCloseModal();
    }

    return (
        <Modal size='lg' show={showModal} onHide={handleCloseModal} enforceFocus={false} restoreFocus={false} centered>
            <Modal.Header closeButton>
                <Modal.Title>Remark <span style={{fontWeight: '600'}}>{Project}</span></Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Q1 Remark:</Form.Label>
                        <Form.Control as='textarea' rows={3} id={'remarkq1_' + ID} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_remarkq1 === '-' ? null : DepartmentKPI[index]?.evaluatelist_remarkq1} readOnly={ReadOnly} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Q2 Remark:</Form.Label>
                        <Form.Control as='textarea' rows={3} id={'remarkq2_' + ID} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_remarkq2 === '-' ? null : DepartmentKPI[index]?.evaluatelist_remarkq2} readOnly={ReadOnly} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Q3 Remark:</Form.Label>
                        <Form.Control as='textarea' rows={3} id={'remarkq3_' + ID} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_remarkq3 === '-' ? null : DepartmentKPI[index]?.evaluatelist_remarkq3} readOnly={ReadOnly} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Q4 Remark:</Form.Label>
                        <Form.Control as='textarea' rows={3} id={'remarkq4_' + ID} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_remarkq4 === '-' ? null : DepartmentKPI[index]?.evaluatelist_remarkq4} readOnly={ReadOnly} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
                <Form className='mb-4'>
                    <Form.Group>
                        <Form.Label>Final Remark:</Form.Label>
                        <Form.Control as='textarea' rows={3} id={'remarkfinal_' + ID} onChange={(e) => inputonchange(e.target, e.target.value)} defaultValue={DepartmentKPI[index]?.evaluatelist_remarkfinal === '-' ? null : DepartmentKPI[index]?.evaluatelist_remarkfinal} readOnly={ReadOnly} placeholder='Enter your text here...' />
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer className='midpoint'>
                <Button variant='dark' onClick={handleCloseModal}>Cancel</Button>
                <Button variant='warning' onClick={SubmitRemark}>Submit</Button>
            </Modal.Footer>
        </Modal>
    )
};

export default Modalremark;
