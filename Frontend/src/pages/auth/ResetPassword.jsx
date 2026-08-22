import { useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useNavigate, Link } from "react-router-dom";
import { resetPasswordApi } from "../../api/authApi";

const ResetPassword = () => {
  const { token } = useParams(); // route: /reset-password/:token
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const password = watch("password");

  const onSubmit = async ({ password }) => {
    setServerError("");
    setSubmitting(true);
    try {
      await resetPasswordApi({ token, password });
      navigate("/login", { replace: true, state: { resetSuccess: true } });
    } catch (error) {
      setServerError(error.response?.data?.message || "Reset failed. The link may have expired.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: "420px" }}>
      <h2 className="mb-4 text-center">Reset Password</h2>

      {serverError && <div className="alert alert-danger">{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="mb-3">
          <label className="form-label">New Password</label>
          <input
            type="password"
            className={`form-control ${errors.password ? "is-invalid" : ""}`}
            {...register("password", {
              required: "Password is required",
              minLength: { value: 6, message: "Password must be at least 6 characters" },
            })}
          />
          {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
        </div>

        <div className="mb-4">
          <label className="form-label">Confirm New Password</label>
          <input
            type="password"
            className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
            {...register("confirmPassword", {
              validate: (value) => value === password || "Passwords do not match",
            })}
          />
          {errors.confirmPassword && (
            <div className="invalid-feedback">{errors.confirmPassword.message}</div>
          )}
        </div>

        <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
          {submitting ? "Resetting..." : "Reset Password"}
        </button>
      </form>

      <p className="text-center mt-3 mb-0">
        <Link to="/login">Back to Login</Link>
      </p>
    </div>
  );
};

export default ResetPassword;