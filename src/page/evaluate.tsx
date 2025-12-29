import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

// นำเข้ามาจาก Bootstrap
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';

import type { CustomJwtPayload, UserItem, KPIItem as BaseKPIItem } from './component/interfaces';

import { CustomSelect } from './component/customselect';
import { get_kpi, import_kpi, update_evaluate } from './component/connectdatabase';
import Navbars from './component/navbar/navbar';
import Footer from './component/footer';
import Modalimportkpi from './component/modal/modalimportkpi';
import Modaladdkpi from './component/modal/modaladdkpi';
import Modaltarget from './component/modal/modaltarget';
import Modalremark from './component/modal/modalremark';
import { loading, alertsmall } from './component/sweetalerttwo';

import { BsChevronLeft } from 'react-icons/bs';

export interface KPIItem extends BaseKPIItem {
    kpi_id: number;
    evaluatelist_apq1: string;
    evaluatelist_apq2: string;
    evaluatelist_apq3: string;
    evaluatelist_apq4: string;
    evaluatelist_finalresult: string;
    evaluatelist_targetresult: number;
    kpi_year: number;
    [key: string]: string | number; 
}

const Evaluate = () => {
    const location = useLocation();
    const navigate = useNavigate();
    useEffect(() => {
        document.title = 'Evaluate';
        if (!location.state) {
            navigate(-1);
        }
        get_database();
    }, []);

    // ข้อมูลใน Select
    const year = new Date().getFullYear();
    const [SelectYear, setSelectYear] = useState(location.state?.SelectYear);
    const [OptionsYear, setOptionsYear] = useState([{ value: year, label: String(year) }]);
    const Options_Rating = [{ value: 1, label: String(1) }, { value: 2, label: String(2) }, { value: 3, label: String(3) }, { value: 4, label: String(4) }, { value: 5, label: String(5) }];

    // ดึงข้อมูลจากฐานข้อมูลออกมา
    const [DepartmentKPI, setDepartmentKPI] = useState<KPIItem[]>([]);
    const [User, setUser] = useState<UserItem>();
    const [FilterDepartmentKPI, setFilterDepartmentKPI] = useState<KPIItem[]>([]);
    const [Weight, setWeight] = useState(0);
    const [Target, setTarget] = useState(0);
    const [KPIImport, setKPIImport] = useState([]);
    const [Assign, setAssign] = useState<number[]>([]);
    const [ReadOnlyTextModal, setReadOnlyTextModal] = useState(false);
    const [CheckHead, setCheckHead] = useState(false);
    const get_database = async () => {
        loading('');
        const decoded = jwtDecode<CustomJwtPayload>(localStorage.getItem(import.meta.env.VITE_TOKEN)!);
        setUser(decoded.result_employee);
        const result_departmentkpi = await get_kpi(location.state.data.department_id);
        const Filter_DepartmentKPI = result_departmentkpi.filter((item: KPIItem) => item.kpi_year === SelectYear);
        setDepartmentKPI(result_departmentkpi);
        setFilterDepartmentKPI(Filter_DepartmentKPI);
        const total_weight = result_departmentkpi.reduce((sum: number, item: KPIItem) => sum + item.evaluatelist_weight, 0);
        setWeight(total_weight);
        const total_target = result_departmentkpi.reduce((sum: number, item: KPIItem) => sum + item.evaluatelist_targetresult, 0) / (result_departmentkpi.length || 1);
        setTarget(total_target);
        const result_importkpi = await import_kpi(location.state.department_id);
        setKPIImport(result_importkpi);
        const get_years = result_departmentkpi.map((item: KPIItem) => item.kpi_year);
        const uniqueYears = Array.from(new Set(get_years));
        const newOptions = uniqueYears.map(y => ({ value: Number(y), label: String(y) }));
        const merged = [ ...OptionsYear, ...newOptions.filter(n => !OptionsYear.some(o => o.value === n.value)) ];
        setOptionsYear(merged);
        loading('success');
    }

    useEffect(() => {
        const Filter_DepartmentKPI = DepartmentKPI.filter((item: KPIItem) => item.kpi_year === SelectYear);
        setFilterDepartmentKPI(Filter_DepartmentKPI);
        let assignkpi: number[];
        if (year === SelectYear) {
            const employee_assign = localStorage.getItem('assigns')!;
            if (employee_assign === 'admin') {
                const result_kpi = DepartmentKPI.map((item: KPIItem) => item.kpi_id);
                setCheckHead(true);
                assignkpi = result_kpi;
            } else {
                const result = employee_assign.split(',').map(num => Number(num.trim()));
                setCheckHead(false);
                assignkpi = result;
            }
        } else {
            assignkpi = [];
        }
        setAssign(assignkpi);
    }, [SelectYear, DepartmentKPI]);

    useEffect(() => {
        const total_weight = DepartmentKPI.reduce((sum, item) => sum + item.evaluatelist_weight, 0);
        setWeight(total_weight);
        const total_target = DepartmentKPI.reduce((sum, item) => sum + item.evaluatelist_targetresult, 0) / (DepartmentKPI.length || 1);
        setTarget(total_target);
    }, [DepartmentKPI]);

    // ป๊อปอัพของ Import KPI
    const [showModalImportKPI, setShowModalImportKPI] = useState(false);
    const OpenModalImportKPI = () => {
        setShowModalImportKPI(true);
    };
    const handleCloseModalImportKPI = () => setShowModalImportKPI(false);

    // ป๊อปอัพของ Add KPI
    const [showModalAddKPI, setShowModalAddKPI] = useState(false);
    const OpenModalAddKPI = () => {
        setShowModalAddKPI(true);
    };
    const handleCloseModalAddKPI = () => setShowModalAddKPI(false);

    // ป๊อปอัพของ Target
    const [ID, setID] = useState(0);
    const [Project, setProject] = useState('');
    const [showModalTarget, setShowModalTarget] = useState(false);
    const OpenModalTarget = (id: number, namecolumn: string, readonly: boolean) => {
        setID(id);
        setProject(namecolumn);
        setReadOnlyTextModal(readonly);
        setShowModalTarget(true);
    }
    const handleCloseModalTarget = () => setShowModalTarget(false);

    // ป๊อปอัพของ Remark
    const [showModalRemark, setShowModalRemark] = useState(false);
    const OpenModalRemark = (id: number, namecolumn: string, readonly: boolean) => {
        setID(id);
        setProject(namecolumn);
        setReadOnlyTextModal(readonly);
        setShowModalRemark(true);
    }
    const handleCloseModalRemark = () => setShowModalRemark(false);

    const selectonchange = (index: number, value: number) => {
        const newData = [...DepartmentKPI];
        newData[index].evaluatelist_targetresult = value; // เก็บค่า rating ไว้ใน object
        setDepartmentKPI(newData);
    }

    const textonchange = (id: string, value: number | string, index: number) => {
        const newData = [...DepartmentKPI];
        const result = id.split('_')[0];
        const text = 'evaluatelist_';
        if (result === 'weight') {
            value = value === '' ? '' : Math.max(1, Math.min(100, Number(value)));
            newData[index].evaluatelist_weight = Number(value) || 0;
        } else {
            newData[index][text + result] = String(value);
        }
        setDepartmentKPI(newData);
    }

    const SubmitEvluateKPI = async () => {
        const result = await update_evaluate(DepartmentKPI);
        if (result === 'success') {
            alertsmall('success', 'Evaluation has been successfully recorded.');
            get_database();
        } else {
            alert(result);
        }
    }

    return (
        <Container fluid>
            <Navbars />
            <Row style={{ flex: 1 }}>
                <Col md={12}>
                    <Row className='mt-4 ms-4' style={{ width: 80 }} onClick={() => navigate('/home')}>
                        <button className='border-0 bg-transparent d-flex align-items-center'>
                            <BsChevronLeft size={18} />
                            <span className='ms-2'>Back</span>
                        </button>
                    </Row>
                    <Row className='mt-4 d-flex align-items-center titles'>
                        <p className='mb-0 me-2'>Department Evaluate</p>
                    </Row>
                    <Row className='midpoint mt-4'>
                        <div className='card'>
                            <Row className='pb-2'>
                                <Col className='col-5'>
                                    <p className='headertext mb-2'>NOKID:</p>
                                    <p className='headertext mb-2'>Name:</p>
                                    <p className='headertext mb-2'>Position:</p>
                                    <p className='headertext mb-2'>Department:</p>
                                </Col>
                                <Col className='col-7'>
                                    <p className='mb-2'>{User?.employee_code}</p>
                                    <p className='mb-2'>{User?.employee_nameen}</p>
                                    <p className='mb-2'>{User?.employee_position}</p>
                                    <p className='mb-2'>{User?.department_name}</p>
                                </Col>
                            </Row>
                        </div>
                    </Row>
                    <Row className='midpoint mt-3'>
                        <Col md={12} className='mt-2'>
                            <Row className='headers mb-3'>
                                <Col md={6} className='mb-2'>
                                    <p>Department Evaluate - {location.state?.data.department_name}</p>
                                </Col>
                                <Col md={6} className='d-flex justify-content-end mb-2'>
                                    <CustomSelect<number> value={SelectYear} onChange={(value) => setSelectYear(value)} options={OptionsYear} width='25%' dot={false} error={false} />
                                    {SelectYear === year && CheckHead ? (
                                        <>
                                            <Button variant='warning' style={{ height: 30, width: 130, fontSize: 13 }} className='ms-2 me-2' onClick={() => OpenModalImportKPI()}>Import KPI</Button>
                                            <Button variant='warning' style={{ height: 30, width: 100, fontSize: 13 }} className='ms-2' onClick={() => OpenModalAddKPI()}>Add KPI</Button>
                                        </>
                                    ) : null}
                                </Col>
                            </Row>
                        </Col>
                        <Col className='col-11 kpi-container mb-3'>
                            {FilterDepartmentKPI && FilterDepartmentKPI.length > 0 ? (
                                <>
                                    {FilterDepartmentKPI.map((item, index) => (
                                        <div key={index + 1}>
                                            <div className='kpi-row px-2' style={{ backgroundColor: Assign.includes(item.kpi_id) ? '#fcedbe' : '', borderRadius: 20 }}>
                                                <Row>
                                                    <Col md={4}>
                                                        <div className='d-flex justify-content-between align-items-start mb-3'>
                                                            <h5 className='mb-0'><strong>{index + 1}. {item.kpi_project}</strong></h5>
                                                        </div>
                                                        <p className='text-muted small mb-3'>{item.kpi_measurement}</p>
                                                    </Col>
                                                    <Col md={8}>
                                                        <Row>
                                                            <Col xs={6} md={3}>
                                                                <small className='text-muted' style={{ fontWeight: 'bold' }}>% Weight</small>
                                                                <Form.Control type='number' className='weight-badge' id={'weight_' + index} style={{ textAlign: 'center' }} min={1} max={100} onChange={(e) => textonchange(e.target.id, e.target.value, index)} value={item.evaluatelist_weight === 0 ? '' : item.evaluatelist_weight} readOnly={!Assign.includes(item.kpi_id)} placeholder='Weight' />
                                                            </Col>
                                                            <Col xs={6} md={3} className='pt-4'>
                                                                <Button variant='warning' style={{ fontSize: 14, margin: 0 }} className='w-100' onClick={() => OpenModalTarget(item.kpi_id, item.kpi_project, !Assign.includes(item.kpi_id))}>Target</Button>
                                                            </Col>
                                                        </Row>
                                                    </Col>
                                                </Row>
                                                <div className='mb-3 mt-4'>
                                                    <small className='text-muted d-block mb-2' style={{ fontWeight: 'bold' }}> {index + 1}.1 Actual Performance</small>
                                                    <Row className='g-2'>
                                                        <Col className='col-3 text-center'>
                                                            <small className='text-muted' style={{ fontWeight: 'bold' }}>Q1</small>
                                                            <Form.Control type='text' className='performance-input w-100' id={'apq1_' + index} style={{ width: '80px', textAlign: 'center' }} onChange={(e) => textonchange(e.target.id, e.target.value, index)}  value={item.evaluatelist_apq1 === '-' ? '' : item.evaluatelist_apq1} readOnly={!Assign.includes(item.kpi_id)} placeholder='Q1' />
                                                        </Col>
                                                        <Col className='col-3 text-center'>
                                                            <small className='text-muted' style={{ fontWeight: 'bold' }}>Q2</small>
                                                            <Form.Control type='text' className='performance-input w-100' id={'apq2_' + index} style={{ width: '80px', textAlign: 'center' }} onChange={(e) => textonchange(e.target.id, e.target.value, index)}  value={item.evaluatelist_apq2 === '-' ? '' : item.evaluatelist_apq2} readOnly={!Assign.includes(item.kpi_id)} placeholder='Q2' />
                                                        </Col>
                                                        <Col className='col-3 text-center'>
                                                            <small className='text-muted' style={{ fontWeight: 'bold' }}>Q3</small>
                                                            <Form.Control type='text' className='performance-input w-100' id={'apq3_' + index} style={{ width: '80px', textAlign: 'center' }} onChange={(e) => textonchange(e.target.id, e.target.value, index)}  value={item.evaluatelist_apq3 === '-' ? '' : item.evaluatelist_apq3} readOnly={!Assign.includes(item.kpi_id)} placeholder='Q3' />
                                                        </Col>
                                                        <Col className='col-3 text-center'>
                                                            <small className='text-muted' style={{ fontWeight: 'bold' }}>Q4</small>
                                                            <Form.Control type='text' className='performance-input w-100' id={'apq4_' + index} style={{ width: '80px', textAlign: 'center' }} onChange={(e) => textonchange(e.target.id, e.target.value, index)}  value={item.evaluatelist_apq4 === '-' ? '' : item.evaluatelist_apq4} readOnly={!Assign.includes(item.kpi_id)} placeholder='Q4' />
                                                        </Col>
                                                    </Row>
                                                </div>
                                                <Row className='g-2 mt-4'>
                                                    <Col className='col-4'>
                                                        <small className='text-muted' style={{ fontWeight: 'bold' }}>{index + 1}.2 Final Result</small>
                                                        <Form.Control type='text' className='weight-badge' id={'finalresult_' + index} style={{ textAlign: 'center' }} onChange={(e) => textonchange(e.target.id, e.target.value, index)}  value={item.evaluatelist_finalresult === '-' ? '' : item.evaluatelist_finalresult} readOnly={!Assign.includes(item.kpi_id)} placeholder='Final Result' />
                                                    </Col>
                                                    <Col className='col-4'>
                                                        <small className='text-muted' style={{ fontWeight: 'bold' }}>Target Result</small>
                                                        <div className='midpoint mt-2'>
                                                            <CustomSelect<number> value={item.evaluatelist_targetresult === 0 ? 0 : item.evaluatelist_targetresult} onChange={(value) => selectonchange(index, value)} options={Options_Rating} width='100%' dot={false} error={false} />
                                                        </div>
                                                    </Col>
                                                    <Col className='col-4'>
                                                        <small className='text-muted' style={{ fontWeight: 'bold' }}>Remark</small>
                                                        <div className='mt-1'>
                                                            <Button variant='warning' style={{ fontSize: 14, margin: 0 }} className='w-100' onClick={() => OpenModalRemark(item.kpi_id, item.kpi_project, !Assign.includes(item.kpi_id))}>Open</Button>
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </div>
                                            {index < DepartmentKPI.length - 1 && <hr className='my-4' />}
                                        </div>
                                    ))}
                                    <Row className='total-row'>
                                        <Col className='col-6 text-center'>
                                            <span>Total Weight : {Weight}</span>
                                        </Col>
                                        <Col className='col-6 text-center'>
                                            <span>Total Target : {Target.toFixed(1)}</span>
                                        </Col>
                                    </Row>
                                </>
                            ) : (
                                <Row className='mt-4 mb-2'>
                                    <div style={{ width: '100%', textAlign: 'center' }}>
                                        <p>There are no questions for the Department KPI evaluation.</p>
                                    </div>
                                </Row>
                            )}
                        </Col>
                        <Col md={12} className='midpoint mb-2'>
                            {FilterDepartmentKPI.length > 0 ? (
                                <Button variant='warning' onClick={SubmitEvluateKPI}>Save Department Evaluation</Button>
                            ) : null}
                        </Col>
                    </Row>
                </Col>
            </Row>
            <Footer />
            <Modalimportkpi showModal={showModalImportKPI} handleCloseModal={handleCloseModalImportKPI} departmentid={location.state?.department_id} get_database={get_database} KPIImport={KPIImport} />
            <Modaladdkpi showModal={showModalAddKPI} handleCloseModal={handleCloseModalAddKPI} departmentid={location.state?.department_id} get_database={get_database} />
            <Modaltarget showModal={showModalTarget} handleCloseModal={handleCloseModalTarget} ID={ID} Project={Project} ReadOnly={ReadOnlyTextModal} DepartmentKPI={DepartmentKPI} />
            <Modalremark showModal={showModalRemark} handleCloseModal={handleCloseModalRemark} ID={ID} Project={Project} ReadOnly={ReadOnlyTextModal} DepartmentKPI={DepartmentKPI} />
        </Container>
    )
}

export default Evaluate;