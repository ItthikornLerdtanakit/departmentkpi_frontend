import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

// นำเข้ามาจาก Bootstrap
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Button from 'react-bootstrap/Button';

import type { CustomJwtPayload, UserItem, DepartmentItem as BaseDepartment, UserWithDepartment as BaseUserWithDepartment, KPIItem } from './component/interfaces';

import { CustomSelect } from './component/customselect';
import { get_home_page } from './component/connectdatabase';
import Navbars from './component/navbar/navbarlogout';
import Footer from './component/footer';
import Modalselectemployee from './component/modal/modalselectemployee';
import { loading } from './component/sweetalerttwo';

interface DepartmentItem extends BaseDepartment {
    evaluate_score?: number;
}

interface UserWithDepartment extends BaseUserWithDepartment {
    assign_kpi?: string;
}

const Home = () => {
    const navigate = useNavigate();

    const [Tabs, setTabs] = useState(1);
    useEffect(() => {
        document.title = 'Home';
        get_database();
    }, []);

    // ข้อมูลใน Select
    const year = new Date().getFullYear();
    const [OptionsYear, setOptionsYear] = useState([{ value: year, label: String(year) }]);

    // ดึงข้อมูลจากฐานข้อมูลออกมา
    const [Department, setDepartment] = useState<DepartmentItem[]>([]);
    const [Employee, setEmployee] = useState<UserWithDepartment[]>([]);
    const [KPI, setKPI] = useState<KPIItem[]>([]);
    const [SelectYear, setSelectYear] = useState(2025);
    const [KPISelect, setKPISelect] = useState<KPIItem[]>([]);
    const [User, setUser] = useState<UserItem>();
    const get_database = async () => {
        loading('');
        const decoded = jwtDecode<CustomJwtPayload>(localStorage.getItem(import.meta.env.VITE_TOKEN)!);
        setUser(decoded.result_employee);
        const result = await get_home_page(decoded.result_employee.department_id, decoded.result_employee.employee_id, SelectYear);
        setEmployee(result.result_department);
        setKPI(result.result_kpi);
        const get_years = result.result_kpihistory.map((item: KPIItem) => item.kpi_year);
        const uniqueYears = Array.from(new Set(get_years));
        const newOptions = uniqueYears.map(y => ({ value: Number(y), label: String(y) }));
        const merged = [ ...OptionsYear, ...newOptions.filter(n => !OptionsYear.some(o => o.value === n.value)) ];
        setOptionsYear(merged);
        const head_count = result.result_department.filter((item: DepartmentItem) => item.department_code % 10000 === 0);
        if (head_count.length) {
            setTabs(1);
        } else {
            setTabs(2);
        }
        const departments = [...new Map<string, DepartmentItem>(result.result_department.map((o: DepartmentItem) => [o.department_code, { department_id: o.department_id, department_code: o.department_code, department_name: o.department_name, evaluate_score: o.evaluate_score }])).values()];
        setDepartment(departments);
        loading('success');
    }

    const HeadDept = Department.filter(item => item.department_code % 10000 === 0);
    const SubDept = Department.filter(item => item.department_code % 10000 !== 0);

    const [showModal, setShowModal] = useState(false);
    const [SelectDepartment, setSelectDepartment] = useState<UserWithDepartment[]>([]);
    const OpenModal = (department_id: number, department_code: number) => {
        const Dept_Select = Employee.filter(item => item.department_code === department_code);
        const KPI_Select = KPI.filter(item => item.department_id === department_id);
        setKPISelect(KPI_Select);
        setSelectDepartment(Dept_Select);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
    };

    return (
        <Container fluid>
            <Navbars />
            {HeadDept.length ? (
                <Row className='header'>
                    <div className='header-content'>
                        <nav className='tab-nav midpoint'>
                            <button className={`tab-button ${Tabs === 1 ? 'active' : ''}`} onClick={() => setTabs(1)}>Structure</button>
                            <button className={`tab-button ${Tabs === 2 ? 'active' : ''}`} onClick={() => setTabs(2)}>Evaluate</button>
                        </nav>
                    </div>
                </Row>
            ) : null}
            <Row style={{ flex: 1 }}>
                <Col md={12}>
                    <Row className='mt-4 d-flex align-items-center titles'>
                        <p className='mb-0 me-2'>Department KPI</p>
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
                    <Row className='midpoint mt-3 mb-3'>
                        <Col md={8} className='mt-2'>
                            <Row className='headers mb-3'>
                                <Col className='col-10'>
                                    <p>Department KPI</p>
                                </Col>
                                <Col className='col-2 d-flex justify-content-end pb-2'>
                                    <CustomSelect<number> value={SelectYear} onChange={(value) => setSelectYear(value)} options={OptionsYear} width='100%' dot={false} error={false} />
                                </Col>
                            </Row>
                        </Col>
                        {Tabs === 1 ? (
                            <Col md={8}>
                                {HeadDept?.map(item => (
                                    <div key={item.department_code} className='card card_dept mb-4'>
                                        <div className='card-body'>
                                            <div className='ds-title'>
                                                <Row className='align-items-center g-2'>
                                                    <Col xs={12} md={9} className='d-flex'>
                                                        <span className='dept-name-home me-2'>
                                                            {item.department_code} - {item.department_name}
                                                            <span style={{ fontSize: 15, color: 'gray' }}>{Employee.filter(data => data.department_code === item.department_code && data.assign_kpi).map(emp => emp.employee_nameen).join(', ') ? ' - ' + Employee.filter(data => data.department_code === item.department_code && data.assign_kpi).map(emp => emp.employee_nameen).join(', ') : null}</span>
                                                        </span>
                                                    </Col>

                                                    {item.department_code / 10000 === 1 ? null : (
                                                        <Col xs={12} md={3} className='text-md-end'>
                                                            <Button variant='warning' className='btn_home' style={{ fontSize: 14 }} onClick={() => OpenModal(item.department_id, item.department_code)}>Select Employee</Button>
                                                        </Col>
                                                    )}
                                                </Row>
                                            </div>
                                            <div className='ds-tree'>
                                                <ul>
                                                    {SubDept?.filter(i => Math.floor(i.department_code / 10000) === Math.floor(item.department_code / 10000)).map(data => (
                                                        <li key={data.department_code}>
                                                            <div className='ds-sub'>
                                                                <Row className='align-items-center g-2'>
                                                                    <Col xs={12} md={9} className='d-flex'>
                                                                        <span className='dept-name-home me-2'>
                                                                            {data.department_code} - {data.department_name}
                                                                            <span style={{ fontSize: 13, color: 'gray' }}>{Employee.filter(item => item.department_code === data.department_code && item.assign_kpi).map(emp => emp.employee_nameen).join(', ') ? ' - ' + Employee.filter(item => item.department_code === data.department_code && item.assign_kpi).map(emp => emp.employee_nameen).join(', ') : null}</span>
                                                                        </span>
                                                                    </Col>
                                                                    {data.department_code / 10000 < 2 ? (
                                                                        <Col xs={12} md={3} className='text-md-end'>
                                                                            <Button variant='warning' className='btn_home' style={{ fontSize: 14 }} onClick={() => OpenModal(data.department_id, data.department_code)}>Select Employee</Button>
                                                                        </Col>
                                                                    ) : null}
                                                                </Row>
                                                            </div>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                        </div>
                                    </div>
                                ))}
                            </Col>

                        ) : (
                            Department?.map(data => (
                                <Col key={data.department_code} md={8} className='midpoint mb-1'>
                                    <div className='h-card p-3 p-sm-3'>
                                        <div className='d-flex flex-column flex-md-row align-items-start align-items-md-center gap-3'>
                                            <div className='d-flex align-items-center gap-3'>
                                                <span className='code-pill'>{data.department_code}</span>
                                                <div>
                                                    <div className='dept-name'>{data.department_name}</div>
                                                </div>
                                            </div>
                                            <div className='right-stack ms-md-auto d-flex flex-column flex-sm-row align-items-sm-center gap-2 gap-sm-3 mt-3 mt-md-0'>
                                                {data.department_code / User!.department_code < 2 || data.department_code % User!.department_code === 0 ? (
                                                    <Button variant='warning' onClick={() => navigate('/evaluate', { state: { data, SelectYear } })}>Evaluate</Button>
                                                ) : null}
                                                <span className='rating-chip'>{data.evaluate_score?.toFixed(1)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </Col>
                            ))
                        )}

                    </Row>
                </Col>
            </Row>
            <Footer />
            <Modalselectemployee showModal={showModal} handleCloseModal={handleCloseModal} Employee={SelectDepartment} KPISelect={KPISelect} get_database={get_database} />
        </Container>
    )
}

export default Home;