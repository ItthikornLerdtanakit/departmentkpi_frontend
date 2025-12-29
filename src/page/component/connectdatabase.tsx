import axios from 'axios';

const ipaddress = import.meta.env.VITE_IPADDRESS;

// ตรวจสอบสิทธิ์ว่ามีสิทธิ์การเข้าถึงหรือไม่
export const check_permission = async (oid: string) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_CHECK_PERMISSION, { oid });
        return response.data
    } catch (error) {
        console.error(error);
    }
}

// ออกจากระบบและเคลียร์ session ทุกอย่าง
export const logout = async () => {
    localStorage.removeItem(import.meta.env.VITE_TOKEN);
    localStorage.removeItem('assigns');
    globalThis.location.href = import.meta.env.VITE_REDIREACT_APPCENTER;
}

// ดึงข้อมูลคำถามการประเมิน
export const get_home_page = async (department_id: number, evaluator_id: number, select_year: number) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_GET_HOME_PAGE, { department_id, evaluator_id, select_year });
        return response.data;
    } catch (error) {
        console.error(error);
    }
}

// บันทึกการ assing ให้พนักงาน
export const save_assign = async (assign: any) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_SAVE_ASSIGN, { assign });
        return response.data;
    } catch (error) {
        console.log(error);
    }
}

// ดึงหัวข้อ KPI
export const get_kpi = async (department_id: number) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_GET_KPI, { department_id });
        return response.data;
    } catch (error) {
        console.log(error);
    }
}

// บันทึกหัวข้อ KPI
export const save_kpi = async (project: string, measurement: string, department: number, evaluator: number) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_SAVE_KPI, { project, measurement, department, evaluator });
        return response.data;
    } catch (error) {
        console.log(error);
    }
}

// ดึงข้อมูล Department KPI จาก ปีก่อน
export const import_kpi = async (department_id: number) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_IMPORT_KPI, { department_id });
        return response.data;
    } catch (error) {
        console.log(error);
    }
}

// บันทึกหัวข้อ KPI (แบบ Import)
export const save_import_kpi = async (departmentkpi: any, department: number, evaluator: number) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_SAVE_IMPORT_KPI, { departmentkpi, department, evaluator });
        return response.data;
    } catch (error) {
        console.log(error);
    }
}

// บันทึกการประเมิน
export const update_evaluate = async (departmentkpi: any) => {
    try {
        const response = await axios.post(ipaddress + import.meta.env.VITE_UPDATE_EVALUATE, { departmentkpi });
        return response.data;
    } catch (error) {
        console.log(error);
    }
}