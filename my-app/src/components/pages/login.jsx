import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import './login_create.css'
import cx from 'classnames';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const saveTokens = (token, refreshToken) => {
    if (token) localStorage.setItem("token", token);
    if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
};
export const getToken = () => localStorage.getItem("token");
export const getRefreshToken = () => localStorage.getItem("refreshToken");

const PASSWORD_RULES = {
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1,
};

const validatePassword = (password) => {
    const count = (regex) => (password.match(regex) || []).length;

    if (password.length < PASSWORD_RULES.minLength)
        return `Password must be at least ${PASSWORD_RULES.minLength} characters`;
    if (count(/[a-z]/g) < PASSWORD_RULES.minLowercase)
        return "Password must contain at least 1 lowercase letter";
    if (count(/[A-Z]/g) < PASSWORD_RULES.minUppercase)
        return "Password must contain at least 1 uppercase letter";
    if (count(/[0-9]/g) < PASSWORD_RULES.minNumbers)
        return "Password must contain at least 1 number";
    if (count(/[^A-Za-z0-9\s]/g) < PASSWORD_RULES.minSymbols)
        return "Password must contain at least 1 symbol";
    return "";
};


const Createuser = ({ onVerified }) => {
    const [email, setemail] = useState("");
    const [name, setname] = useState("");
    const [password, setpassword] = useState("");
    const [passworderror, setpassworderror] = useState("");
    const [createuser, setcreateuser] = useState(false);
    const [gototp, setgotp] = useState(false);
    const [otp, setotp] = useState("");
    const [otperror, setotperror] = useState("");

    const handlecreateuser = async () => {
        try {
            const res = await axios.post(`${API_URL}/apiuser/create`, {
                name,
                email,
                password,
            });
            sessionStorage.setItem("email", email);

            setemail("");
            setname("");
            setpassword("");

            setgotp(true);
        } catch (error) {
            console.error("Failed to create user:", error.response?.data?.error || error.message);
            
            setpassworderror(error.response?.data?.message || "Could not create user");
            setemail("");
            setname("");
            setpassword("");
        }
        setcreateuser(false);
    };

    const handleverifyotp = async () => {
        setotperror("");
        try {
            const res = await axios.post(`${API_URL}/apiuser/verifyotp`, {
                email: sessionStorage.getItem("email"),
                otp,
            });

            const { message } = res.data;
            if (message == true) {
                sessionStorage.removeItem("email");
                onVerified();
            }
        } catch (error) {
            console.error("Failed to verify OTP:", error.response?.data?.message || error.response?.data?.error || error.message);
            setotperror(error.response?.data?.message || "Could not verify OTP");
        }
    };

    return gototp ? (
        <div>
            <div className="section">
                <input placeholder="otp" value={otp} onChange={(e) => setotp(e.target.value)} />
            </div>
            {otperror && <div style={{ color: "red", fontSize: "12px" }}>{otperror}</div>}
            <button className="button" onClick={handleverifyotp}>
                Verify OTP
            </button>
        </div>
    ) : (
        <div>
            <div className="section">
                <input placeholder="Name" value={name} onChange={(e) => setname(e.target.value)} />
            </div>
            <div className="section">
                <input placeholder="Email" value={email} onChange={(e) => setemail(e.target.value)} />
            </div>
            <div className="section">
                <input placeholder="Password" value={password} type="password" onChange={(e) => setpassword(e.target.value)} />
            </div>
            {passworderror && <div style={{ color: "red", fontSize: "12px" }}>{passworderror}</div>}
            <button className="button" disabled={createuser} onClick={() => {
                const err = validatePassword(password);
                if (err) {
                    setpassworderror(err);
                    return;              
                }
                setpassworderror("");
                setcreateuser(true);
                handlecreateuser();
            }}>
                CreateUser
            </button>
        </div>
    );
};


const Loginuser = () => {
    const [email, setemail] = useState("");
    const [password, setpassword] = useState("");
    const [passworderror, setpassworderror] = useState("");
    const navigate = useNavigate();

    const handleLogin = async () => {
        const err = validatePassword(password);
        if (err) {
            setpassworderror(err);
            return;                      
        }
        setpassworderror("");

        try {
            const res = await axios.post(`${API_URL}/apiuser/login`, {
                email,
                password,
            });

            const { token, refreshToken } = res.data;
            saveTokens(token, refreshToken);  

            setemail("");
            setpassword("");
            navigate("/user");                 
        } catch (error) {
            console.error("Failed to login:", error.response?.data?.message || error.response?.data?.error || error.message);
          
            setpassworderror(error.response?.data?.message || "Invalid email or password");
            setemail("");
            setpassword("");
        }
    };

    return (
        <div>
            <div className="section">
                <input placeholder="Email" value={email} onChange={(e) => setemail(e.target.value)} />
            </div>
            <div className="section">
                <input placeholder="Password" value={password} type="password" onChange={(e) => setpassword(e.target.value)} />
            </div>
            {passworderror && <div style={{ color: "red", fontSize: "12px" }}>{passworderror}</div>}
            <div className="button" onClick={handleLogin}>
                Login
            </div>
        </div>
    );
};


const Loginpage = () => {
    const [corl, setcorl] = useState(true);
    const [checking, setchecking] = useState(!!getToken());  
    const navigate = useNavigate();

    
    useEffect(() => {
        const token = getToken();
        if (!token) return;

        let cancelled = false;
        axios
            .get(`${API_URL}/apiuser/getprofile`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then(() => {
                if (!cancelled) navigate("/user", { replace: true });
            })
            .catch((error) => {
              
                localStorage.removeItem("token");
                localStorage.removeItem("refreshToken");
                console.error("Token validation failed:", error.response?.data?.message || error.message);

                if (!cancelled) setchecking(false);
            });

        return () => { cancelled = true; };
    }, [navigate]);

    if (checking) return null;   

    return (
        <div className="modal_overlay">
            <div className="create_modal">
                <div className="buttonsection">
                    <div className={cx({ buttonelement: true, active: corl === true })} onClick={() => setcorl(true)}>
                        Createuser
                    </div>
                    <div className={cx({ buttonelement: true, active: corl === false })} onClick={() => setcorl(false)}>
                        Login
                    </div>
                </div>
                {corl ? <Createuser onVerified={() => setcorl(false)} /> : <Loginuser />}
            </div>
        </div>
    );
};

export default Loginpage;
