import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { 
  loginStart, 
  loginSuccess, 
  loginFailure, 
  logout,
  registerStart,
  registerSuccess,
  registerFailure
} from "../store/slices/authSlice";
import toast from "react-hot-toast";
import { loginUser, registerUser } from "../api";

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, isRegistering } = useSelector((state) => state.auth);

const login = async ({ email, password }) => {
  dispatch(loginStart());
  try {
    const response = await loginUser({ email, password });

    if (response.data) {
      const { token, user: userData } = response.data;

      dispatch(loginSuccess({ user: userData, token }));

      toast.success(`🎉 Welcome back, ${userData.name}!`, {
        position: "top-right",
      });

      // Redirect based on role
      switch (userData.role) {
        case "admin":
          navigate("/dashboard");
          break;
        case "recruiter":
          navigate("/recruiterdashboard");
          break;
        case "hr":
          navigate("/hrdashboard");
          break;
        default:
          navigate("/"); // fallback
      }

      return true;
    } else {
      dispatch(loginFailure());
      toast.error("❌ Invalid email or password", { position: "top-right" });
      return false;
    }
  } catch (error) {
    dispatch(loginFailure(error.response?.data?.message));
    const errorMessage = error.response?.data?.message || "❌ Login failed. Please try again.";
    toast.error(errorMessage, { position: "top-right" });
    return false;
  }
};
  const register = async (formData) => {
    dispatch(registerStart());

    try {
      const response = await registerUser(formData);

      if (response.data) {
        dispatch(registerSuccess());

        toast.success(`✅ Account created successfully! Please log in.`, {
          position: "top-right",
        });

        navigate("/login");
        return true;
      } else {
        dispatch(registerFailure());
        toast.error("❌ Registration failed", { position: "top-right" });
        return false;
      }
    } catch (error) {
      dispatch(registerFailure(error.response?.data?.message));
      const errorMessage = error.response?.data?.message || "❌ Registration failed. Please try again.";
      toast.error(errorMessage, { position: "top-right" });
      return false;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(logout());
    sessionStorage.setItem("loggedOut", "true");
    navigate("/login");
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    isRegistering,
    login,
    register,
    logout: handleLogout,
  };
};
