import { Navigate } from "react-router-dom";
// import { useUser } from "./Context/UserProvider";
import { getLocalStorage } from "./libs/utils";

const PrivateRoute = ({ children, role }) => {
  const data = getLocalStorage();
  console.log("PrivateRoute data:", data);
  console.log("PrivateRoute user:", data?.user);

  const user = data?.user;

  if (!user?.role || !role?.includes(user?.role)) {
    console.log("Redirecting because role is missing");
    return <Navigate to="/" replace />;
  } return children;
};

export default PrivateRoute;
