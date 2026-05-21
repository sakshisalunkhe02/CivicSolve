import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

function Register() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'citizen'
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
                'http://localhost:5000/api/auth/register',
                formData
            );

            alert(response.data.message);

            navigate('/');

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

            <form style={styles.form} onSubmit={handleSubmit}>

                <h1>Register</h1>

                <input
                    type="text"
                    name="name"
                    placeholder="Enter Name"
                    onChange={handleChange}
                    style={styles.input}
                    required
                />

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
                <select
    name="role"
    onChange={handleChange}
    style={styles.input}
>

    <option value="citizen">
        Citizen
    </option>

    <option value="admin">
        Admin
    </option>

</select>


                <button type="submit" style={styles.button}>
                    Register
                </button>

                <p>
                    Already have account?
                    <Link to="/"> Login</Link>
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
        boxShadow: '0px 0px 10px rgba(0,0,0,0.1)'
    },

    input: {
        marginBottom: '15px',
        padding: '12px',
        fontSize: '16px'
    },

    button: {
        padding: '12px',
        backgroundColor: '#2563eb',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        fontSize: '16px'
    }
};

export default Register;