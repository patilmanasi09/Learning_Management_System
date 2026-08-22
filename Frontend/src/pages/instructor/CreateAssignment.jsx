import { useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useNavigate } from "react-router-dom";
import { createAssignmentApi } from "../../api/assignmentApi";

const CreateAssignment = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (formValues) => {
    setServerError("");
    setSubmitting(true);
    try {
      await createAssignmentApi({
        courseId,
        title: formValues.title,
        description: formValues.description,
        dueDate: formValues.dueDate,
        totalMarks: Number(formValues.totalMarks) || 100,
      });
      navigate(`/instructor/courses/${courseId}`, { replace: true });
    } catch (error) {
      setServerError(error.response?.data?.message || "Failed to create assignment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: "600px" }}>
      <h2 className="mb-4">Create Assignment</h2>
      {serverError && <div className="alert alert-danger">{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            className={`form-control ${errors.title ? "is-invalid" : ""}`}
            {...register("title", { required: "Title is required" })}
          />
          {errors.title && <div className="invalid-feedback">{errors.title.message}</div>}
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            rows={4}
            className={`form-control ${errors.description ? "is-invalid" : ""}`}
            {...register("description", { required: "Description is required" })}
          />
          {errors.description && <div className="invalid-feedback">{errors.description.message}</div>}
        </div>

        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Due Date</label>
            <input
              type="date"
              className={`form-control ${errors.dueDate ? "is-invalid" : ""}`}
              {...register("dueDate", { required: "Due date is required" })}
            />
            {errors.dueDate && <div className="invalid-feedback">{errors.dueDate.message}</div>}
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label">Total Marks</label>
            <input
              type="number"
              min="1"
              defaultValue={100}
              className="form-control"
              {...register("totalMarks")}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Creating..." : "Create Assignment"}
        </button>
      </form>
    </div>
  );
};

export default CreateAssignment;