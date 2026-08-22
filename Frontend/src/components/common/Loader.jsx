const Loader = ({ fullScreen = false }) => {
  return (
    <div
      className={`d-flex justify-content-center align-items-center ${
        fullScreen ? "vh-100" : "py-5"
      }`}
    >
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );
};

export default Loader;