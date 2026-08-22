const StatCard = ({ icon, label, value, color = "primary" }) => {
  return (
    <div className="col-6 col-md-3 mb-3">
      <div className="card h-100">
        <div className="card-body d-flex align-items-center">
          <div className={`text-${color} fs-2 me-3`}>
            <i className={`bi ${icon}`}></i>
          </div>
          <div>
            <div className="fs-4 fw-bold">{value}</div>
            <div className="text-secondary small">{label}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatCard;