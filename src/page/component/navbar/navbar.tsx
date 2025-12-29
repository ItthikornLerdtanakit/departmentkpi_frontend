// นำเข้ามาจาก Bootstrap
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Navbar from 'react-bootstrap/Navbar';
import Container from 'react-bootstrap/esm/Container';

import logo from '../../../assets/image/logofull.png';

const Navbars = () => {
    return (
        <nav>
            <Row>
                <Navbar className='navbars'>
                    <Container>
                        <Row className='w-100'>
                            <Col className='col-12 d-flex align-items-center'>
                                <img className='logonokair' src={logo} alt='logo navbar' />
                            </Col>
                        </Row>
                    </Container>
                </Navbar>
            </Row>
        </nav>
    )
}

export default Navbars;