import { useContext, useRef, useState } from "react";
import { assets } from "../assets/assets";
import { Link, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";

const ResetPassword = () => {
    const inputRef = useRef([]);
    const [loading, setLodding] = useState(false);
    const navigate = useNavigate();
    const [newPassword, setNewPassword] = useState("");
    const [email, setEmail] = useState("");
    const [isEmailSend, setIsEmailSend] = useState(false);
    const [otp, setOtp] = useState("");
    const [isOtpSubmitted, setIsOtpSubmitted] = useState(false);

    const{getUserData, isLoagedIn, userData, backendURL} = useContext(AppContext);

    const handleChange = (e,index)=>{
        const value = e.target.value.replace(/\D/g,"");
        e.target.value = value;
        if(value && index < 5){
            inputRef.current[index+1].focus();
        }
    }

    const handleKeyDown = (e, index) => {

        if (e.key === "Backspace" && !e.target.value && index>0) {
            inputRef.current[index - 1].focus();
        }
    }

    const handlePaste = (e) =>{
        e.preventDefault();
        const paste = e.clipboardData.getData("text").slice(0,6).split("");
            paste.forEach((digit,i) =>{
                if(inputRef.current[i]){
                inputRef.current[i].value = digit;
            }
        })
        const next = paste.length < 6 ? paste.length:5;
        inputRef.current[next].focus();
    }

    const onSubmitEmail = async (e) => {
        e.preventDefault();
        setLodding(true);
        try{
           const response =await axios.post(backendURL+"/send-reset-otp?email="+email);
            if(response.status === 200){
                toast.success("Password reset OTP sent successfully.");
                setIsEmailSend(true);
            }else{
                toast.error("Something went wrong, please try again")
            }
        }catch(error){
            toast.error(error.message);
        }finally{
            setLodding(false);
        }
    }

const handleVerify = ()=>{
    const otp = inputRef.current.map((input) => input.value).join("");
    if(otp.length !== 6){
        toast.error("Please enter all 6 digits of the OTP.");
        return;
    }
    setOtp(otp);
    setIsOtpSubmitted(true);
}

const OnSubmitNewPassword = async (e)=>{
    e.preventDefault();
    setLodding(true);
    try{
        const response = await axios.post(backendURL+"/reset-password",{email, otp, newPassword});
        if(response.status === 200){
            toast.success("Password reset successfully");
            navigate("/login");
        }else{
            toast.error("Something went wrong, please try again.");
        }
    }catch(error){
        toast.error(error.message);
    }finally{
        setLodding(false);
    }
}

    return(
        <div className="email-verify-container d-flex align-items-center justify-content-center vh-100 position-relative"
            style = {{
                background: "linear-gradient(90deg, #6a5af9, #8268f9)",
                border: "none"
            }}
        >
            <Link to = "/" className ="position-absolute top-0 p-4 start-0 d-flex align-items-center gap-2 text-decoration-none">
                <img src={assets.logo} alt="logo" height={32} width={32}/>
                 <span className="fs-4 fw-semibold text-light">Authify</span>
            </Link>

            {/*Reset password card*/}
            {!isEmailSend && (
                <div className="rounded-4 p-5 text-center bg-white" style = {{width: "100%", maxWidth: "400px"}}>
                    <h4 className="mb-2">Reset Password</h4>
                    <p className="mb-4"> Enter your registered email address</p>
                    <form onSubmit={onSubmitEmail}>
                        <div className="input-group mb-4 bg-secondary bg-opacity-10 rounded-pill">
                            <span className="input-group-text bg-transparent border-0 ps-4">
                                <i className="bi bi-envelope"></i>
                            </span>
                            <input type="email"
                                    className="form-control bg-transparent border-0  ps-1 pe-4 rounded-end"
                                    placeholder="Enter your email address"
                                    style={{height:"50px"}}
                                    onChange={(e)=>setEmail(e.target.value)}
                                    value={email}
                                    required
                            />
                        </div>
                        <button className="btn btn-primary w-100 py-2" type="submit" disabled = {loading}>
                            {loading? "Loading...":"Submit"}
                        </button>
                    </form>
                </div>
            )}
            {/* card for Otp */}
            {!isOtpSubmitted && isEmailSend && (
                <div className="p-5 rounded-4 shadow bg-white" style={{width: "400px"}}>
                <h4 className="text-center fw-bold mb-2">Email verify OTP</h4>
                <p className="text-center  mb-4">
                    Enter the 6-digit code send to your email.
                </p>

                <div className="d-flex justify-content-between gap-2 mb-4 text-center text-white-50 mb-2">
                    {[...Array(6)].map((_,i)=>(
                        <input
                            key={`email-verify-email-${Math.random()}`}
                            type="text"
                            maxLength={1}
                            className="form-control text-center fs-4 otp-input"
                            ref = {(el) => (inputRef.current[i] = el)}
                            onChange={(e)=> handleChange(e,i)}
                            onKeyDown={(e) => handleKeyDown(e,i)}
                            onPaste={handlePaste}
                        />
                    ))}
                </div>
                <button className="btn btn-primary w-100 fw-semibold" disabled={loading} onClick={handleVerify}>
                    {loading? "Verifying..." : "Verify email"}
                </button>
            </div>
            )}
            {/* new Password Form */}
                    {isOtpSubmitted && isEmailSend && (
                        <div className ="rounded-4 p-4 text-center bg-white" style={{width:"100%", maxWidth: "400px"}}>
                            <h4>New Password</h4>
                            <p className="mb-4">Enter the new password below</p>
                            <form onSubmit={OnSubmitNewPassword}>
                                <div className="input-group mb-4 bg-secondary bg-opacity-10 rounded-pill">
                                    <span className="input-group-text bg-transparent border-0 ps-4">
                                    <i className="bi bi-person-fill-lock"></i>  
                                    </span>
                                    <input type="password"
                                            className="form-control bg-transparent border-0 ps-1 pe-4 rounded-end"
                                            placeholder="Enter new Password"
                                            onChange ={(e)=>setNewPassword(e.target.value)}
                                            value={newPassword}
                                            required
                                    />
                                </div>
                                <button className="btn btn-primary w-100" type="submit" disabled ={loading}>
                                    {loading? "Loading...": "Submit"}
                                </button>
                            </form>
                        </div>
                    )}
        </div>
    )
}

export default ResetPassword;