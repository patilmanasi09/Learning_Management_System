import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { createCourseApi } from "../../api/courseApi";

const CreateCourse = () => {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (formValues) => {
    setServerError("");
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", formValues.title);
      formData.append("description", formValues.description);
      formData.append("category", formValues.category);
      formData.append("price", formValues.price || 0);
      if (formValues.thumbnail?.[0]) {
        formData.append("thumbnail", formValues.thumbnail[0]);
      }

      const { data } = await createCourseApi(formData);
      navigate(`/instructor/courses/${data.course._id}`, { replace: true });
    } catch (error) {
      setServerError(error.response?.data?.message || "Failed to create course");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: "600px" }}>
      <h2 className="mb-4">Create New Course</h2>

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
            <label className="form-label">Category</label>
            <select
              className={`form-select ${errors.category ? "is-invalid" : ""}`}
              {...register("category", { required: "Category is required" })}
              defaultValue=""
            >
              <option value="" disabled>Select category</option>
              <option value="Web Development">Web Development</option>
              <option value="Data Science">Data Science</option>
              <option value="Design">Design</option>
              <option value="Business">Business</option>
              <option value="Other">Other</option>
            </select>
            {errors.category && <div className="invalid-feedback">{errors.category.message}</div>}
          </div>

          <div className="col-md-6 mb-3">
            <label className="form-label">Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-control"
              {...register("price", { min: { value: 0, message: "Price can't be negative" } })}
            />
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label">Thumbnail Image</label>
          <input
            type="file"
            accept="image/*"
            className="form-control"
            {...register("thumbnail")}
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Creating..." : "Create Course"}
        </button>
      </form>
    </div>
  );
};

export default CreateCourse;