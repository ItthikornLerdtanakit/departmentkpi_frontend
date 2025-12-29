import React, { useState, useRef } from 'react';
import Papa from 'papaparse';

import Modal from 'react-bootstrap/Modal';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';

import type { ModalItem as BaseModalItem, KPIItem } from '../interfaces';

import { save_import_kpi } from '../connectdatabase';
import { alertsmall } from '../sweetalerttwo';
import { CustomSelect } from '../customselect';

interface ModalItem extends BaseModalItem {
    departmentid: number;
    get_database: () => void;
    KPIImport: any;
}

const Modaladdtarget = (item: ModalItem) => {
    const { showModal, handleCloseModal, departmentid, get_database, KPIImport } = item;
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [SelectImport, setSelectImport] = useState('database');
    const [KPISelect, setKPISelect] = useState<Partial<KPIItem>[]>([]);
    const [SelectYear, setSelectYear] = useState(0);
    const uniqueYears = [...new Set(KPIImport.map((item: KPIItem) => item.kpi_year))] as number[];

    // ข้อมูลใน Select
    const Options_Year = uniqueYears.length > 0 ? uniqueYears.map(item => ({ value: item, label: String(item) })) : [];

    const selectonchange = (value: number) => {
        setSelectYear(value);
        const search = KPIImport.filter((item: KPIItem) => item.kpi_year === value);
        setKPISelect(search);
    }

    const detectHeader = (firstRow: string[]) => {
        // เช็คว่า row แรกมี Project หรือ Measurement หรือ Weight
        const possibleHeaders = new Set(['project', 'measurement', 'weight']);
        return firstRow.some((val) => possibleHeaders.has(val?.trim()));
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const preview: string[] = await new Promise((resolve) => {
            Papa.parse<string[]>(file, {
                preview: 1,
                complete: (results) => resolve(results.data[0] ?? []),
            });
        });
        const hasHeader = detectHeader(preview);
        const parsed: any[] = await new Promise((resolve) => {
            Papa.parse(file, {
                header: hasHeader,
                skipEmptyLines: true,
                complete: (results) => resolve(results.data),
            });
        });
        const formatted = parsed.map((row: any) => ({
            kpi_project: row.Project ?? row.kpi_project ?? row[0] ?? '',
            kpi_measurement: row.Measurement ?? row.kpi_measurement ?? row[1] ?? '',
            evaluatelist_weight: row.Weight ?? row.evaluatelist_weight ?? row[2] ?? '',
        }));
        setKPISelect(formatted);
        e.target.value = '';
    };

    // กดบันทึกเมื่อจะเพิ่มหัวข้อ KPI
    const SubmitImportKPI = async () => {
        if (KPISelect.length < 1) {
            alertsmall('warning', 'No DepartmentKPI Import.');
        } else {
            const result = await save_import_kpi(KPISelect, departmentid, 261);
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
                <Modal.Title>Import KPI</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Row>
                    <Col md={9}>
                        <Form>
                            <Form.Label>Select the items you want to import.</Form.Label>
                            <div>
                                <Form.Check inline label='Database' name='database' type='radio' id='database' value='database' checked={SelectImport === 'database'} onChange={(e) => { setSelectImport(e.target.value); setKPISelect([]); }} />
                                <Form.Check inline label='CSV' name='csv' type='radio' id='csv' value='csv' checked={SelectImport === 'csv'} onChange={(e) => { setSelectImport(e.target.value); setKPISelect([]); }} />
                            </div>
                        </Form>
                    </Col>
                    {SelectImport === 'database' ? (
                        <Col md={3} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <CustomSelect<number> value={SelectYear} onChange={(value) => selectonchange(value)} options={Options_Year} width='100%' dot={false} error={false} />
                        </Col>
                    ) : (
                        <Col md={4} style={{ textAlign: 'right' }}>
                            <Button variant='warning'  onClick={() => fileInputRef.current?.click()}>Import CSV</Button>
                            <input type='file' accept='.csv' ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} />
                        </Col>
                    )}
                    <Col md={12}>
                        <Table>
                            <thead>
                                <tr>
                                    <th style={{ width: '10%', textAlign: 'center' }}>No.</th>
                                    <th style={{ width: '30%', textAlign: 'center' }}>Project</th>
                                    <th style={{ width: '50%', textAlign: 'center' }}>Measurement</th>
                                    <th style={{ width: '10%', textAlign: 'center' }}>Weight</th>
                                </tr>
                            </thead>
                            <tbody>
                                {KPISelect.length > 0 ? (
                                    KPISelect.map((item, index) => (
                                        <tr key={index + 1}>
                                            <td style={{ textAlign: 'center' }}>{index + 1}</td>
                                            <td>{item.kpi_project}</td>
                                            <td>{item.kpi_measurement}</td>
                                            <td style={{ textAlign: 'center' }}>{item.evaluatelist_weight}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={4} style={{ textAlign: 'center' }}>No DepartmentKPI Import.</td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>
                    </Col>
                </Row>
            </Modal.Body>
            <Modal.Footer className='midpoint'>
                <Button variant='dark' onClick={handleCloseModal}>Cancel</Button>
                <Button variant='warning' onClick={SubmitImportKPI}>Submit</Button>
            </Modal.Footer>
        </Modal>
    )
};

export default Modaladdtarget;
