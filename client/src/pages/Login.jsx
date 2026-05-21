import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function Login() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const response = await axios.post(
                'http://localhost:5000/api/auth/login',
                formData
            );

            localStorage.setItem(
                'token',
                response.data.token
            );

            localStorage.setItem(
                'user',
                JSON.stringify(response.data.user)
            );

            alert(response.data.message);

            // ROLE BASED REDIRECT

            if (
                response.data.user.role === 'admin'
            ) {

                navigate('/admin');

            } else {

                navigate('/report');
            }

        } catch (error) {

            console.log(error);

            if (error.response) {

                alert(error.response.data.message);

            } else {

                alert('Server Not Running');
            }
        }
    };

    return (

        <div style={styles.container}>

            <form
                style={styles.form}
                onSubmit={handleSubmit}
            >

                <h1>Login</h1>

                <input
                    type="email"
                    name="email"
                    placeholder="Enter Email"
                    onChange={handleChange}
                    style={styles.input}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Enter Password"
                    onChange={handleChange}
                    style={styles.input}
                    required
                />

                <button
                    type="submit"
                    style={styles.button}
                >
                    Login
                </button>

                <p>

                    Don't have account?

                    <Link to="/register">
                        {' '}
                        Register
                    </Link>

                </p>

            </form>

        </div>
    );
}

const styles = {

    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f5f5f5'
    },

    form: {
        display: 'flex',
        flexDirection: 'column',
        width: '350px',
        padding: '30px',
        backgroundColor: 'white',
        borderRadius: '10px',
        boxShadow:
            '0px 0px 10px rgba(0,0,0,0.1)'
    },

    input: {
        marginBottom: '15px',
        padding: '12px',
        fontSize: '16px'
    },

    button: {
        padding: '12px',
        backgroundColor: '#16a34a',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        fontSize: '16px'
    }
};

export default Login;