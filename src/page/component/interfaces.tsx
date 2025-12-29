export interface CustomJwtPayload {
    exp: number;
    iat: number;
    result_employee: UserItem;
}

export interface UserItem {
    department_id: number;
    department_code: number;
    department_name: string;
    employee_annotation: string;
    employee_code: string;
    employee_created_at: string;
    employee_email: string;
    employee_id: number;
    employee_nameen: string;
    employee_nameth: string;
    employee_oid: string;
    employee_position: string;
    employee_level: string;
    employee_status: string;
    employee_supervisor: string;
    employee_usertype: string;
}

export interface ModalItem {
    showModal: boolean;
    handleCloseModal: () => void;
}

export interface DepartmentItem {
    department_id: number;
    department_code: number;
    department_name: string;
}

export interface UserWithDepartment extends UserItem, DepartmentItem {}

export interface KPIItem {
    kpi_id: number;
    kpi_project: string;
    kpi_measurement: string;
    evaluatelist_weight: number;
    department_id: number;
    evaluator_id: number;
    kpi_year?: number;
}